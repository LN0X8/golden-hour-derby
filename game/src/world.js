// world.js - Game state, entities, physics, and AI for Golden Hour Derby

import { CONFIG } from './config.js';
import { RNG } from './random.js';
import { AudioFX } from './audio.js';

export class World {
  constructor(seed = 7) {
    this.rng = new RNG(seed);
    this.state = 'title'; // 'title', 'playing', 'goal', 'paused', 'ended'
    this.score = { foxes: 0, gulls: 0 };
    this.clock = CONFIG.matchDuration; // counting down
    this.timer = 0;
    this.celebrationText = '';
    this.celebrationTimer = 0;
    this.goalscorers = []; // { name, team, time }
    this.stats = {
      foxesShots: 0,
      gullsShots: 0,
      possessionFoxes: 50
    };
    this.ball = {
      x: CONFIG.width / 2,
      y: CONFIG.height / 2,
      z: 0, // height
      vx: 0,
      vy: 0,
      vz: 0,
      spin: 0
    };
    this.players = [];
    this.initPlayers();
  }

  initPlayers() {
    this.players = [];
    const p = CONFIG.pitch;
    
    // Foxes (Home - Left side attacking right)
    // GK
    this.players.push({
      team: 'foxes', role: 'GK', number: 1, name: 'B. Bark',
      x: p.x + 30, y: p.y + p.height / 2, vx: 0, vy: 0,
      homeX: p.x + 35, homeY: p.y + p.height / 2, isCaptain: false
    });
    // Defenders
    this.players.push({
      team: 'foxes', role: 'DEF', number: 3, name: 'F. Tail',
      x: p.x + 220, y: p.y + p.height * 0.3, vx: 0, vy: 0,
      homeX: p.x + 240, homeY: p.y + p.height * 0.3, isCaptain: false
    });
    this.players.push({
      team: 'foxes', role: 'DEF', number: 4, name: 'R. Bush',
      x: p.x + 220, y: p.y + p.height * 0.7, vx: 0, vy: 0,
      homeX: p.x + 240, homeY: p.y + p.height * 0.7, isCaptain: false
    });
    // Midfielder
    this.players.push({
      team: 'foxes', role: 'MID', number: 8, name: 'C. Vixen',
      x: p.x + 450, y: p.y + p.height * 0.5, vx: 0, vy: 0,
      homeX: p.x + 480, homeY: p.y + p.height * 0.5, isCaptain: false
    });
    // Forward / Captain
    this.players.push({
      team: 'foxes', role: 'FWD', number: 10, name: 'S. Swift (Capt)',
      x: p.x + 600, y: p.y + p.height * 0.5, vx: 0, vy: 0,
      homeX: p.x + 600, homeY: p.y + p.height * 0.5, isCaptain: true
    });

    // Gulls (Away - Right side attacking left)
    // GK
    this.players.push({
      team: 'gulls', role: 'GK', number: 1, name: 'S. Wing',
      x: p.x + p.width - 30, y: p.y + p.height / 2, vx: 0, vy: 0,
      homeX: p.x + p.width - 35, homeY: p.y + p.height / 2, isCaptain: false
    });
    // Defenders
    this.players.push({
      team: 'gulls', role: 'DEF', number: 2, name: 'C. Crest',
      x: p.x + p.width - 220, y: p.y + p.height * 0.3, vx: 0, vy: 0,
      homeX: p.x + p.width - 240, homeY: p.y + p.height * 0.3, isCaptain: false
    });
    this.players.push({
      team: 'gulls', role: 'DEF', number: 5, name: 'D. Dive',
      x: p.x + p.width - 220, y: p.y + p.height * 0.7, vx: 0, vy: 0,
      homeX: p.x + p.width - 240, homeY: p.y + p.height * 0.7, isCaptain: false
    });
    // Midfielder
    this.players.push({
      team: 'gulls', role: 'MID', number: 6, name: 'G. Gull',
      x: p.x + p.width - 450, y: p.y + p.height * 0.5, vx: 0, vy: 0,
      homeX: p.x + p.width - 480, homeY: p.y + p.height * 0.5, isCaptain: false
    });
    // Forward
    this.players.push({
      team: 'gulls', role: 'FWD', number: 9, name: 'A. Albatross',
      x: p.x + p.width - 600, y: p.y + p.height * 0.5, vx: 0, vy: 0,
      homeX: p.x + p.width - 600, homeY: p.y + p.height * 0.5, isCaptain: false
    });
  }

  resetKickoff() {
    const p = CONFIG.pitch;
    this.ball.x = p.x + p.width / 2;
    this.ball.y = p.y + p.height / 2;
    this.ball.z = 0;
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.ball.vz = 0;

    this.players.forEach(pl => {
      pl.x = pl.homeX;
      pl.y = pl.homeY;
      pl.vx = 0;
      pl.vy = 0;
    });
  }

  startMatch() {
    this.state = 'playing';
    this.clock = CONFIG.matchDuration;
    this.score = { foxes: 0, gulls: 0 };
    this.goalscorers = [];
    this.resetKickoff();
    AudioFX.whistle();
  }

  update(dt, input) {
    if (this.state === 'title' || this.state === 'paused' || this.state === 'ended') {
      if (input.keys['KeyR'] && this.state === 'ended') {
        this.startMatch();
      }
      return;
    }

    if (this.state === 'goal') {
      this.celebrationTimer -= dt;
      if (this.celebrationTimer <= 0) {
        if (this.clock <= 0) {
          this.state = 'ended';
          AudioFX.whistle();
        } else {
          this.state = 'playing';
          this.resetKickoff();
          AudioFX.whistle();
        }
      }
      return;
    }

    // Playing state
    this.timer += dt;
    this.clock = Math.max(0, CONFIG.matchDuration - this.timer);

    if (this.clock <= 0 && this.state === 'playing') {
      this.state = 'ended';
      AudioFX.whistle();
      return;
    }

    // Auto-switch captain to closest Fox when Foxes have ball or defending
    const foxes = this.players.filter(pl => pl.team === 'foxes' && pl.role !== 'GK');
    let closestFox = foxes[0];
    let minDist = 99999;
    foxes.forEach(pl => {
      const d = Math.hypot(pl.x - this.ball.x, pl.y - this.ball.y);
      if (d < minDist) {
        minDist = d;
        closestFox = pl;
      }
    });

    this.players.forEach(pl => pl.isCaptain = false);
    closestFox.isCaptain = true;

    // Player input for captain
    let moveX = 0;
    let moveY = 0;
    if (input.keys['KeyW'] || input.keys['ArrowUp']) moveY -= 1;
    if (input.keys['KeyS'] || input.keys['ArrowDown']) moveY += 1;
    if (input.keys['KeyA'] || input.keys['ArrowLeft']) moveX -= 1;
    if (input.keys['KeyD'] || input.keys['ArrowRight']) moveX += 1;

    if (moveX !== 0 && moveY !== 0) {
      moveX *= 0.7071;
      moveY *= 0.7071;
    }

    // Shoot (Space or mouse click)
    let wantShoot = input.keys['Space'] || input.consumeClick();
    let wantPass = input.keys['KeyX'];

    // Update ball physics
    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;
    this.ball.z += this.ball.vz;
    this.ball.vx *= CONFIG.physics.friction;
    this.ball.vy *= CONFIG.physics.friction;

    if (this.ball.z > 0) {
      this.ball.vz -= 0.4; // gravity
      if (this.ball.z <= 0) {
        this.ball.z = 0;
        this.ball.vz = -this.ball.vz * 0.4; // bounce
      }
    }

    // Pitch bounds & Goal checks
    const p = CONFIG.pitch;
    const goalTop = p.y + p.height / 2 - CONFIG.pitch.goalWidth / 2;
    const goalBottom = p.y + p.height / 2 + CONFIG.pitch.goalWidth / 2;

    // Check goals
    if (this.ball.x <= p.x) {
      if (this.ball.y >= goalTop && this.ball.y <= goalBottom && this.ball.z < 40) {
        // Goal for Gulls!
        this.score.gulls++;
        this.goalscorers.push({ name: 'A. Albatross', team: 'gulls', time: this.formatClock() });
        this.triggerGoal('GULLS SCORE! Harbour Gulls lead');
        return;
      } else if (this.ball.x < p.x - 10) {
        // Out of bounds - throw in / corner restart
        this.ball.x = p.x;
        this.ball.vx = -this.ball.vx * 0.5;
      }
    }

    if (this.ball.x >= p.x + p.width) {
      if (this.ball.y >= goalTop && this.ball.y <= goalBottom && this.ball.z < 40) {
        // Goal for Foxes!
        this.score.foxes++;
        this.goalscorers.push({ name: 'S. Swift', team: 'foxes', time: this.formatClock() });
        this.triggerGoal('GOAL! Emberfield Foxes lead');
        return;
      } else if (this.ball.x > p.x + p.width + 10) {
        this.ball.x = p.x + p.width;
        this.ball.vx = -this.ball.vx * 0.5;
      }
    }

    // Sidelines bounce/return
    if (this.ball.y < p.y) {
      this.ball.y = p.y;
      this.ball.vy = -this.ball.vy * 0.5;
    }
    if (this.ball.y > p.y + p.height) {
      this.ball.y = p.y + p.height;
      this.ball.vy = -this.ball.vy * 0.5;
    }

    // Update players & AI
    this.players.forEach(pl => {
      if (pl.isCaptain) {
        pl.vx = moveX * CONFIG.physics.captainSpeed;
        pl.vy = moveY * CONFIG.physics.captainSpeed;
        pl.x += pl.vx;
        pl.y += pl.vy;

        // Kick / Shoot interaction
        const dist = Math.hypot(pl.x - this.ball.x, pl.y - this.ball.y);
        if (dist < 28) {
          if (wantShoot) {
            // Shoot towards Gulls goal (right)
            const targetX = p.x + p.width;
            const targetY = p.y + p.height / 2 + (this.rng.next() - 0.5) * 80;
            const angle = Math.atan2(targetY - this.ball.y, targetX - this.ball.x);
            const power = CONFIG.physics.kickPower;
            this.ball.vx = Math.cos(angle) * power;
            this.ball.vy = Math.sin(angle) * power;
            this.ball.vz = 3;
            AudioFX.kick();
            this.stats.foxesShots++;
          } else if (wantPass) {
            // Pass to nearest teammate
            const teammates = foxes.filter(t => t !== pl);
            let nearestT = teammates[0];
            let minD = 9999;
            teammates.forEach(t => {
              const d = Math.hypot(t.x - pl.x, t.y - pl.y);
              if (d < minD) { minD = d; nearestT = t; }
            });
            if (nearestT) {
              const angle = Math.atan2(nearestT.y - this.ball.y, nearestT.x - this.ball.x);
              this.ball.vx = Math.cos(angle) * CONFIG.physics.passPower;
              this.ball.vy = Math.sin(angle) * CONFIG.physics.passPower;
              AudioFX.kick();
            }
          } else {
            // Dribble / push ball
            this.ball.x = pl.x + Math.cos(Math.atan2(pl.vy, pl.vx)) * 18;
            this.ball.y = pl.y + Math.sin(Math.atan2(pl.vy, pl.vx)) * 18;
          }
        }
      } else {
        // AI for other players & Gulls
        let targetX = pl.homeX;
        let targetY = pl.homeY;

        if (pl.role === 'GK') {
          // Goalkeeper tracks ball Y within goal bounds
          targetY = Math.max(goalTop + 10, Math.min(goalBottom - 10, this.ball.y));
          if (pl.team === 'foxes') {
            targetX = p.x + 35;
            // GK save
            if (Math.hypot(pl.x - this.ball.x, pl.y - this.ball.y) < 30 && this.ball.vx < 0) {
              this.ball.vx = 6;
              this.ball.vy += (this.rng.next() - 0.5) * 4;
              AudioFX.kick();
            }
          } else {
            targetX = p.x + p.width - 35;
            if (Math.hypot(pl.x - this.ball.x, pl.y - this.ball.y) < 30 && this.ball.vx > 0) {
              this.ball.vx = -6;
              this.ball.vy += (this.rng.next() - 0.5) * 4;
              AudioFX.kick();
            }
          }
        } else {
          // Outfield AI: follow ball loosely if team is attacking/defending
          const isGull = pl.team === 'gulls';
          const ballNear = Math.hypot(this.ball.x - pl.x, this.ball.y - pl.y) < 300;
          
          if (ballNear || isGull) {
            targetX = this.ball.x + (isGull ? -40 : 40);
            targetY = this.ball.y + (pl.homeY > p.y + p.height/2 ? 30 : -30);
          }

          // Gull shooting / tackling
          if (isGull && Math.hypot(pl.x - this.ball.x, pl.y - this.ball.y) < 25) {
            const targetXGoal = p.x;
            const targetYGoal = p.y + p.height / 2;
            const angle = Math.atan2(targetYGoal - this.ball.y, targetXGoal - this.ball.x);
            this.ball.vx = Math.cos(angle) * (CONFIG.physics.kickPower * 0.9);
            this.ball.vy = Math.sin(angle) * (CONFIG.physics.kickPower * 0.9);
            this.ball.vz = 2;
            AudioFX.kick();
            this.stats.gullsShots++;
          }
        }

        // Move towards target
        const dx = targetX - pl.x;
        const dy = targetY - pl.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 2) {
          pl.vx = (dx / dist) * CONFIG.physics.playerSpeed;
          pl.vy = (dy / dist) * CONFIG.physics.playerSpeed;
          pl.x += pl.vx;
          pl.y += pl.vy;
        }
      }

      // Clamp player to pitch
      pl.x = Math.max(p.x + 10, Math.min(p.x + p.width - 10, pl.x));
      pl.y = Math.max(p.y + 10, Math.min(p.y + p.height - 10, pl.y));
    });
  }

  triggerGoal(text) {
    this.state = 'goal';
    this.celebrationText = text;
    this.celebrationTimer = 3.0; // 3 seconds celebration
    AudioFX.goal();
  }

  formatClock() {
    const mins = Math.floor(this.clock / 60);
    const secs = Math.floor(this.clock % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }
}
