(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=99999; G.tod=13; await w(1500); const F=FAC(); o.gangs=Object.keys(F); o.wars=G.save.facWars; o.hide=Object.keys(HIDE).filter(k=>k!=='_done').map(g=>g+':'+HIDE[g].name);
// go to the kings hideout
const g=o.gangs[0], H=HIDE[g]; p.x=H.door.x; p.y=H.door.y+120; await w(2500); o.guards=(H.guards||[]).map(q=>WEAPONS[q.weapon].id); o.seen=!!facSeen()[g];
// force a convoy near
F[g].convCD=0; await w(1200); o.conv=FACX.conv.map(c=>c.g+':'+c.tr.type+'/'+(c.es&&c.es.type)); const C=FACX.conv[0];
if (C) { const d0=Math.round(dist(C.tr.x,C.tr.y,C.to.x,C.to.y)); await w(8000); o.convMoved=[d0, Math.round(dist(C.tr.x,C.tr.y,C.to.x,C.to.y))]; const sup0=F[g].sup; C.tr.damage(99999, p); await w(1200); o.hit=[+sup0.toFixed(1), +F[g].sup.toFixed(1), +F[g].hunt.toFixed(2), G.drops.length]; }
// low supply arms
F[g].sup=5; const qs=[]; for(let i=0;i<40;i++){ const q=new Ped(p.x+500,p.y,{gang:g}); q.weapon=WI.pistol; facArm(q); qs.push(WEAPONS[q.weapon].id);} o.lowArms=qs.filter(x=>x==='pistol').length+'/40 still pistols';
// extortion
G.facExtCD=0; const sh=W.buildings.find(b=>b.door&&FAC_SHOPS.has(b.type)&&facGangAt(b.door.x,b.door.y)===g); if(sh){ p.x=sh.door.x+200; p.y=sh.door.y+120; await w(1200); o.ext=FACX.ext.map(e=>e.b.name+':'+e.ph); await w(14000); o.ext2=FACX.ext.map(e=>e.ph); }
// hit squad
F[g].hunt=3; F[g].hitCD=0; await w(1500); o.squad=FACX.squads.map(s=>s.c.type); await w(15000); o.squadAfter=[FACX.squads.length, G.peds.filter(q=>q.gang===g&&q.state==='fight'&&q.target===p).length];
// fight
const R=facRivals(g); if (R.length){ G.facFightCD=0; p.x=H.door.x+300; p.y=H.door.y+200; F[g].hunt=0; FACX.squads.length=0; await w(1500); o.fight=FACX.fights.map(f=>f.a+' vs '+f.b+' '+f.home.length+'/'+f.att.length); await w(12000); o.fightAfter=FACX.fights.map(f=>f.home.filter(q=>!q.dead).length+'/'+f.att.filter(q=>!q.dead).length); }
return o;})()
