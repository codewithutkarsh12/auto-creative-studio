// One seekable preview. Pose math, gaze, lighting, geometry and the actual
// painters come from open-bot-avatar 0.5.2 (MIT, see engine/LICENSE).
import {createAnimator, pointerGaze, isState, isMood, stateDefinition} from './engine/index.js';
import {validateDefinition} from './model.js';
import {liveTransform, renderAvatarSvg, sceneFrame} from './engine/render.js';
import {mountScene, applyScene} from './engine/dom/mount.js';
import {canvasSupported, mountCanvas, paintLiveCanvas, releaseCanvas} from './engine/dom/paint.js';

const duration = 8;
// Ordinary host mounts start a completed task at rest. This editor must also
// let the viewer replay the whole celebration from the opening frame.
const replayDone = {...stateDefinition('done'),startAge:0};
const clockState = state => state === 'done' ? replayDone : state;
const radians = Math.PI / 180;
const materialImports = {
  glass: () => Promise.all([
    import('./engine/dom/materials/glass.js'), import('./engine/dom/glass/renderer.js')
  ]),
  fluffy: () => Promise.all([
    import('./engine/dom/materials/fluffy.js'), import('./engine/dom/fluffy/renderer.js')
  ])
};
const consumers = new Map();

// GPU renderers are shared by the upstream module. Only drop a context
// after the last player using it releases its lease.
function lease(material, releaseRenderer) {
  const count = () => consumers.get(material) ?? 0;
  consumers.set(material, count() + 1);
  return () => {
    if (count() > 1) consumers.set(material, count() - 1);
    else {
      consumers.delete(material);
      releaseRenderer();
    }
  };
}

export function createPlayer(host, {onTime = () => {}, onRenderer = () => {}} = {}) {
  const animator = createAnimator();
  const events = new AbortController();
  const listen = (node, type, handler) =>
    node.addEventListener(type, handler, {passive:true, signal:events.signal});
  let config = {}, definition, fingerprint;
  let surface, scene, pointer = null;
  let frame = null, last = null, playing = false, destroyed = false, visible = true;
  let cursor = 0, motionMs = 0, lastPaint;
  let finish, requested, relinquish, loadError = '', glCanvas;
  let lastReport, canvasOK = false, sceneOK = false;

  try { canvasOK = canvasSupported(); } catch { /* 2D context blocked */ }
  sceneOK = !!globalThis.CSS?.supports?.('width','1cqw') && CSS.supports('transform-style','preserve-3d');

  function report(mode, material, reason = '') {
    const next = [mode,material,reason].join('|');
    if (next === lastReport) return;
    lastReport = next;
    onRenderer({mode,material,reason});
  }
  function clearSurface() {
    if (surface) releaseCanvas(surface);
    scene = surface = undefined;
    host.replaceChildren();
  }
  function missingGL() {
    if (!finish) return;
    finish.ready = false;
    if (surface) surface.painted = null;
    redraw();
  }
  function watchContext(canvas) {
    if (glCanvas === canvas) return;
    glCanvas?.removeEventListener('webglcontextlost', missingGL);
    glCanvas?.removeEventListener('webglcontextrestored', missingGL);
    glCanvas = canvas;
    glCanvas?.addEventListener('webglcontextlost', missingGL);
    glCanvas?.addEventListener('webglcontextrestored', missingGL);
  }
  function requestFinish(name) {
    if (requested === name) return;
    requested = name;
    watchContext(null);
    relinquish?.();
    relinquish = finish = undefined;
    loadError = '';
    if (!name) return;
    materialImports[name]().then(([materials, gpu]) => {
      if (destroyed || requested !== name || finish) return;
      const original = materials[name];
      relinquish = lease(original, gpu.releaseRenderer);
      // Detect the real engine's null result, including a lost context.
      // No extra WebGL context is created just to probe the browser.
      finish = {...original, ready:false, render(...args) {
        let image;
        try { image = original.render(...args); }
        catch { loadError = 'Material rendering failed. Showing flat colors.'; }
        this.ready = !!image;
        if (image) watchContext(image.canvas);
        return image ?? null;
      }};
      redraw();
    }).catch(() => {
      if (destroyed || requested !== name) return;
      loadError = 'Material could not load. Showing flat colors.';
      redraw();
    });
  }

  // Use the same engine transform for both flat and WebGL materials. CSS
  // layers use the engine's alternate painter when Canvas is unsupported.
  function paint(options, exact = false) {
    const forced = config.renderer;
    const colorFinish = Object.hasOwn(materialImports, config.material);
    if (canvasOK && forced !== 'scene' && forced !== 'svg') {
      try {
        if (!surface) surface = mountCanvas(host, definition.id, definition, config.depth);
        if (!surface.ctx) throw new Error('Canvas unavailable');
        requestFinish(colorFinish && config.depth !== 0 ? config.material : null);
        if (exact) {
          // Do not reuse even subpixel-equivalent cached frames on explicit seeks.
          surface.painted = surface.fit = null;
        }
        const tx = liveTransform(definition, options);
        paintLiveCanvas(surface, tx, options.size, tx.color, tx.ink, loadError ? 'flat' : finish);
      } catch {
        canvasOK = false;
        clearSurface();
      }
      if (canvasOK) {
        const active = finish?.ready && !loadError;
        const reason = !colorFinish || active ? ''
          : config.depth === 0 ? 'Raise depth above zero to see this material.'
          : loadError || (finish ? 'WebGL2 unavailable. Showing flat colors.' : 'Loading material…');
        report('Canvas', active ? requested : 'flat', reason);
        return;
      }
    }
    requestFinish(null);
    if (sceneOK && forced !== 'svg') {
      try {
        if (!scene) scene = mountScene(host, definition, config.depth);
        applyScene(scene, sceneFrame(definition, options));
      } catch {
        sceneOK = false;
        clearSurface();
      }
      if (sceneOK) {
        report('CSS 3D','flat',colorFinish ? 'Materials require Canvas and WebGL2.'
          : forced === 'scene' ? '' : 'Canvas unavailable. Using CSS 3D.');
        return;
      }
    }
    host.innerHTML = renderAvatarSvg(definition, {...options,size:undefined});
    report('SVG','flat',colorFinish ? 'Materials require Canvas and WebGL2.'
      : forced === 'svg' ? '' : 'Using the lightweight SVG fallback.');
  }

  const quiet = () => config.still || config.reducedMotion;
  function redraw() {
    if (destroyed || !lastPaint) return;
    lastPaint.size = host.clientWidth || config.size;
    paint(lastPaint,true);
  }
  function draw(exact = false) {
    const {state,mood,color,eyeColor,depth,yaw,pitch,gazeX,gazeY,followPointer} = config;
    // Match exported hosts. With tracking enabled, let idle gaze wander when
    // no pointer is present. Manual and still modes honor a fixed center too.
    let target = followPointer && !quiet() ? null : {x:gazeX,y:gazeY};
    if (playing && followPointer && pointer && !quiet()) {
      const {x,y} = definition.eyes;
      target = pointerGaze(pointer, host.getBoundingClientRect(), {x:x/100,y:y/100});
    }
    const {motionBlend, gaze, stateAge} = animator.step({
      now:motionMs, target, state:clockState(state), mood, reducedMotion:!playing || !!quiet()
    });
    lastPaint = {
      color, eyeColor, depth, state, mood, motionBlend, gaze,
      size:host.clientWidth || config.size,
      view:{yaw:yaw*radians, pitch:pitch*radians},
      // A wrapped ruler must not restart a blink, ribbon or ongoing turn.
      // Only an explicit seek resets the native animation clock.
      time:motionMs/1000, stateAge, reducedMotion:!!quiet()
    };
    paint(lastPaint, exact);
  }
  const animate = () => playing && visible && !document.hidden && !destroyed;
  function schedule() {
    if (animate() && frame === null) frame = requestAnimationFrame(tick);
  }
  function unschedule() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = last = null;
  }
  function tick(now) {
    frame = null;
    if (!animate()) return;
    const dt = last === null ? 0 : now - last;
    // Avoid wasted redraws on high-refresh displays, and at small preview sizes.
    const fps = lastPaint.size <= 128 || (!canvasOK && !sceneOK) ? 30 : 60;
    if (last === null || dt >= 1000 / fps - 1) {
      last = now;
      const step = dt * config.speed;
      motionMs += step;
      cursor = (cursor + step / 1000) % duration;
      draw();
      onTime(cursor);
    }
    schedule();
  }
  function pause() {
    playing = false;
    pointer = null;
    unschedule();
  }
  function play() {
    if (destroyed || !definition || quiet()) return;
    if (cursor === duration) seek(0);
    playing = true;
    schedule();
  }
  function seek(seconds) {
    if (destroyed || !definition || !Number.isFinite(seconds)) return;
    pause();
    cursor = quiet() ? 0 : Math.max(0,Math.min(duration,seconds));
    motionMs = cursor * 1000;
    animator.reset();
    animator.step({now:0,state:clockState(config.state),mood:config.mood,target:null,reducedMotion:true});
    draw(true);
    onTime(cursor);
  }

  function update(next, settings) {
    if (destroyed) return;
    const id = JSON.stringify(next);
    const changed = id !== fingerprint;
    if (changed) {
      definition = validateDefinition(next);
      fingerprint = id;
      pointer = null;
    }
    const previous = config;
    config = {
      ...settings,
      state:isState(settings.state) ? settings.state : 'idle',
      mood:isMood(settings.mood) ? settings.mood : 'neutral',
      speed:Number.isFinite(settings.speed) && settings.speed > 0 ? settings.speed : 1
    };
    if (changed || previous.depth !== config.depth || previous.renderer !== config.renderer) clearSurface();
    if (quiet()) pause();
    if (!config.followPointer) pointer = null;
    if (changed || previous.state !== config.state || quiet()) {
      cursor = 0;
      if (changed || !playing) {
        motionMs = 0;
        animator.reset();
      }
      onTime(0);
    }
    host.style.color = config.color;
    host.style.setProperty('--avatar-ink',config.eyeColor);
    draw(true);
  }

  function point(event) {
    if (playing && config.followPointer && event.isPrimary !== false) {
      pointer = {x:event.clientX, y:event.clientY};
    }
  }
  for (const event of ['pointerdown','pointermove','pointerenter']) listen(host,event,point);
  for (const event of ['pointerleave','pointercancel','pointerup']) listen(host,event,() => { pointer = null; });
  listen(document,'visibilitychange',() => {
    pointer = null;
    if (document.hidden) unschedule();
    else schedule();
  });
  const resize = typeof ResizeObserver !== 'undefined' && new ResizeObserver(redraw);
  if (resize) resize.observe(host);
  else listen(window,'resize',redraw);
  const observer = typeof IntersectionObserver !== 'undefined' && new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!visible) unschedule();
    else schedule();
  });
  if (observer) observer.observe(host);
  return {
    update, play, pause, seek,
    restart() { seek(0); play(); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      pause();
      events.abort();
      if (resize) resize.disconnect();
      if (observer) observer.disconnect();
      requestFinish(null);
      clearSurface();
      definition = lastPaint = null;
    }
  };
}
