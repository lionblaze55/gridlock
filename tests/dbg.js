(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={}; const p=G.player;
const sp=randStreetPoint(0,99999,TILE.ROAD); p.x=sp.x; p.y=sp.y;
const c=new Car('sports',p.x+40,p.y,0); c.owned=1; c.legit=1; G.cars.push(c); enterCar(c); o.in=pCar()===c; o.pc=JSON.stringify(c.pc);
Input.stick={active:true,ox:90,oy:300,dx:0,dy:-1}; await w(1500); o.thr=c.throttle; o.spd=Math.round(c.spd); o.hp=c.hp; o.mission=!!G.mission; o.dlg=G.dlgOpen; o.mode=G.mode; o.inv=G.invOpen; o.vx=c.vx; return o;})()
