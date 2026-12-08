// render.js - Render manager for Golden Hour Derby

import { Paint } from './paint.js';

export const Render = {
  frame(ctx, world, width, height) {
    Paint.clear(ctx, width, height);
    Paint.drawBackground(ctx, width, height);
    Paint.drawPitch(ctx);

    // Sort players and ball by Y for depth rendering
    const drawables = [...world.players];
    drawables.forEach(pl => { pl.isBall = false; });
    
    const ballObj = { ...world.ball, isBall: true, y: world.ball.y };
    drawables.push(ballObj);

    drawables.sort((a, b) => a.y - b.y);

    drawables.forEach(item => {
      if (item.isBall) {
        Paint.drawBall(ctx, world.ball);
      } else {
        Paint.drawPlayer(ctx, item);
      }
    });

    Paint.drawHUD(ctx, world, width);
    Paint.drawOverlays(ctx, world, width, height);
  }
};
