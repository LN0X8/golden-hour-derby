// shots.js - Demo shot stagers for Golden Hour Derby headless screenshots

import { CONFIG } from './config.js';

export const Shots = {
  setup(world, shotParam) {
    const p = CONFIG.pitch;
    if (shotParam === 'start') {
      world.state = 'title';
      world.score = { foxes: 0, gulls: 0 };
      world.clock = 120;
    } else if (shotParam === 'play') {
      world.state = 'playing';
      world.score = { foxes: 1, gulls: 0 };
      world.clock = 72; // 01:12
      world.timer = 120 - 72;
      
      // Position ball near Gulls box
      world.ball.x = p.x + p.width - 120;
      world.ball.y = p.y + p.height / 2;
      world.ball.vx = 0;
      world.ball.vy = 0;
      world.ball.z = 0;

      // Position captain (Fox FWD 10) right next to ball
      const captain = world.players.find(pl => pl.isCaptain || pl.number === 10);
      if (captain) {
        captain.x = world.ball.x - 20;
        captain.y = world.ball.y;
      }

      // Position a Gull defender closing in
      const defender = world.players.find(pl => pl.team === 'gulls' && pl.role === 'DEF');
      if (defender) {
        defender.x = world.ball.x + 30;
        defender.y = world.ball.y + 15;
      }
    } else if (shotParam === 'end') {
      world.state = 'ended';
      world.score = { foxes: 2, gulls: 1 };
      world.clock = 0;
      world.goalscorers = [
        { name: 'S. Swift', team: 'foxes', time: '1:45' },
        { name: 'A. Albatross', team: 'gulls', time: '1:12' },
        { name: 'C. Vixen', team: 'foxes', time: '0:28' }
      ];
    }
  }
};
