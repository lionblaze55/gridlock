async()=>{ const p=G.player; const out={}; const log=[]; const _m=msg; msg=function(t){ log.push(String(t).slice(0,70)); return _m.apply(this,arguments) }; const errs=[]; const run=n=>{ for(let i=0;i<n;i++){ try{ update(1/30); }catch(e){ if(errs.length<3) errs.push(String(e.message)); } } };
 // V2 fresh player sees HACK
 p.x=8300; p.y=4224; run(5); renderHUD(); out.V2_pills=HUD.pills.map(q=>q.label+(q.pips?' '+q.pips.n+'/'+q.pips.max:'')); G.godT=1e9;
 // V1 NPC run over by an NPC car
 let fought=0; for(let k=0;k<40;k++){ const q=new Ped(p.x+200+k,p.y+200,{role:k%2?'civ':undefined, gang:k%2?undefined:'reapers'}); q.mood=1; G.peds.push(q); q.hurt(5,{role:'civ',name:'Driver'},'car'); if(q.state==='fight') fought++; } run(120); out.V1={fought, errs:errs.slice()};
 // V3 hack without save spam
 const t=new Ped(p.x+60,p.y,{}); t.still=1; t.prof={job:'x',inc:'x',line:'x',bal:100}; G.peds.push(t); toggleHack(); run(10); const b0=G.bank; hkQuick((G.hkList||[]).find(x=>x.o===t)); out.V3={bank:G.bank-b0, saved:log.filter(l=>/Game saved/.test(l)).length, chg:G.hkChg, max:hkMax()}; toggleHack();
 // V4 stolen vs owned wrecks
 const g0=myCars().length; const c=new Car('sedan',p.x+40,p.y,0); c.ai={mode:'parked'}; c.locked=0; c.wired=1; G.cars.push(c); enterCar(c); run(120); exitCar(true); run(10); p.x+=500; c.damage(99999,null); run(150); const stolen=myCars().length-g0;
 const d=new Car('coupe',p.x+40,p.y,0); d.ai={mode:'parked'}; d.owned=1; d.legit=1; d.persist=1; G.cars.push(d); enterCar(d); run(120); exitCar(true); run(10); p.x+=500; d.damage(99999,null); run(150); out.V4={stolenTowed:stolen, ownedTowed:myCars().length-g0-stolen};
 // V6 what bust and death take
 const gear=()=>({w:p.weapon, ammo:p.ammo.filter(a=>a>0).length, cash:G.cash}); G.godT=0; giveWeapon('pistol',50); giveWeapon('uzi',80); G.cash=10000; const a=gear(); G.heat=2.2; busted(); run(200); const b=gear(); p.hp=1; G.godT=0; G.safeT=0; hurtPlayer(999,null,'gun'); run(300); const e=gear(); out.V6={before:a, afterBust:b, afterDeath:e, dead:p.dead};
 out.errs=errs; out.log=log.slice(-8); return out }
