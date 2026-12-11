(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=99999; G.tod=13;
const sp=randStreetPoint(0,99999,TILE.ROAD); const c=new Car('sedan',sp.x,sp.y,0); G.cars.push(c); enterCar(c); await w(300); c.hp=99999; c.st.hp=99999;
const crime0=typeof crime==='function'; G.heat=3.2; let pops=[]; const f0=Ped.prototype; let t=0; const shots0=G.shotsAtCar||0;
let lastFlat=0; for(t=0;t<40;t++){ G.heat=Math.max(G.heat,3.2); c.throttle=.6; await w(1000); if((c.flat|0)!==lastFlat){ pops.push(t+'s:'+c.flat); lastFlat=c.flat|0; } }
o.stars=stars(); o.pops=pops; o.flatsNow=c.flat|0; o.cops=G.peds.filter(q=>q.role==='cop'&&!q.dead).length; return o;})()
