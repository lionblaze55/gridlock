(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; const A=W.airport; o.airport=A?[Math.round((A.X1-A.X0)/T),Math.round((A.Y1-A.Y0)/T),districtAt(A.office.x,A.office.y)]:null; if(!A) return o;
G.tod=14; p.x=A.office.x; p.y=A.office.y+90; await w(1800); const dee=G.peds.find(q=>q.avi); o.dee=!!dee; o.parked=G.cars.filter(c=>isAir(c)).map(c=>c.type).join(',');
if(dee){ talkTo(dee); await w(150); o.panel=Panel.mode+':'+[...document.querySelectorAll('#panel .ptabs button')].map(b=>b.textContent).join('|'); }
Panel.close(); G.cash=200000; airGet('cessna',1); await w(300); const c=pCar(); o.inPlane=c&&c.type;
// taxi east along runway: put it on runway start
c.x=A.rwX0+200; c.y=A.rwY; c.a=0; c.vx=c.vy=0; Input.stick={active:true,ox:90,oy:300,dx:1,dy:0}; await w(6000); o.groundSpeed=Math.round(c.fwd); Input.held.up=true; await w(4000); o.alt=+(c.alt||0).toFixed(2); o.airSpd=Math.round(c.spd);
// turn north
Input.stick={active:true,ox:90,oy:300,dx:0,dy:-1}; await w(2500); o.heading=+c.a.toFixed(2); Input.held.up=false; o.camZ=+G.cam.z.toFixed(2); return o;})()
