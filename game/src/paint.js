// paint.js - Canvas rendering and drawing routines for Golden Hour Derby

import { CONFIG } from './config.js';

export const Paint = {
  clear(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);
  },

  drawBackground(ctx, width, height) {
    // Sunset sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#2c1654');
    grad.addColorStop(0.3, '#d35400');
    grad.addColorStop(0.55, '#f39c12');
    grad.addColorStop(0.6, '#27ae60');
    grad.addColorStop(1, '#1e8449');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Floodlight glow top corners
    ctx.save();
    const light1 = ctx.createRadialGradient(200, 80, 10, 200, 80, 400);
    light1.addColorStop(0, 'rgba(255, 255, 200, 0.35)');
    light1.addColorStop(1, 'rgba(255, 255, 200, 0)');
    ctx.fillStyle = light1;
    ctx.fillRect(0, 0, 600, 400);

    const light2 = ctx.createRadialGradient(width - 200, 80, 10, width - 200, 80, 400);
    light2.addColorStop(0, 'rgba(255, 255, 200, 0.35)');
    light2.addColorStop(1, 'rgba(255, 255, 200, 0)');
    ctx.fillStyle = light2;
    ctx.fillRect(width - 600, 0, 600, 400);
    ctx.restore();

    // Stands & crowd dots behind pitch
    ctx.fillStyle = '#34495e';
    ctx.fillRect(60, 40, width - 120, 80);
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(80, 20, width - 160, 30);

    // Crowd dots
    const colors = ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#ffffff', '#e67e22'];
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(90 + (i * 10) % (width - 180), 25 + (i * 7) % 45, 4, 6);
    }
  },

  drawPitch(ctx) {
    const p = CONFIG.pitch;
    ctx.save();

    // Grass stripes (alternating greens)
    const stripeWidth = 50;
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(p.x, p.y, p.width, p.height);

    ctx.fillStyle = '#27ae60';
    for (let x = p.x; x < p.x + p.width; x += stripeWidth * 2) {
      ctx.fillRect(x, p.y, stripeWidth, p.height);
    }

    // Touchlines & Markings
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(p.x, p.y, p.width, p.height);

    // Halfway line
    ctx.beginPath();
    ctx.moveTo(p.x + p.width / 2, p.y);
    ctx.lineTo(p.x + p.width / 2, p.y + p.height);
    ctx.stroke();

    // Centre circle
    ctx.beginPath();
    ctx.arc(p.x + p.width / 2, p.y + p.height / 2, 80, 0, Math.PI * 2);
    ctx.stroke();

    // Centre spot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x + p.width / 2, p.y + p.height / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Penalty boxes
    const boxW = 160;
    const boxH = 340;
    // Left box
    ctx.strokeRect(p.x, p.y + (p.height - boxH) / 2, boxW, boxH);
    // Right box
    ctx.strokeRect(p.x + p.width - boxW, p.y + (p.height - boxH) / 2, boxW, boxH);

    // Corner flags
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(p.x - 2, p.y - 12, 3, 14);
    ctx.fillRect(p.x + p.width - 1, p.y - 12, 3, 14);
    ctx.fillRect(p.x - 2, p.y + p.height - 2, 3, 14);
    ctx.fillRect(p.x + p.width - 1, p.y + p.height - 2, 3, 14);
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.moveTo(p.x + 1, p.y - 12); ctx.lineTo(p.x + 12, p.y - 8); ctx.lineTo(p.x + 1, p.y - 4); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x + p.width - 1, p.y - 12); ctx.lineTo(p.x + p.width - 12, p.y - 8); ctx.lineTo(p.x + p.width - 1, p.y - 4); ctx.fill();

    // Goals & Nets
    const goalY = p.y + p.height / 2 - p.goalWidth / 2;
    
    // Left Net
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(p.x - p.goalDepth, goalY, p.goalDepth, p.goalWidth);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x - p.goalDepth, goalY, p.goalDepth, p.goalWidth);
    // Net grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    for (let gx = p.x - p.goalDepth; gx <= p.x; gx += 10) {
      ctx.beginPath(); ctx.moveTo(gx, goalY); ctx.lineTo(gx, goalY + p.goalWidth); ctx.stroke();
    }
    for (let gy = goalY; gy <= goalY + p.goalWidth; gy += 10) {
      ctx.beginPath(); ctx.moveTo(p.x - p.goalDepth, gy); ctx.lineTo(p.x, gy); ctx.stroke();
    }

    // Right Net
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(p.x + p.width, goalY, p.goalDepth, p.goalWidth);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x + p.width, goalY, p.goalDepth, p.goalWidth);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    for (let gx = p.x + p.width; gx <= p.x + p.width + p.goalDepth; gx += 10) {
      ctx.beginPath(); ctx.moveTo(gx, goalY); ctx.lineTo(gx, goalY + p.goalWidth); ctx.stroke();
    }
    for (let gy = goalY; gy <= goalY + p.goalWidth; gy += 10) {
      ctx.beginPath(); ctx.moveTo(p.x + p.width, gy); ctx.lineTo(p.x + p.width + p.goalDepth, gy); ctx.stroke();
    }

    ctx.restore();
  },

  drawPlayer(ctx, pl) {
    ctx.save();
    const kit = CONFIG.teams[pl.team];
    const isGK = pl.role === 'GK';
    const primary = isGK ? kit.gkPrimary : kit.primary;
    const shorts = isGK ? kit.gkShorts : kit.shorts;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(pl.x, pl.y + 16, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs / animation
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const moving = Math.hypot(pl.vx, pl.vy) > 0.5;
    const legOffset = moving ? Math.sin(Date.now() * 0.02) * 6 : 0;
    
    ctx.beginPath();
    ctx.moveTo(pl.x - 4, pl.y + 6);
    ctx.lineTo(pl.x - 6 + legOffset, pl.y + 16);
    ctx.moveTo(pl.x + 4, pl.y + 6);
    ctx.lineTo(pl.x + 6 - legOffset, pl.y + 16);
    ctx.stroke();

    // Shorts
    ctx.fillStyle = shorts;
    ctx.fillRect(pl.x - 7, pl.y + 2, 14, 8);

    // Shirt / Torso
    ctx.fillStyle = primary;
    ctx.fillRect(pl.x - 9, pl.y - 10, 18, 14);

    // Number on shirt
    ctx.fillStyle = kit.numberColor;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pl.number, pl.x, pl.y + 1);

    // Head
    ctx.fillStyle = '#f5d0b1';
    ctx.beginPath();
    ctx.arc(pl.x, pl.y - 17, 7, 0, Math.PI * 2);
    ctx.fill();

    // Hair / cap
    ctx.fillStyle = pl.team === 'foxes' ? '#d35400' : '#16a085';
    ctx.beginPath();
    ctx.arc(pl.x, pl.y - 19, 7, Math.PI, Math.PI * 2);
    ctx.fill();

    // Captain indicator (armband)
    if (pl.isCaptain) {
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(pl.x - 12, pl.y - 8, 3, 6);
    }

    ctx.restore();
  },

  drawBall(ctx, ball) {
    ctx.save();
    // Shadow with height offset
    const shadowY = ball.y + 14;
    const shadowScale = Math.max(0.4, 1 - ball.z / 60);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(ball.x, shadowY, 9 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ball body
    const renderY = ball.y - ball.z;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, renderY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Soccer pentagon patterns on ball
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(ball.x, renderY, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  drawHUD(ctx, world, width) {
    ctx.save();
    // Top Scoreboard banner
    const boardW = 420;
    const boardH = 64;
    const boardX = width / 2 - boardW / 2;
    const boardY = 15;

    ctx.fillStyle = 'rgba(20, 20, 30, 0.85)';
    ctx.strokeStyle = '#f39c12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(boardX, boardY, boardW, boardH, 10);
    ctx.fill();
    ctx.stroke();

    // Scoreboard text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    
    const foxText = `${CONFIG.teams.foxes.short} ${world.score.foxes}`;
    const gulText = `${world.score.gulls} ${CONFIG.teams.gulls.short}`;
    const clockText = world.formatClock();

    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.teams.foxes.primary;
    ctx.fillText(foxText, boardX + 25, boardY + 38);

    ctx.textAlign = 'right';
    ctx.fillStyle = CONFIG.teams.gulls.primary;
    ctx.fillText(gulText, boardX + boardW - 25, boardY + 38);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(clockText, boardX + boardW / 2, boardY + 40);

    ctx.restore();
  },

  drawOverlays(ctx, world, width, height) {
    if (world.state === 'title') {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 15, 25, 0.75)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#f39c12';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOLDEN HOUR DERBY', width / 2, height / 2 - 80);

      ctx.fillStyle = '#ecf0f1';
      ctx.font = '22px sans-serif';
      ctx.fillText('Emberfield Park Sunset Derby — Foxes vs Gulls', width / 2, height / 2 - 20);

      ctx.fillStyle = '#1abc9c';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('Click anywhere or press Space to Kick Off!', width / 2, height / 2 + 50);

      ctx.fillStyle = '#bdc3c7';
      ctx.font = '16px sans-serif';
      ctx.fillText('Controls: WASD / Arrow Keys to Move | Space / Click to Shoot | X to Pass | M to Mute', width / 2, height / 2 + 110);
      ctx.restore();
    } else if (world.state === 'goal') {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(world.celebrationText, width / 2, height / 2 - 20);

      ctx.fillStyle = '#ffffff';
      ctx.font = '24px sans-serif';
      ctx.fillText(`Score: FOX ${world.score.foxes} - ${world.score.gulls} GUL`, width / 2, height / 2 + 30);
      ctx.restore();
    } else if (world.state === 'ended') {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 15, 25, 0.88)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#f39c12';
      ctx.font = 'bold 50px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FULL TIME', width / 2, height / 2 - 120);

      const winText = world.score.foxes > world.score.gulls ? 'Foxes win the derby!' :
                      world.score.foxes < world.score.gulls ? 'Gulls take the victory!' : 'It is a hard-fought draw!';
      ctx.fillStyle = '#1abc9c';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(winText, width / 2, height / 2 - 60);

      ctx.fillStyle = '#ffffff';
      ctx.font = '24px sans-serif';
      ctx.fillText(`Final Score: Emberfield Foxes ${world.score.foxes} - ${world.score.gulls} Harbour Gulls`, width / 2, height / 2 - 10);

      // Goalscorers
      ctx.fillStyle = '#bdc3c7';
      ctx.font = '18px sans-serif';
      ctx.fillText(`Goalscorers: ${world.goalscorers.map(g => `${g.name} (${g.team}, ${g.time})`).join(', ') || 'None'}`, width / 2, height / 2 + 40);

      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('Press R to Play Again', width / 2, height / 2 + 100);
      ctx.restore();
    }
  }
};
