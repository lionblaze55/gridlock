(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={errs:0}; p.hp=99999; G.tod=13; const t0=performance.now();
const spots=['kings','vipers','syndicate','saints','reapers'].map(g=>W.blocks.find(b=>DISTRICTS[b.d].gang===g)).filter(Boolean);
for (let k=0;k<spots.length;k++){ const b=spots[k]; p.x=(b.bx+6)*T; p.y=(b.by+6)*T; if(sceneSolid(Math.floor(p.x/T),Math.floor(p.y/T))){const s=facSpotNear(p.x,p.y,10,300); if(s){p.x=s.x;p.y=s.y;}}
  const g=DISTRICTS[b.d].gang; FAC()[g].convCD=0; G.facExtCD=0; G.facFightCD=0; if(k===2){ FAC()[g].hunt=3; FAC()[g].hitCD=0; }
  for(let i=0;i<20;i++){ await w(500); if(i===5) crime(1,'gunfire'); if(i===10) crime(1.2,'Assault'); } }
o.secs=Math.round((performance.now()-t0)/1000); o.peds=G.peds.length; o.cars=G.cars.length; o.conv=FACX.conv.length; o.fights=FACX.fights.length; o.sup=Object.fromEntries(Object.entries(FAC()).map(([g,f])=>[g,Math.round(f.sup)])); o.desc=!!G.desc; return o;})()
