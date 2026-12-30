// data/levels.js — 30 playable levels, sawtooth difficulty (Easy/Med/Hard/Relief)
export const LEVELS = [
  // 1-5 Easy intro
  { id:1, moves:25, stars:[800,1400,2000], objectives:{collect:{0:20,1:20}}, colors:4, frostings:[], locks:[], chocolate:[], ingredients:[] },
  { id:2, moves:22, stars:[900,1500,2200], objectives:{collect:{2:25}}, colors:4, frostings:[], locks:[], chocolate:[], ingredients:[] },
  { id:3, moves:20, stars:[1000,1600,2400], objectives:{clearFrosting:8}, colors:4, frostings:genFrosting(8,1), locks:[], chocolate:[], ingredients:[] },
  { id:4, moves:24, stars:[1100,1700,2500], objectives:{collect:{0:15,3:15}}, colors:5, frostings:[], locks:[], chocolate:[], ingredients:[] },
  { id:5, moves:18, stars:[1200,1800,2600], objectives:{score:1500}, colors:4, frostings:[], locks:[], chocolate:[], ingredients:[] },
  // 6-10 Medium + locks
  { id:6, moves:22, stars:[1300,1900,2800], objectives:{clearFrosting:12, clearLocks:2}, colors:5, frostings:genFrosting(12,1), locks:[{r:3,c:3},{r:4,c:4}], chocolate:[], ingredients:[] },
  { id:7, moves:20, stars:[1400,2000,3000], objectives:{collect:{1:20,4:20}}, colors:5, frostings:[], locks:[], chocolate:[], ingredients:[] },
  { id:8, moves:25, stars:[1500,2100,3200], objectives:{clearFrosting:16}, colors:5, frostings:genFrosting(16,2), locks:[], chocolate:[], ingredients:[] },
  { id:9, moves:18, stars:[1600,2200,3400], objectives:{collect:{0:30}}, colors:6, frostings:[], locks:[], chocolate:[], ingredients:[] },
  { id:10, moves:22, stars:[1700,2300,3600], objectives:{score:2000, clearLocks:3}, colors:5, frostings:[], locks:[{r:2,c:2},{r:2,c:5},{r:5,c:3}], chocolate:[], ingredients:[] },
  // 11-15 Hard + chocolate start
  { id:11, moves:20, stars:[1800,2500,3800], objectives:{clearFrosting:10, collect:{2:15}}, colors:5, frostings:genFrosting(10,1), locks:[], chocolate:[{r:3,c:3}], ingredients:[] },
  { id:12, moves:18, stars:[1900,2600,4000], objectives:{clearLocks:4}, colors:6, frostings:[], locks:[{r:1,c:1},{r:1,c:6},{r:6,c:1},{r:6,c:6}], chocolate:[], ingredients:[] },
  { id:13, moves:22, stars:[2000,2700,4200], objectives:{score:2500}, colors:5, frostings:[], locks:[], chocolate:[{r:2,c:2},{r:5,c:5}], ingredients:[] },
  { id:14, moves:16, stars:[2100,2800,4400], objectives:{clearFrosting:20}, colors:6, frostings:genFrosting(20,1), locks:[], chocolate:[], ingredients:[] },
  { id:15, moves:20, stars:[2200,3000,4600], objectives:{collect:{0:10,1:10,2:10,3:10}}, colors:5, frostings:[], locks:[], chocolate:[{r:3,c:4}], ingredients:[] },
  // 16-20 Relief + ingredients
  { id:16, moves:28, stars:[1800,2400,3600], objectives:{dropIngredients:2}, colors:4, frostings:[], locks:[], chocolate:[], ingredients:[{r:0,c:3},{r:0,c:4}] },
  { id:17, moves:24, stars:[2000,2600,3800], objectives:{collect:{4:25}, clearFrosting:8}, colors:5, frostings:genFrosting(8,1), locks:[], chocolate:[], ingredients:[] },
  { id:18, moves:22, stars:[2100,2700,4000], objectives:{score:2200}, colors:4, frostings:[], locks:[], chocolate:[], ingredients:[] },
  { id:19, moves:20, stars:[2200,2800,4200], objectives:{dropIngredients:3, clearLocks:2}, colors:5, frostings:[], locks:[{r:6,c:2},{r:6,c:5}], chocolate:[], ingredients:[{r:0,c:1},{r:0,c:3},{r:0,c:5}] },
  { id:20, moves:26, stars:[2000,2600,3900], objectives:{clearFrosting:12}, colors:4, frostings:genFrosting(12,2), locks:[], chocolate:[], ingredients:[] },
  // 21-25 Hard ramp
  { id:21, moves:18, stars:[2400,3200,4800], objectives:{collect:{0:35}}, colors:6, frostings:[], locks:[], chocolate:[{r:1,c:1},{r:1,c:6},{r:6,c:1},{r:6,c:6}], ingredients:[] },
  { id:22, moves:16, stars:[2500,3300,5000], objectives:{clearFrosting:24}, colors:6, frostings:genFrosting(24,1), locks:[], chocolate:[], ingredients:[] },
  { id:23, moves:20, stars:[2600,3400,5200], objectives:{dropIngredients:4, score:2000}, colors:5, frostings:[], locks:[], chocolate:[{r:3,c:3}], ingredients:[{r:0,c:2},{r:0,c:3},{r:0,c:4},{r:0,c:5}] },
  { id:24, moves:15, stars:[2700,3500,5400], objectives:{clearLocks:6}, colors:6, frostings:[], locks:genLocks(6), chocolate:[], ingredients:[] },
  { id:25, moves:18, stars:[2800,3600,5600], objectives:{collect:{1:20,3:20}, clearFrosting:10}, colors:6, frostings:genFrosting(10,2), locks:[], chocolate:[{r:2,c:4},{r:5,c:3}], ingredients:[] },
  // 26-30 Super hard / relief mix
  { id:26, moves:22, stars:[2500,3300,5000], objectives:{dropIngredients:3}, colors:5, frostings:[], locks:[], chocolate:[], ingredients:[{r:0,c:2},{r:0,c:4},{r:0,c:6}] },
  { id:27, moves:14, stars:[3000,3800,5800], objectives:{score:3000}, colors:6, frostings:[], locks:[], chocolate:[{r:0,c:0},{r:0,c:7},{r:7,c:0},{r:7,c:7}], ingredients:[] },
  { id:28, moves:16, stars:[3100,3900,6000], objectives:{clearFrosting:28, clearLocks:2}, colors:6, frostings:genFrosting(28,1), locks:[{r:3,c:3},{r:4,c:4}], chocolate:[], ingredients:[] },
  { id:29, moves:18, stars:[3200,4000,6200], objectives:{collect:{0:15,1:15,2:15,3:15,4:15}}, colors:5, frostings:[], locks:[], chocolate:[{r:3,c:2},{r:3,c:5}], ingredients:[] },
  { id:30, moves:20, stars:[3000,4000,6000], objectives:{score:3500, dropIngredients:2, clearFrosting:8}, colors:6, frostings:genFrosting(8,2), locks:[], chocolate:[{r:1,c:3},{r:6,c:4}], ingredients:[{r:0,c:3},{r:0,c:4}] }
];

function genFrosting(n, layers) {
  const out = [];
  const used = new Set();
  while (out.length < n) {
    const r = 1 + Math.floor(Math.random()*6);
    const c = 1 + Math.floor(Math.random()*6);
    const k = r+','+c;
    if (!used.has(k)) { used.add(k); out.push({r,c,hits:layers}); }
  }
  return out;
}
function genLocks(n) {
  const out = [];
  const used = new Set();
  while (out.length < n) {
    const r = Math.floor(Math.random()*8);
    const c = Math.floor(Math.random()*8);
    const k = r+','+c;
    if (!used.has(k)) { used.add(k); out.push({r,c}); }
  }
  return out;
}
