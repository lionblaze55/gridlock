(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=99999; G.tod=13;
// find a long straight open road: use a road tile with lots of road around
let sp=null; for(let k=0;k<400&&!sp;k++){ const s=randStreetPoint(0,99999,TILE.ROAD); let ok=true; for(let dx=-6;dx<=6;dx++) for(let dy=-3;dy<=3;dy++) if(sceneSolid(Math.floor(s.x/T)+dx,Math.floor(s.y/T)+dy)) ok=false; if(ok) sp=s; }
const test = async (ht) => { for(const c of G.cars.filter(c=>dist2(c.x,c.y,sp.x,sp.y)<800*800)) c.dead=1; G.cars=G.cars.filter(c=>!c.dead);
  const L=new Car('compact',sp.x,sp.y,Math.PI/2); L.ai=null; const Hh=new Car(ht,sp.x-140,sp.y,0); Hh.ai=null; G.cars.push(L,Hh); p.x=sp.x; p.y=sp.y-300;
  Hh.vx=320; Hh.vy=0; Hh.spd=320; Hh.fwd=320; const l0=[L.x,L.y], hp0=[L.hp,Hh.hp]; let t=0; while(t<1600){ Hh.throttle=1; await w(100); t+=100; }
  return {type:ht, lightMoved:Math.round(Math.hypot(L.x-l0[0],L.y-l0[1])), lightSpin:+(L.a-Math.PI/2).toFixed(2), lightDmg:+((hp0[0]-L.hp)/L.st.hp*100).toFixed(1)+'%', heavyDmg:+((hp0[1]-Hh.hp)/Hh.st.hp*100).toFixed(1)+'%', heavySpd:Math.round(Math.hypot(Hh.vx,Hh.vy))}; };
o.compact=await test('compact'); o.truck=await test('truck'); o.dump=await test('dump'); o.tank=await test('tank'); return o;})()
