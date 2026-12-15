export const PALETTE = {
  floor: '#161b22',
  grid: '#1f2630',
  wallFill: '#30363d',
  wallStroke: '#8b949e',
  player: '#38bdf8',
  bot: '#f43f5e',
  zoneSafe: 'rgba(56, 189, 248, 0.35)',
  zoneDanger: 'rgba(244, 63, 94, 0.18)'
};

export const MAP_DATA = {
  width: 2000,
  height: 2000,
  walls: [
    // Center tactical site cover blocks
    { x: 860, y: 860, w: 90, h: 30 },
    { x: 1050, y: 860, w: 90, h: 30 },
    { x: 860, y: 1110, w: 90, h: 30 },
    { x: 1050, y: 1110, w: 90, h: 30 },
    // Mid-lane L-bunkers
    { x: 450, y: 450, w: 180, h: 35 },
    { x: 450, y: 485, w: 35, h: 145 },
    { x: 1370, y: 450, w: 180, h: 35 },
    { x: 1515, y: 485, w: 35, h: 145 },
    { x: 450, y: 1515, w: 180, h: 35 },
    { x: 450, y: 1370, w: 35, h: 145 },
    { x: 1370, y: 1515, w: 180, h: 35 },
    { x: 1515, y: 1370, w: 35, h: 145 },
    // Outer cover pillars
    { x: 960, y: 320, w: 80, h: 80 },
    { x: 960, y: 1600, w: 80, h: 80 },
    { x: 320, y: 960, w: 80, h: 80 },
    { x: 1600, y: 960, w: 80, h: 80 }
  ],
  spawnPoints: [
    { x: 250, y: 250 },
    { x: 1750, y: 250 },
    { x: 250, y: 1750 },
    { x: 1750, y: 1750 },
    { x: 1000, y: 200 },
    { x: 1000, y: 1800 }
  ]
};