(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; const A=W.airport; G.tod=14; p.x=A.office.x; p.y=A.office.y+90; await w(800); G.cash=900000;
airGet('cessna',1); await w(200); const c=pCar(); c.x=A.rwX0+100; c.y=A.rwY; c.a=0; c.alt=.3; c.aspd=500; Input.held.down=true; Input.stick={active:true,ox:90,oy:300,dx:1,dy:0}; let t=0; while(c.alt>0&&t<80){await w(100);t++;} Input.held.down=false; o.touch=[t,c.dead,Math.round(c.fwd)];
Input.stick={active:false}; Input.held.rev=true; await w(3500); Input.held.rev=false; o.stopped=Math.round(c.fwd); o.alive=!c.dead;
// a too-fast landing crashes
c.alt=.05; c.aspd=900; await w(800); o.hard=c.dead;
// jet takeoff run length
airGet('jet',1); await w(200); const j=pCar(); j.x=A.rwX0+150; j.y=A.rwY; j.a=0; Input.stick={active:true,ox:90,oy:300,dx:1,dy:0}; Input.held.up=true; const x0=j.x; let tt=0; while(j.alt<=0&&tt<150){await w(100);tt++;} o.jetRoll=[Math.round((j.x-x0)/T),Math.round((A.rwX1-A.rwX0)/T),tt]; Input.held.up=false; Input.stick={active:false};
// shot of airport from the air
j.x=(A.X0+A.X1)/2; j.y=A.rwY+200; j.alt=.35; await w(1500); return o;})()
