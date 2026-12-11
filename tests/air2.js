(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; const A=W.airport; G.tod=14; p.x=A.office.x; p.y=A.office.y+90; await w(800); G.cash=900000;
airGet('heli',0); await w(200); const h=pCar(); o.heli=h&&h.type; Input.held.up=true; await w(4500); o.alt=+h.alt.toFixed(2); Input.held.up=false;
Input.stick={active:true,ox:90,oy:300,dx:1,dy:-.3}; await w(3000); o.speed=Math.round(Math.hypot(h.vx,h.vy)); Input.stick={active:false}; await w(1500); o.hover=Math.round(Math.hypot(h.vx,h.vy));
// land on open grass
h.x=A.X0+5*T; h.y=A.Y0+10.5*T; Input.held.down=true; await w(4000); Input.held.down=false; o.landed=h.alt===0&&!h.dead; o.rec=JSON.stringify(G.save.air);
// bail out test: climb then exit
Input.held.up=true; await w(4000); Input.held.up=false; o.alt2=+h.alt.toFixed(2); exitCar(); await w(200); o.out=!pCar(); o.chute=G.player.chute>0; await w(9000); o.heliDead=h.dead; o.recAfter=(G.save.air||[]).length;
// plane crash on a building
airGet('cessna',1); await w(200); const c=pCar(); c.alt=.05; c.aspd=500; let bx=0,by=0; outer: for(let r=0;r<200;r++)for(let k=0;k<40;k++){const tx=Math.floor(c.x/T)+Math.round(Math.cos(k)*r),ty=Math.floor(c.y/T)+Math.round(Math.sin(k)*r); if(tileAt(tx,ty)===TILE.BLD){bx=(tx+.5)*T;by=(ty+.5)*T;break outer;}} c.x=bx-60; c.y=by; c.a=0; o.bad=overBad(bx,by); await w(400); o.crashRoof=c.dead;
return o;})()
