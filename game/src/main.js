// main.js - Entry point for Golden Hour Derby

import { CONFIG } from './config.js';
import { World } from './world.js';
import { Render } from './render.js';
import { Input } from './input.js';
import { Shots } from './shots.js';
import { AudioFX } from './audio.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = CONFIG.width;
  canvas.height = CONFIG.height;

  Input.init(canvas);

  const params = new URLSearchParams(window.location.search);
  const seed = parseInt(params.get('seed') || '7', 10);
  const shot = params.get('shot');

  const world = new World(seed);

  if (shot) {
    Shots.setup(world, shot);
  }

  // Click on title screen to start
  canvas.addEventListener('click', () => {
    if (world.state === 'title') {
      world.startMatch();
    }
  });

  // Keyboard controls for M (mute) and P (pause)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM') {
      AudioFX.toggleMute();
    } else if (e.code === 'KeyP') {
      if (world.state === 'playing') world.state = 'paused';
      else if (world.state === 'paused') world.state = 'playing';
    }
  });

  let lastTime = performance.now();

  function gameLoop(time) {
    const dt = Math.min(0.1, (time - lastTime) / 1000);
    lastTime = time;

    world.update(dt, Input);
    Render.frame(ctx, world, canvas.width, canvas.height);

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);

  // Self-test document.title update after 2 seconds
  setTimeout(() => {
    document.title = `Golden Hour Derby | shot=${shot || 'normal'} score=${world.score.foxes}-${world.score.gulls} clock=${world.formatClock()}`;
  }, 2000);
});
