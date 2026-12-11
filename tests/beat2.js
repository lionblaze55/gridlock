(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player; const sp=randStreetPoint(0,99999,TILE.ROAD); p.x=sp.x;p.y=sp.y; await w(300);
const types=['sedan','compact','pickup','muscle','van','sports']; const out=[]; types.forEach((t,i)=>{ const c=new Car(t,p.x-150+i*60,p.y+70,-Math.PI/2); c.color=pick(['#c0392b','#2980b9','#27ae60','#f1c40f','#ecf0f1','#8e44ad']); makeBeater(c,.45); c.ai={mode:'parked'}; G.cars.push(c); out.push(t+':'+(c.beater.prim||'-')); });
return out;})()
