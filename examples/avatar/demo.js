import {connectStatus} from './controller.agent.js';

const events = document.getElementById('events');
const host = document.getElementById('portrait');
const status = document.getElementById('state');
let controller;
function start() {
  if (controller) return;
  controller = connectStatus(host, status);
  for (const name of ['idle','planning','running','queued','failed','succeeded']) {
    const button = document.createElement('button');
    button.textContent = name;
    button.addEventListener('click', () => controller.setStatus(name));
    events.append(button);
  }
}
window.addEventListener('pagehide', () => {
  events.replaceChildren();
  controller?.destroy();
  controller = null;
});
window.addEventListener('pageshow', start);
start();
