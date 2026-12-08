// config.js - Game constants and configuration for Golden Hour Derby

export const CONFIG = {
  width: 1280,
  height: 800,
  pitch: {
    x: 80,
    y: 120,
    width: 1120,
    height: 600,
    goalWidth: 160,
    goalDepth: 35,
  },
  matchDuration: 120, // seconds (2:00)
  teams: {
    foxes: {
      name: 'Emberfield Foxes',
      short: 'FOX',
      primary: '#e67e22',
      secondary: '#d35400',
      shorts: '#2c3e50',
      numberColor: '#ffffff',
      gkPrimary: '#f1c40f',
      gkShorts: '#d35400',
    },
    gulls: {
      name: 'Harbour Gulls',
      short: 'GUL',
      primary: '#1abc9c',
      secondary: '#16a085',
      shorts: '#2c3e50',
      numberColor: '#ffffff',
      gkPrimary: '#3498db',
      gkShorts: '#2980b9',
    }
  },
  physics: {
    friction: 0.985,
    ballMaxSpeed: 14,
    playerSpeed: 3.4,
    captainSpeed: 4.2,
    tackleDistance: 32,
    kickPower: 11.5,
    passPower: 8.0,
  }
};
