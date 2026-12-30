// js/main.js — Entry, UI, input, render loop
import { LEVELS } from '../data/levels.js';
import { Game } from './game.js';
import { ROWS, COLS, COLORS } from './board.js';
import * as Audio from './audio.js';

const game = new Game();
let selected = null;
let currentLevelId = 1;

window.showScreen = function(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (id === 'map') renderMap();
  if (id === 'game') renderAll();
  if (id === 'shop') updateShop();
};

window.startLevel = startLevel;

function renderMap() {
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';
  LEVELS.forEach(lv => {
    const btn = document.createElement('button');
    btn.className = 'level-btn' + (lv.id > game.unlocked ? ' locked' : '');
    btn.innerHTML = `${lv.id}<div class="stars">${'★'.repeat(game.stars[lv.id]||0)}</div>`;
    btn.disabled = lv.id > game.unlocked;
    if (lv.id <= game.unlocked) btn.onclick = () => startLevel(lv.id);
    grid.appendChild(btn);
  });
}

function startLevel(id) {
  if (game.lives <= 0) { alert('No lives! Wait or buy refill.'); return; }
  currentLevelId = id;
  const lv = LEVELS.find(l => l.id === id);
  if (!game.startLevel(lv)) return;
  game.spendLife();
  showScreen('game');
  renderAll();
  Audio.initAudio();
}

function renderAll() {
  renderBoard();
  updateHUD();
}

function renderBoard() {
  const el = document.getElementById('board');
  el.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const t = game.board[r][c];
      const div = document.createElement('div');
      div.className = 'tile';
      if (selected && selected.r === r && selected.c === c) div.classList.add('selected');
      if (t) {
        const col = COLORS[t.color] || COLORS[0];
        div.innerHTML = `<svg class="candy" viewBox="0 0 40 40">${shapeSVG(t, col)}</svg>`;
        if (t.frosting) div.innerHTML += `<div class="frosting" style="opacity:${t.frosting*0.35}"></div>`;
        if (t.lock) div.innerHTML += `<div class="lock"></div>`;
        if (t.chocolate) div.innerHTML += `<div class="chocolate"></div>`;
        if (t.ingredient) div.innerHTML += `<div style="position:absolute;font-size:18px">🍒</div>`;
      }
      div.onpointerdown = e => onPointerDown(e, r, c);
      div.onpointerup = e => onPointerUp(e, r, c);
      el.appendChild(div);
    }
  }
}

function shapeSVG(t, col) {
  if (t.special === 'bomb') return `<circle cx="20" cy="20" r="16" fill="url(#rb)"/><defs><linearGradient id="rb"><stop offset="0%" stop-color="#ff6b6b"/><stop offset="50%" stop-color="#feca57"/><stop offset="100%" stop-color="#48dbfb"/></linearGradient></defs>`;
  if (t.special === 'wrapped') return `<polygon points="20,4 36,20 20,36 4,20" fill="${col.fill}" stroke="${col.stroke}" stroke-width="2"/>`;
  if (t.special?.startsWith('striped')) return `<rect x="8" y="8" width="24" height="24" rx="6" fill="${col.fill}"/>`;
  if (col.shape === 'heart') return `<path d="M20 12 C14 6 4 14 8 22 C4 30 14 38 20 32 C26 38 36 30 32 22 C36 14 26 6 20 12 Z" fill="${col.fill}" stroke="${col.stroke}"/>`;
  if (col.shape === 'drop') return `<path d="M20 6 C28 6 34 14 34 22 C34 30 20 38 20 38 C20 38 6 30 6 22 C6 14 12 6 20 6 Z" fill="${col.fill}" stroke="${col.stroke}"/>`;
  if (col.shape === 'square') return `<rect x="8" y="8" width="24" height="24" rx="6" fill="${col.fill}" stroke="${col.stroke}"/>`;
  if (col.shape === 'star') return `<polygon points="20,6 24,16 34,16 26,22 30,32 20,26 10,32 14,22 6,16 16,16" fill="${col.fill}" stroke="${col.stroke}"/>`;
  return `<polygon points="20,6 34,20 20,34 6,20" fill="${col.fill}" stroke="${col.stroke}"/>`;
}

function updateHUD() {
  document.getElementById('hudMoves').textContent = `Moves: ${game.moves}`;
  document.getElementById('hudScore').textContent = game.score;
  document.getElementById('hudLives').textContent = '♥'.repeat(game.lives) + '♡'.repeat(5-game.lives);
  const o = game.level?.objectives || {};
  let txt = '';
  if (o.collect) txt += Object.entries(o.collect).map(([k,v]) => `${COLORS[k].name}:${game.collected[k]||0}/${v}`).join(' ') + ' ';
  if (o.clearFrosting) txt += `Frosting:${game.frostingCleared}/${o.clearFrosting} `;
  if (o.clearLocks) txt += `Locks:${game.locksCleared}/${o.clearLocks} `;
  if (o.dropIngredients) txt += `Drop:${game.ingredientsDropped}/${o.dropIngredients} `;
  if (o.score) txt += `Score:${game.score}/${o.score}`;
  document.getElementById('objectives').textContent = txt;
}

let pointerStart = null;
function onPointerDown(e, r, c) {
  if (game.state !== 'IDLE') return;
  pointerStart = { x: e.clientX, y: e.clientY, r, c };
}
function onPointerUp(e, r, c) {
  if (!pointerStart || game.state !== 'IDLE') return;
  const dx = e.clientX - pointerStart.x, dy = e.clientY - pointerStart.y;
  if (Math.hypot(dx, dy) > 28) {
    let dr=0, dc=0;
    if (Math.abs(dx) > Math.abs(dy)) dc = dx>0?1:-1; else dr = dy>0?1:-1;
    const nr = pointerStart.r + dr, nc = pointerStart.c + dc;
    if (nr>=0 && nr<ROWS && nc>=0 && nc<COLS) trySwap(pointerStart.r, pointerStart.c, nr, nc);
  } else {
    if (selected && selected.r===r && selected.c===c) selected=null;
    else if (selected && Math.abs(selected.r-r)+Math.abs(selected.c-c)===1) trySwap(selected.r, selected.c, r, c);
    else selected = {r,c};
    renderBoard();
  }
  pointerStart = null;
}

async function trySwap(r1,c1,r2,c2) {
  const a = game.board[r1][c1], b = game.board[r2][c2];
  if (!a || !b || a.lock || b.lock) { Audio.playThud(); return; }
  game.state = 'SWAPPING';
  selected = null;
  [game.board[r1][c1], game.board[r2][c2]] = [b, a];
  renderBoard();
  await new Promise(r => setTimeout(r, 180));
  const { findMatches, applyCombo } = await import('./board.js');
  const matches = findMatches(game.board);
  const isCombo = a.special && b.special && a.special!=='ingredient' && b.special!=='ingredient';
  if (matches.length === 0 && !isCombo) {
    [game.board[r1][c1], game.board[r2][c2]] = [a, b];
    Audio.playThud();
    game.state = 'IDLE';
    renderBoard();
    return;
  }
  game.moves--;
  Audio.playPop();
  if (isCombo) {
    const res = applyCombo({...a,r:r1,c:c1}, {...b,r:r2,c:c2}, game.board);
    res.clear.forEach(k => {
      const [rr,cc] = k.split(',').map(Number);
      if (game.board[rr][cc]) game.board[rr][cc] = null;
    });
    Audio.playBoom();
    document.getElementById('board').classList.add('shake');
    setTimeout(() => document.getElementById('board').classList.remove('shake'), 300);
  }
  await game.process(isCombo);
  renderAll();
  if (game.state === 'WIN') document.getElementById('winModal').style.display = 'flex';
  if (game.state === 'LOSE') document.getElementById('continueModal').style.display = 'flex';
}

window.useBooster = function(type) {
  if (game.state !== 'IDLE' || (game.boosters[type]||0) <= 0) return;
  game.boosters[type]--;
  if (type === 'shuffle') game.shuffleNormals();
  if (type === 'hammer' && selected) {
    game.board[selected.r][selected.c] = null;
    game.process();
  }
  game.save();
  renderAll();
};

window.buyMoves = function() {
  if (game.gold < 10) { alert('Need 10 Gold'); return; }
  game.gold -= 10;
  game.moves += 5;
  game.state = 'IDLE';
  document.getElementById('continueModal').style.display = 'none';
  game.save();
  renderAll();
};
window.giveUp = function() {
  document.getElementById('continueModal').style.display = 'none';
  showScreen('map');
};
window.nextLevel = function() {
  document.getElementById('winModal').style.display = 'none';
  if (currentLevelId < 30) startLevel(currentLevelId + 1);
  else showScreen('map');
};

window.buyLife = function() {
  if (game.gold < 5) return alert('Need 5 Gold');
  game.gold -= 5; game.lives = 5; game.save(); updateShop();
};
window.buyBooster = function(type) {
  const cost = type==='hammer'?3:2;
  if (game.gold < cost) return alert('Not enough Gold');
  game.gold -= cost; game.boosters[type] = (game.boosters[type]||0)+1; game.save(); updateShop();
};
window.toggleMute = function() { game.muted = document.getElementById('muteChk').checked; Audio.setMuted(game.muted); game.save(); };
window.toggleMotion = function() { game.reducedMotion = document.getElementById('motionChk').checked; game.save(); };
function updateShop() {
  const c = document.getElementById('shopCoins');
  const g = document.getElementById('shopGold');
  if (c) c.textContent = game.coins;
  if (g) g.textContent = game.gold;
}

game.refillLives();
renderMap();
console.log('Sugar Rush v2.0 ready');
