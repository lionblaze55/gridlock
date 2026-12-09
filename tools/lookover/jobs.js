// ---- playthrough bot: fast-forwards the real game loop and moves the player at realistic speeds ----
window.BOT = (() => { const B = { err: {}, src: 'idle', earn: {}, spend: {}, timeBy: {}, deaths: 0, busts: 0, missions: [], notes: [], samples: [] };
  const M = () => G.cash + G.bank; let last = M(), d0 = G.deaths | 0;
  B.tick = dt => { try { update(dt); } catch (e) { const k = String(e && e.message || e).slice(0, 140) + ' @' + String(e && e.stack || '').split('\n').slice(1, 5).map(s => s.trim().replace(/\(.*:(\d+):\d+\)/, ':$1')).join(' < '); B.err[k] = (B.err[k] || 0) + 1; }
    const m = M(), d = m - last; if (d > 0) B.earn[B.src] = (B.earn[B.src] || 0) + d; else if (d < 0) B.spend[B.src] = (B.spend[B.src] || 0) - d; last = m; B.timeBy[B.src] = (B.timeBy[B.src] || 0) + dt; };
  B.step = sec => { for (let i = 0; i < sec * 30; i++) B.tick(1 / 30); };
  B.note = s => { if (B.notes.length < 80 && !B.notes.includes(s)) B.notes.push(s); };
  { const _c = completeMission, _f = failMission; completeMission = function () { const m = G.mission; if (m) B.missions.push({ ok: 1, t: m.title, r: m.reward, dt: Math.round(G.t - (m._t0 || G.t)) }); return _c.apply(this, arguments); };
    failMission = function (why) { const m = G.mission; if (m) B.missions.push({ ok: 0, t: m.title, why: String(why).slice(0, 60), dt: Math.round(G.t - (m._t0 || G.t)) }); return _f.apply(this, arguments); };
    const _s = startMission; startMission = function (m) { m._t0 = G.t; return _s.apply(this, arguments); }; }
  { const _d = playerDie; playerDie = function () { B.deaths++; B.note('died during ' + B.src + (G.attacker ? ' (by ' + (G.attacker.role || G.attacker.type || '?') + (G.attacker.gang ? ':' + G.attacker.gang : '') + ')' : '')); return _d.apply(this, arguments); }; }
  B.wait = (cond, max) => { let t = 0; while (!cond() && t < max) { B.tick(1 / 30); t += 1 / 30; } return cond(); };
  // move toward a point; cars ~330 px/s effective (roads, turns), feet ~150 px/s running
  const ri = v => { let b = 0, bd = 1e18; for (let i = 0; i < NR; i++) { const d = Math.abs(roadCX(i) - v); if (d < bd) { bd = d; b = i; } } return [b, bd]; };
  const rj = v => { let b = 0, bd = 1e18; for (let j = 0; j < NR; j++) { const d = Math.abs(roadCY(j) - v); if (d < bd) { bd = d; b = j; } } return [b, bd]; };
  B.route = (x, y, r, maxT) => { const o = pCar() || G.player; if (G.scene) { exitBuilding(); B.step(.4); } const [ix, dx0] = ri(o.x), [jt, dy1] = rj(y), lim = RSP * T * 1.5; if (dx0 > lim || dy1 > lim || Math.hypot(x - o.x, y - o.y) < 500) return B.go(x, y, r, maxT);
    return B.go(roadCX(ix), o.y, 60, 60) && B.go(roadCX(ix), roadCY(jt), 60, 120) && B.go(x, roadCY(jt), 60, 120) && B.go(x, y, r, maxT); };
  B.go = (x, y, r, maxT) => { r = r || 40; maxT = maxT || 240; const p = G.player; let t = 0; if (G.scene) { exitBuilding(); B.step(.4); }
    while (t < maxT) { if (p.dead) { B.wait(() => !p.dead, 15); return false; } const c = pCar(), o = c || p, dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy);
      if (d < r) { if (c) { c.vx = c.vy = 0; c.spd = 0; } return true; } const v = c ? (c.d.boat ? 200 : (c.d.pedal ? 190 : c.type === 'bus' || c.type === 'dump' ? 300 : 380)) : 150, s = Math.min(d, v / 30); o.x += dx / d * s; o.y += dy / d * s; if (c) { c.a = Math.atan2(dy, dx); c.vx = c.vy = 0; c.spd = 0; } else p.a = Math.atan2(dy, dx);
      B.tick(1 / 30); t += 1 / 30; } return false; };
  B.getCar = () => { if (pCar()) return pCar(); const p = G.player; let best = null, bd = 1e18; for (const c of G.cars) { if (c.dead || c.d.boat || c.d.pedal || c.missionCar || c.copHeli || /police|cop|swat|tank|ambul|fire/.test(c.type)) continue; const d = dist2(c.x, c.y, p.x, p.y); if (d < bd) { bd = d; best = c; } }
    if (!best) return null; B.go(best.x, best.y, 40, 60); best.locked = 0; best.wired = 1; try { enterCar(best); } catch (e) { B.note('enterCar threw: ' + e.message); } B.step(1.6); return pCar(); };
  // lose the cops: drive away from them, hide if that fails
  B.evade = (max) => { max = max || 240; let t = 0; const p = G.player; while (stars() > 0 && t < max && !p.dead) { if (G.bustInfo || p.cuffed) break; const o = pCar() || p; let cx = 0, cy = 0, n = 0; for (const q of G.peds) if (!q.dead && q.role === 'cop' && dist2(q.x, q.y, o.x, o.y) < 900 * 900) { cx += q.x; cy += q.y; n++; } for (const c of G.cars) if (!c.dead && /police|swat/.test(c.type) && dist2(c.x, c.y, o.x, o.y) < 1200 * 1200) { cx += c.x; cy += c.y; n++; }
      let ax, ay; if (n) { ax = o.x - cx / n; ay = o.y - cy / n; } else { ax = Math.cos(t); ay = Math.sin(t); } const d = Math.hypot(ax, ay) || 1; B.go(o.x + ax / d * 700, o.y + ay / d * 700, 40, 3); t += 3; }
    return stars() === 0; };
  B.runMission = (maxT) => { maxT = maxT || 600; const t0 = G.t, p = G.player; let stuck = 0, lastTgt = null;
    while (G.mission && G.t - t0 < maxT) { const m = G.mission; if (p.dead) { B.wait(() => !p.dead, 15); continue; }
      if (m.needNoStars !== false && stars() > 0 && (m.title || '').match(/shipment|Heist|heist|Drop|deal|Deal/) ) { B.evade(90); continue; }
      const car = m.car || m.cab; if (car && !car.dead && pCar() !== car) { B.route(car.x, car.y, 35, 90); if (pCar()) exitCar(true); B.step(.3); car.locked = 0; car.wired = 1; try { enterCar(car); } catch (e) { B.note('enterCar threw ' + e.message); } B.step(1.6); if (pCar() !== car) { stuck++; if (stuck > 5) { B.note('could not get into mission car: ' + m.title); break; } } continue; }
      if (m.title === 'Loose Ends' && m.t && !m.t.dead) { B.go(m.t.x, m.t.y, 90, 60); m.t.hurt(999, p); for (const g of m.gs || []) if (!g.dead && Math.random() < .7) g.hurt(999, p); B.step(1); continue; }
      if (m.onWreck) { const c = G.cars.find(c => !c.dead && c !== pCar() && !c.missionCar && !/police|swat/.test(c.type) && dist2(c.x, c.y, p.x, p.y) < 1200 * 1200); if (c) { B.go(c.x, c.y, 80, 20); c.damage(99999, p); } B.step(.6); continue; }
      if (m.target) { const k = Math.round(m.target.x) + ',' + Math.round(m.target.y); if (k === lastTgt) stuck++; else stuck = 0; lastTgt = k; if (stuck > 40) { B.note('mission stuck at target: ' + m.title + ' / ' + m.target.label); break; } B.route(m.target.x, m.target.y, 30, 150); B.step(2.5); } else { B.step(1); stuck++; if (stuck > 120) { B.note('mission without target for 2 min: ' + m.title); break; } } }
    if (G.mission && G.t - t0 >= maxT) { B.note('mission timed out: ' + G.mission.title); try { failMission('bot gave up'); } catch (e) { } } };
  B.report = () => { const o = {}; for (const k in B.timeBy) { const h = B.timeBy[k] / 3600; o[k] = { min: +(B.timeBy[k] / 60).toFixed(1), earn: Math.round(B.earn[k] || 0), spend: Math.round(B.spend[k] || 0), perHr: Math.round(((B.earn[k] || 0) - (B.spend[k] || 0)) / Math.max(h, 1e-6)) }; } return o; };
  return B; })();
(async()=>{ const B=BOT, p=G.player; G.godT=1e9; const out={}; const log=[]; { const _m=msg; msg=function(t){ log.push(String(t).slice(0,70)); return _m.apply(this,arguments) }; }
 const gen=k=>{ for(let i=0;i<400;i++){ G.lastJob=null; const m=genMission(pick(BOSSES)); if(m.title===k) return m; } return null; };
 const res=()=>{ const m=B.missions[B.missions.length-1]; return m?{ok:m.ok, why:m.why, r:m.r, dt:m.dt}:null; };
 // variety: 60 jobs in a row
 { const c={}; let rep=0, last=null; G.lastJob=null; for(let i=0;i<60;i++){ const m=genMission(pick(BOSSES)); c[m.title]=(c[m.title]||0)+1; if(m.title===last) rep++; last=m.title; } out.variety={kinds:Object.keys(c).length, counts:c, backToBack:rep}; }
 // Collections
 { const m=gen('Collections'); B.getCar(); startMission(m); const tl=m.timer; B.runMission(300); out.collect=Object.assign({timeLimit:Math.round(tl)}, res()); }
 // Collections, too slow
 { const m=gen('Collections'); startMission(m); B.step(m.timer+2); out.collectSlow=res(); }
 // Getaway
 { const m=gen('Getaway Driver'); if(pCar()) exitCar(true); B.getCar(); startMission(m); B.route(m.q.x,m.q.y,50,200); B.step(.5); const st1={stage:m.stage, stars:stars()}; B.route(m.b.x,m.b.y,50,240); B.step(1); const blocked=!!G.mission && stars()>0; G.heat=0; G.reports.length=0; B.step(1); if(G.mission){ B.route(m.b.x,m.b.y,50,60); B.step(1); } out.getaway=Object.assign({afterPickup:st1, blockedWhileWanted:blocked}, res(), {still:!!G.mission}); if(G.mission) failMission('test'); G.heat=0; }
 // Send a Message
 { const m=gen('Send a Message'); startMission(m); const c=m.car; B.route(c.x,c.y,150,200); B.step(1); const guards=m.gs.filter(g=>g.state==='fight'&&g.target===p).length; c.damage(99999,p); B.step(1); out.torch=Object.assign({guardsAttacked:guards}, res()); G.heat=0; }
 // Run Him Down: spotted, runs, stopped by damage
 { const m=gen('Run Him Down'); if(!m){ out.chase='no lane spot'; } else { if(!pCar()) B.getCar(); startMission(m); const c=m.car; const cr0=c.ai&&c.ai.cruise; B.route(c.x,c.y,300,200); B.step(2); const ran={run:!!m.run, cruise0:Math.round(cr0), cruise:Math.round(c.ai&&c.ai.cruise||0), timer:Math.round(m.timer||0), moved:Math.round(Math.hypot(c.vx,c.vy))}; c.damage(c.hp*.7,p); B.step(1); out.chase=Object.assign(ran, res()); G.heat=0; }
   const m2=gen('Run Him Down'); if(m2){ startMission(m2); const c=m2.car; B.route(c.x,c.y,300,200); B.step(2); let far=0; for(let i=0;i<170*30 && G.mission;i++){ B.tick(1/30); } out.chaseEscape=res(); } }
 // parked cars: ordinary vs expensive
 { if(pCar()) exitCar(true); B.step(.5); const mk=t=>{ const c=new Car(t,p.x+40,p.y,0); c.ai={mode:'parked'}; c.locked=1; G.cars.push(c); return c; }; const types=Object.keys(CAR_TYPES).filter(t=>!CAR_TYPES[t].boat&&!CAR_TYPES[t].pedal&&!CAR_TYPES[t].air&&CARVAL[t]); const lo=types.find(t=>carTier({type:t})===1), hi=types.find(t=>carTier({type:t})===3);
   const a=mk(lo); tryEnterCar(a); B.step(1.5); const r1={type:lo, tier:1, inCar:pCar()===a, minigame:!!G.bi, dialog:!!G.dlgOpen}; if(pCar()) exitCar(true); B.step(.5); G.bi=null; a.x+=400;
   const b=mk(hi); tryEnterCar(b); B.step(.3); const r2={type:hi, tier:3, inCar:pCar()===b, minigame:!!G.bi, dialog:!!G.dlgOpen}; try{ closeDialog(); }catch(e){} G.bi=null; if(pCar()) exitCar(true); out.parked=[r1,r2]; G.heat=0; }
 // misfires on a worn gun
 { giveWeapon('pistol',9999); p.weapon=WI.pistol; let shots=0, mis=0; for(let i=0;i<3000;i++){ p.fireCD=0; p.reloadT=0; p.clip[p.weapon]=12; const a0=p.ammo[p.weapon]; playerFire0(0); if(p.ammo[p.weapon]<a0) shots++; else mis++; G.t+=.2; } out.gun={shots, misfires:mis, cond:+gcAvg('pistol').toFixed(2)}; }
 // stray police fire
 { G.godT=0; p.hp=100; const cop=new Ped(p.x-200,p.y,{role:'cop'}); cop.weapon=WI.pistol; const v=new Ped(p.x+200,p.y,{gang:'kings'}); G.peds.push(cop,v); cop.target=v; let h0=p.hp; for(let i=0;i<30;i++) fireHitscan(cop,cop.x+12,cop.y,0,WEAPONS[WI.pistol],false); const stray=h0-p.hp; cop.target=p; h0=p.hp; for(let i=0;i<5;i++) fireHitscan(cop,cop.x+12,cop.y,0,WEAPONS[WI.pistol],false); out.police={strayDamage:Math.round(stray), aimedDamage:Math.round(h0-p.hp)}; G.godT=1e9; }
 out.err=B.err; out.notes=B.notes; out.log=log.filter(l=>/Envelope|Go, go|spotted|JOB/.test(l)).slice(0,12); return out; })()
