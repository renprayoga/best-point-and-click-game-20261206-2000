// Warung Kopi Hantu — main.js
// One job: wire the modules together and run the frame loop. No game
// rules live here; world.js decides, render.js paints, input.js listens.

import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createDialogue } from './dialogue.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const audio = createAudio();
const dialogue = createDialogue();
const world = createWorld(audio, dialogue);
const renderer = createRenderer(canvas, world, dialogue);
const input = createInput(canvas, world, dialogue, audio, renderer);
input.attach();

// Screenshot mode: ?shot=cover|brew|serve|dawn stages a real game state
// and signals readiness after the first painted frames.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let framesPainted = 0;
if (shotName) {
  stageShot(world, dialogue, shotName);
  window.__shotReady = false;
} else {
  window.__shotReady = true;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  world.update(dt);
  dialogue.update(dt);
  input.update();
  renderer.draw(dt);
  framesPainted += 1;
  if (shotName && framesPainted >= 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Expose the live state for play-testing and debugging from the console.
window.__game = { world, dialogue, audio };
