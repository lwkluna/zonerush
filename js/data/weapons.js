export const WEAPONS = {
  pistol: {
    id: 'pistol',
    name: 'Classic Sidearm',
    damage: 14,
    fireRate: 300,
    bulletSpeed: 900,
    magSize: 12,
    reloadTime: 1100,
    spread: 0.04,
    color: '#ffd166'
  },
  rifle: {
    id: 'rifle',
    name: 'Vandal-Lite',
    damage: 20,
    fireRate: 140,
    bulletSpeed: 1150,
    magSize: 25,
    reloadTime: 1600,
    spread: 0.06,
    color: '#ff6b6b'
  }
};

export const ZONE_PHASES = [
  { waitTime: 15, shrinkTime: 15, endRadius: 650, damagePerSec: 4 },
  { waitTime: 12, shrinkTime: 15, endRadius: 350, damagePerSec: 10 },
  { waitTime: 10, shrinkTime: 12, endRadius: 100, damagePerSec: 20 }
];