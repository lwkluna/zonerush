import { MAP_DATA, PALETTE } from './data/map.js';
import { Fighter } from './player.js';
import { spawnBots, updateBot } from './bots.js';
import { Bullets } from './bullets.js';
import { Zone } from './zone.js';

const BOT_COUNT = 5;
const $ = id => document.getElementById(id);
const cv = $('game'), c = cv.getContext('2d');
const mm = $('minimap'), mc = mm ? mm.getContext('2d') : null;
const { walls, width: MW, height: MH } = MAP_DATA;

let state = 'menu', player, bots = [], fighters = [], bullets, zone;
const keys = {}, mouse = { x: 0, y: 0, down: false };

const touchMove = { active: false, id: null, dx: 0, dy: 0 };
const touchAim = { active: false, id: null };
const stickZone = $('stick-zone');
const stickKnob = $('stick-knob');
const reloadBtn = $('reload-btn');
const STICK_MAX = 40;

function resetTouches() {
  touchMove.active = false;
  touchMove.id = null;
  touchMove.dx = 0;
  touchMove.dy = 0;
  touchAim.active = false;
  touchAim.id = null;
  if (stickKnob) stickKnob.style.transform = 'translate(0px, 0px)';
}

function updateStick(clientX, clientY) {
  if (!stickZone) return;
  const rect = stickZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let ox = clientX - cx;
  let oy = clientY - cy;
  const dist = Math.hypot(ox, oy);
  if (dist > STICK_MAX && dist > 0) {
    ox = (ox / dist) * STICK_MAX;
    oy = (oy / dist) * STICK_MAX;
  }
  if (stickKnob) stickKnob.style.transform = `translate(${ox}px, ${oy}px)`;
  touchMove.dx = dist > 6 ? ox / STICK_MAX : 0;
  touchMove.dy = dist > 6 ? oy / STICK_MAX : 0;
}

if (stickZone) {
  stickZone.addEventListener('touchstart', e => {
    e.preventDefault();
    e.stopPropagation();
    if (touchMove.active) return;
    const t = e.changedTouches[0];
    touchMove.active = true;
    touchMove.id = t.identifier;
    updateStick(t.clientX, t.clientY);
  }, { passive: false });

  stickZone.addEventListener('touchmove', e => {
    e.preventDefault();
    e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === touchMove.id) updateStick(t.clientX, t.clientY);
    }
  }, { passive: false });

  const endStick = e => {
    e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === touchMove.id) {
        touchMove.active = false;
        touchMove.id = null;
        touchMove.dx = 0;
        touchMove.dy = 0;
        if (stickKnob) stickKnob.style.transform = 'translate(0px, 0px)';
      }
    }
  };
  stickZone.addEventListener('touchend', endStick);
  stickZone.addEventListener('touchcancel', endStick);
}

if (reloadBtn) {
  reloadBtn.addEventListener('touchstart', e => {
    e.preventDefault();
    e.stopPropagation();
    if (player?.alive) player.reload(performance.now());
  }, { passive: false });
  reloadBtn.addEventListener('click', () => {
    if (player?.alive) player.reload(performance.now());
  });
}

// Any touch outside the joystick and reload button aims + fires in that direction
addEventListener('touchstart', e => {
  if (state !== 'playing') return;
  for (const t of e.changedTouches) {
    if (t.identifier === touchMove.id) continue;
    if (!touchAim.active) {
      touchAim.active = true;
      touchAim.id = t.identifier;
      mouse.x = t.clientX;
      mouse.y = t.clientY;
    }
  }
}, { passive: true });

addEventListener('touchmove', e => {
  if (state !== 'playing') return;
  for (const t of e.changedTouches) {
    if (t.identifier === touchAim.id) {
      mouse.x = t.clientX;
      mouse.y = t.clientY;
    }
  }
}, { passive: true });

const endAimTouch = e => {
  for (const t of e.changedTouches) {
    if (t.identifier === touchAim.id) {
      touchAim.active = false;
      touchAim.id = null;
    }
  }
};
addEventListener('touchend', endAimTouch);
addEventListener('touchcancel', endAimTouch);

function resize() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', resize); resize();
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyR' && player?.alive) player.reload(performance.now()); });
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener('mousedown', e => { if (e.button === 0) mouse.down = true; });
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
addEventListener('contextmenu', e => e.preventDefault());
$('start-btn').addEventListener('click', startGame);

function startGame() {
  const pts = [...MAP_DATA.spawnPoints].sort(() => Math.random() - 0.5);
  player = new Fighter(pts[0].x, pts[0].y, 'rifle');
  bots = spawnBots(pts.slice(1), BOT_COUNT);
  fighters = [player, ...bots];
  bullets = new Bullets(); zone = new Zone(MAP_DATA);
  mouse.down = false; resetTouches(); state = 'playing';
  $('overlay').style.display = 'none';
}

function endGame(won, place) {
  state = 'over';
  resetTouches();
  $('overlay-title').textContent = won ? 'VICTORY' : 'ELIMINATED';
  $('overlay-sub').textContent = won ? 'Last one standing!' : `You placed #${place}`;
  $('start-btn').textContent = 'PLAY AGAIN';
  $('overlay').style.display = 'flex';
}

function update(dt, now) {
  if (player.alive) {
    player.update(now);
    let dx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    let dy = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
    if (touchMove.active) { dx = touchMove.dx; dy = touchMove.dy; }
    player.move(dx, dy, dt, walls, MAP_DATA);
    player.angle = Math.atan2(mouse.y - cv.height / 2, mouse.x - cv.width / 2);
    if ((mouse.down || touchAim.active) && state === 'playing') player.shoot(bullets, now);
  }
  const ctx = { fighters, walls, map: MAP_DATA, zone, bullets };
  for (const b of bots) if (b.alive) updateBot(b, dt, now, ctx);
  bullets.update(dt, walls, fighters);
  zone.update(dt, fighters);
  const alive = fighters.filter(f => f.alive).length;
  if (state === 'playing') {
    if (!player.alive) endGame(false, alive + 1);
    else if (alive <= 1) endGame(true, 1);
  }
}

function drawFighter(f) {
  c.fillStyle = f.isBot ? PALETTE.bot : PALETTE.player;
  c.beginPath(); c.arc(f.x, f.y, f.r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = f.weapon.color; c.lineWidth = 5;
  c.beginPath(); c.moveTo(f.x, f.y);
  c.lineTo(f.x + Math.cos(f.angle) * (f.r + 10), f.y + Math.sin(f.angle) * (f.r + 10)); c.stroke();
  if (f.isBot) {
    c.fillStyle = '#000a'; c.fillRect(f.x - 18, f.y - 30, 36, 5);
    c.fillStyle = '#4ade80'; c.fillRect(f.x - 18, f.y - 30, 36 * (f.hp / 100), 5);
  }
}

function render() {
  c.fillStyle = PALETTE.floor; c.fillRect(0, 0, cv.width, cv.height);
  if (!player) return;
  const camX = player.x - cv.width / 2, camY = player.y - cv.height / 2;
  c.save(); c.translate(-camX, -camY);
  c.strokeStyle = PALETTE.grid; c.lineWidth = 1; c.beginPath();
  for (let x = Math.max(0, Math.floor(camX / 100) * 100); x <= Math.min(MW, camX + cv.width); x += 100) { c.moveTo(x, 0); c.lineTo(x, MH); }
  for (let y = Math.max(0, Math.floor(camY / 100) * 100); y <= Math.min(MH, camY + cv.height); y += 100) { c.moveTo(0, y); c.lineTo(MW, y); }
  c.stroke(); c.strokeStyle = PALETTE.wallStroke; c.lineWidth = 4; c.strokeRect(0, 0, MW, MH);
  c.fillStyle = PALETTE.wallFill; c.strokeStyle = PALETTE.wallStroke; c.lineWidth = 2;
  for (const w of walls) { c.fillRect(w.x, w.y, w.w, w.h); c.strokeRect(w.x, w.y, w.w, w.h); }
  for (const b of bullets.list) { c.fillStyle = b.color; c.beginPath(); c.arc(b.x, b.y, 3, 0, Math.PI * 2); c.fill(); }
  for (const f of fighters) if (f.alive) drawFighter(f);
  // danger area outside the zone
  c.fillStyle = PALETTE.zoneDanger; c.beginPath();
  c.rect(-3000, -3000, MW + 6000, MH + 6000); c.arc(zone.cx, zone.cy, zone.radius, 0, Math.PI * 2); c.fill('evenodd');
  c.strokeStyle = PALETTE.zoneSafe; c.lineWidth = 5; c.beginPath(); c.arc(zone.cx, zone.cy, zone.radius, 0, Math.PI * 2); c.stroke();
  c.restore();
  renderHUD(); renderMinimap();
}

function renderHUD() {
  const set = (id, fn) => { const e = $(id); if (e) fn(e); };
  set('hp-fill', e => e.style.width = player.hp + '%');
  set('shield-fill', e => e.style.width = player.shield + '%');
  set('hp-text', e => e.textContent = Math.ceil(player.hp));
  set('shield-text', e => e.textContent = Math.ceil(player.shield));
  set('weapon-name', e => e.textContent = player.weapon.name);
  set('ammo', e => e.textContent = player.reloading ? 'Reloading...' : `${player.ammo}/${player.weapon.magSize}`);
  set('zone-timer', e => e.textContent = zone.label);
  set('alive-count', e => e.textContent = 'Alive: ' + fighters.filter(f => f.alive).length);
}

function renderMinimap() {
  if (!mc) return;
  const s = mm.width / MW;
  mc.clearRect(0, 0, mm.width, mm.height);
  mc.fillStyle = '#0008'; mc.fillRect(0, 0, mm.width, mm.height);
  mc.fillStyle = PALETTE.wallStroke; for (const w of walls) mc.fillRect(w.x * s, w.y * s, Math.max(1, w.w * s), Math.max(1, w.h * s));
  mc.strokeStyle = PALETTE.zoneSafe; mc.lineWidth = 2; mc.beginPath(); mc.arc(zone.cx * s, zone.cy * s, zone.radius * s, 0, Math.PI * 2); mc.stroke();
  for (const f of fighters) {
    if (!f.alive || (f.isBot && Math.hypot(f.x - player.x, f.y - player.y) > 600)) continue;
    mc.fillStyle = f.isBot ? PALETTE.bot : PALETTE.player; mc.beginPath(); mc.arc(f.x * s, f.y * s, 3, 0, Math.PI * 2); mc.fill();
  }
}

let last = performance.now();
function frame(t) {
  const dt = Math.min((t - last) / 1000, 0.05); last = t;
  if (state !== 'menu') update(dt, t);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);