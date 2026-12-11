(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={runs:[]}; p.hp=9999; G.tod=13;
const sp=randStreetPoint(0,99999,TILE.ROAD); const c=new Car('sedan',sp.x,sp.y,0); c.owned=1; c.persist=1; G.cars.push(c); enterCar(c); await w(300); ensurePC(c,c.type,1); const snap=()=>Object.fromEntries(Object.entries(c.pc).map(([k,v])=>[k,+v.toFixed(3)]));
o.start=snap();
for(let i=0;i<5;i++){ // crash: drive full speed into whatever is ahead
  const hp0=c.hp; c.spd=420; c.vx=Math.cos(c.a)*420; c.vy=Math.sin(c.a)*420; c.fwd=420; let t=0; while(t<3000){ c.throttle=1; await w(100); t+=100; if (c.hp<hp0-1) break; } await w(4500); o.runs.push({hpLoss:+((hp0-c.hp)/c.st.hp).toFixed(3), cond:+(c.hp/c.st.hp).toFixed(3), wheel:+c.pc.wheelset.toFixed(3), avg:+(c.pcAvg||0).toFixed(3), flat:c.flat|0, grip:+(c.st.grip).toFixed(3)}); c.a+=Math.PI*.6; }
o.end=snap(); o.slots=Object.keys(c.pc).map(s=>s+':'+(PEXPO[s]||.7)+':'+pcW(s).toFixed?.(2)); return o;})()
