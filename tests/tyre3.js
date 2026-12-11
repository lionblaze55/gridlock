(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={log:[]}; p.hp=99999; G.tod=13; G.heat=0;
const _cs=carShot; carShot=function(c,hx,hy,sh,ip,wp){ const f0=c.flat|0; const r=_cs(c,hx,hy,sh,ip,wp); if(c===pCar()&&(c.flat|0)!==f0) o.log.push(Math.round(G.t)+'s by '+(sh?(sh===G.player?'player':(sh.role||sh.gang||'?')+(sh.lawJob?'(lawjob)':'')):'none')+' stars '+stars()); return r; };
const sp=randStreetPoint(0,99999,TILE.ROAD); const v=G.cars.filter(c=>c.ai&&c.ai.mode==='traffic'&&c.driver)[0]; const c=new Car('sedan',sp.x,sp.y,0); G.cars.push(c); enterCar(c); await w(300); c.hp=c.st.hp=99999;
for(let i=0;i<45;i++){ // ram the nearest traffic car every second
  const t=G.cars.filter(k=>k!==c&&!k.dead&&k.ai&&k.ai.mode==='traffic').sort((a,b)=>dist2(a.x,a.y,c.x,c.y)-dist2(b.x,b.y,c.x,c.y))[0]; if(t){ c.x=t.x-Math.cos(t.a)*60; c.y=t.y-Math.sin(t.a)*60; c.a=t.a; c.vx=Math.cos(c.a)*380; c.vy=Math.sin(c.a)*380; c.spd=380; c.fwd=380; } await w(1000); }
o.stars=stars(); o.flat=c.flat|0; o.heat=+G.heat.toFixed(2); o.lawJobs=LAW.jobs.map(j=>j.kind+':'+j.phase); return o;})()
