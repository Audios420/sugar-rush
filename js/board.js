// js/board.js — Grid, MatchFinder, Specials, Combos, Gravity, Blockers
export const ROWS = 8;
export const COLS = 8;
export const COLORS = [
  { id:0, name:'Red', fill:'#ff6b6b', stroke:'#e74c3c', shape:'heart' },
  { id:1, name:'Blue', fill:'#48dbfb', stroke:'#0abde3', shape:'drop' },
  { id:2, name:'Green', fill:'#1dd1a1', stroke:'#10ac84', shape:'square' },
  { id:3, name:'Yellow', fill:'#feca57', stroke:'#ff9f43', shape:'star' },
  { id:4, name:'Purple', fill:'#a29bfe', stroke:'#6c5ce7', shape:'diamond' },
  { id:5, name:'Orange', fill:'#ff9f43', stroke:'#ee5a24', shape:'oval' }
];

let nextId = 1;
export function createTile(color = Math.floor(Math.random()*5), special = null, extras = {}) {
  return {
    id: nextId++,
    color,
    special,
    frosting: extras.frosting || 0,
    lock: extras.lock || false,
    chocolate: extras.chocolate || false,
    ingredient: extras.ingredient || false,
    ...extras
  };
}

export function generateBoard(level) {
  let board;
  do {
    board = Array.from({length:ROWS}, () =>
      Array.from({length:COLS}, () => createTile(Math.floor(Math.random()*(level.colors||5))))
    );
  } while (findMatches(board).length > 0);

  level.frostings?.forEach(f => {
    if (board[f.r]?.[f.c]) board[f.r][f.c].frosting = f.hits;
  });
  level.locks?.forEach(l => {
    if (board[l.r]?.[l.c]) board[l.r][l.c].lock = true;
  });
  level.chocolate?.forEach(ch => {
    if (board[ch.r]?.[ch.c]) board[ch.r][ch.c].chocolate = true;
  });
  level.ingredients?.forEach(ing => {
    if (board[ing.r]?.[ing.c]) {
      board[ing.r][ing.c].ingredient = true;
      board[ing.r][ing.c].special = 'ingredient';
    }
  });
  return board;
}

export function findMatches(board) {
  const matches = [];
  for (let r = 0; r < ROWS; r++) {
    let count = 1;
    for (let c = 1; c < COLS; c++) {
      const a = board[r][c], b = board[r][c-1];
      if (a && b && a.color === b.color && !a.lock && !b.lock && !a.ingredient && !b.ingredient) count++;
      else {
        if (count >= 3) matches.push(makeMatch(r, c-1, count, 'h', board));
        count = 1;
      }
    }
    if (count >= 3) matches.push(makeMatch(r, COLS-1, count, 'h', board));
  }
  for (let c = 0; c < COLS; c++) {
    let count = 1;
    for (let r = 1; r < ROWS; r++) {
      const a = board[r][c], b = board[r-1][c];
      if (a && b && a.color === b.color && !a.lock && !b.lock && !a.ingredient && !b.ingredient) count++;
      else {
        if (count >= 3) matches.push(makeMatch(r-1, c, count, 'v', board));
        count = 1;
      }
    }
    if (count >= 3) matches.push(makeMatch(ROWS-1, c, count, 'v', board));
  }
  return matches;
}

function makeMatch(r, c, len, dir, board) {
  const positions = [];
  for (let i = 0; i < len; i++) {
    positions.push(dir === 'h' ? {r, c: c-i} : {r: r-i, c});
  }
  return { positions, color: board[positions[0].r][positions[0].c].color, dir, length: len };
}

export function hasValidMoves(board) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      for (const [dr, dc] of [[0,1],[1,0]]) {
        const nr = r+dr, nc = c+dc;
        if (nr < ROWS && nc < COLS && board[r][c] && board[nr][nc] && !board[r][c].lock && !board[nr][nc].lock) {
          const temp = board[r][c];
          board[r][c] = board[nr][nc];
          board[nr][nc] = temp;
          const valid = findMatches(board).length > 0 || (board[r][c]?.special && board[nr][nc]?.special);
          board[nr][nc] = board[r][c];
          board[r][c] = temp;
          if (valid) return true;
        }
      }
    }
  }
  return false;
}

export function resolveSpecials(matches, board) {
  const toPlace = [];
  const posCount = {};
  matches.forEach(m => {
    m.positions.forEach(p => {
      const k = `${p.r},${p.c}`;
      posCount[k] = (posCount[k]||0)+1;
    });
    if (m.length >= 5) {
      const mid = m.positions[Math.floor(m.length/2)];
      toPlace.push({ ...mid, special: 'bomb', color: m.color });
    } else if (m.length === 4) {
      const mid = m.positions[Math.floor(m.length/2)];
      toPlace.push({ ...mid, special: m.dir === 'h' ? 'striped-h' : 'striped-v', color: m.color });
    }
  });
  Object.entries(posCount).forEach(([k, cnt]) => {
    if (cnt >= 2) {
      const [r,c] = k.split(',').map(Number);
      toPlace.push({ r, c, special: 'wrapped', color: board[r][c]?.color || 0 });
    }
  });
  return toPlace;
}

export function applyCombo(a, b, board) {
  const result = { clear: new Set() };
  const key = (r,c) => `${r},${c}`;
  const addArea = (cr, cc, rad) => {
    for (let dr=-rad; dr<=rad; dr++) for (let dc=-rad; dc<=rad; dc++) {
      const nr=cr+dr, nc=cc+dc;
      if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS) result.clear.add(key(nr,nc));
    }
  };
  const addLine = (r, c, dir) => {
    if (dir === 'h' || dir === 'both') for (let i=0;i<COLS;i++) result.clear.add(key(r,i));
    if (dir === 'v' || dir === 'both') for (let i=0;i<ROWS;i++) result.clear.add(key(i,c));
  };
  if (a.special === 'bomb' && b.special === 'bomb') {
    for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) result.clear.add(key(r,c));
  } else if (a.special?.includes('striped') && b.special?.includes('striped')) {
    addLine(3, 3, 'both');
  } else if (a.special === 'wrapped' && b.special === 'wrapped') {
    addArea(3, 3, 2);
  } else if (a.special === 'bomb' || b.special === 'bomb') {
    const color = a.special === 'bomb' ? b.color : a.color;
    for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
      if (board[r][c]?.color === color) result.clear.add(key(r,c));
    }
  } else {
    addArea(3, 3, 2);
  }
  return result;
}

export function gravityAndRefill(board, colorCount = 5) {
  for (let c = 0; c < COLS; c++) {
    let write = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][c] && !board[r][c].chocolate) {
        if (write !== r) {
          board[write][c] = board[r][c];
          board[r][c] = null;
        }
        write--;
      }
    }
    for (let r = write; r >= 0; r--) {
      board[r][c] = createTile(Math.floor(Math.random()*colorCount));
    }
  }
  return board;
}

export function spreadChocolate(board) {
  const choco = [];
  for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
    if (board[r][c]?.chocolate) choco.push({r,c});
  }
  if (choco.length === 0) return false;
  for (const {r,c} of choco) {
    for (const [dr,dc] of [[0,1],[1,0],[0,-1],[-1,0]]) {
      const nr=r+dr, nc=c+dc;
      if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS && board[nr][nc] && !board[nr][nc].chocolate && !board[nr][nc].special && !board[nr][nc].lock) {
        board[nr][nc].chocolate = true;
        return true;
      }
    }
  }
  return false;
}
