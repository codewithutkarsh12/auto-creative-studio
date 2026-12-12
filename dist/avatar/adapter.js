// AUTO adapter candidate for open-bot-avatar 0.5.2. No runtime dependency bundled.
const states = Object.freeze({idle:['idle','Idle'], planning:['thinking','Planning'], running:['working','Working'], queued:['waiting','Waiting'], failed:['blocked','Blocked'], succeeded:['done','Completed']});
export function connectAvatar(el, status, definition, {mountAvatar, validateAvatar}) {
  const validated = validateAvatar(definition);
  if (!validated.ok) throw new Error('Invalid avatar definition');
  const instance = mountAvatar(el,{definition:validated.value,state:'idle',mood:'neutral',reducedMotion:'system',followPointer:false,label:''});
  status.textContent='Idle';
  let current='idle', destroyed=false;
  return {
    // Call with authoritative host job status, never an animation timer.
    setStatus(event){
      if(destroyed) throw new Error('Avatar destroyed');
      if(typeof event!=='string'||!Object.hasOwn(states,event)) throw new Error('Unknown job status');
      if(event===current)return;
      const [state,label]=states[event];
      instance.update({state,mood:event==='succeeded'?'happy':'neutral'});
      status.textContent=label; current=event;
    },
    destroy(){if(!destroyed){destroyed=true;instance.destroy();}}
  };
}
