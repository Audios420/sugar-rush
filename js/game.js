// js/game.js — State machine, cascade loop, economy, persistence
import { generateBoard, findMatches, hasValidMoves, resolveSpecials, applyCombo, gravityAndRefill, spreadChocolate, createTile, ROWS, COLS } from './board.js';
import * as Audio from './audio.js';

export class Game {
  constructor() {
    this.state = 'IDLE';
    this.board = null;
    this.level = null;
    this.moves = 0;
    this.score = 0;
    this.combo = 1;
    this.collected = {};
    this.frostingCleared = 0;
    this.locksCleared = 0;
    this.ingredientsDropped = 0;
    this.lives = 5;
    this.coins = 100;
    this.gold = 5;
    this.boosters = { hammer:1, shuffle:1, freeSwap:0 };
    this.unlocked = 1;
    this.stars = {};
    this.muted = false;
    this.reducedMotion = false;
    this.lastLifeTime = Date.now();
    this.load();
  }

  load() {
    try {
      const s = JSON.parse(localStorage.getItem('sugarRush') || '{}');
      Object.assign(this, s);
      this.refillLives();
    } catch(e) {}
  }
  save() {
    localStorage.setItem('sugarRush', JSON.stringify({
      lives:this.lives, coins:this.coins, gold:this.gold, boosters:this.boosters,
      unlocked:this.unlocked, stars:this.stars, muted:this.muted, reducedMotion:this.reducedMotion,
      lastLifeTime:this.lastLifeTime
    }));
  }
  refillLives() {
    const now = Date.now();
    const elapsed = now - (this.lastLifeTime || now);
    const gained = Math.floor(elapsed / (30*60*1000));
    if (gained > 0 && this.lives < 5) {
      this.lives = Math.min(5, this.lives + gained);
      this.lastLifeTime = now - (elapsed % (30*60*1000));
      this.save();
    }
  }

  startLevel(level) {
    if (this.lives <= 0) return false;
    this.level = level;
    this.board = generateBoard(level);
    this.moves = level.moves;
    this.score = 0;
    this.combo = 1;
    this.collected = {0:0,1:0,2:0,3:0,4:0,5:0};
    this.frostingCleared = 0;
    this.locksCleared = 0;
    this.ingredientsDropped = 0;
    this.state = 'IDLE';
    return true;
  }

  async process(fromCombo = false) {
    let any = true;
    while (any) {
      const matches = findMatches(this.board);
      if (!matches.length) { any = false; break; }
      this.state = 'CRUSHING';
      Audio.playChime(this.combo - 1);
      const specials = resolveSpecials(matches, this.board);
      const toRemove = new Set();
      matches.forEach(m => m.positions.forEach(p => toRemove.add(`${p.r},${p.c}`)));

      let pts = 0;
      matches.forEach(m => {
        pts += m.length * 25 * this.combo;
        m.positions.forEach(p => {
          const t = this.board[p.r][p.c];
          if (t && !t.special) this.collected[t.color] = (this.collected[t.color]||0) + 1;
          if (t?.frosting > 0) {
            t.frosting--;
            if (t.frosting === 0) this.frostingCleared++;
          }
          if (t?.lock) { t.lock = false; this.locksCleared++; }
        });
      });
      this.score += pts;
      this.combo++;

      toRemove.forEach(k => {
        const [r,c] = k.split(',').map(Number);
        this.board[r][c] = null;
      });
      specials.forEach(s => {
        if (this.board[s.r]?.[s.c] === null) this.board[s.r][s.c] = createTile(s.color, s.special);
      });

      await sleep(this.reducedMotion ? 50 : 280);
      this.state = 'FALLING';
      gravityAndRefill(this.board, this.level.colors || 5);
      for (let c=0;c<COLS;c++) {
        if (this.board[ROWS-1][c]?.ingredient) {
          this.ingredientsDropped++;
          this.board[ROWS-1][c] = null;
        }
      }
      await sleep(this.reducedMotion ? 50 : 220);
    }
    this.combo = 1;
    if (!fromCombo) spreadChocolate(this.board);
    if (this.checkWin()) { this.state = 'WIN'; Audio.playWin(); this.onWin(); return; }
    if (this.moves <= 0) { this.state = 'LOSE'; Audio.playLose(); return; }
    if (!hasValidMoves(this.board)) {
      this.state = 'SHUFFLING';
      this.shuffleNormals();
      await sleep(400);
    }
    this.state = 'IDLE';
  }

  checkWin() {
    const o = this.level.objectives;
    if (o.collect) for (const [col, need] of Object.entries(o.collect)) if ((this.collected[col]||0) < need) return false;
    if (o.clearFrosting && this.frostingCleared < o.clearFrosting) return false;
    if (o.clearLocks && this.locksCleared < o.clearLocks) return false;
    if (o.dropIngredients && this.ingredientsDropped < o.dropIngredients) return false;
    if (o.score && this.score < o.score) return false;
    return true;
  }

  onWin() {
    const s = this.calcStars();
    this.stars[this.level.id] = Math.max(this.stars[this.level.id]||0, s);
    if (this.level.id >= this.unlocked) this.unlocked = this.level.id + 1;
    this.coins += 20 + s*10;
    this.lives = Math.min(5, this.lives);
    this.save();
  }
  calcStars() {
    const [a,b,c] = this.level.stars;
    if (this.score >= c) return 3;
    if (this.score >= b) return 2;
    if (this.score >= a) return 1;
    return 0;
  }

  shuffleNormals() {
    const cols = [];
    for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
      const t = this.board[r][c];
      if (t && !t.special && !t.frosting && !t.lock && !t.chocolate && !t.ingredient) cols.push(t.color);
    }
    cols.sort(() => Math.random()-0.5);
    let i=0;
    for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
      const t = this.board[r][c];
      if (t && !t.special && !t.frosting && !t.lock && !t.chocolate && !t.ingredient) t.color = cols[i++];
    }
  }

  spendLife() {
    if (this.lives > 0) { this.lives--; this.lastLifeTime = Date.now(); this.save(); }
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
