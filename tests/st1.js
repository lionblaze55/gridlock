(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=99999; await w(500);
// visibility day vs night
G.tod=13; o.visDay=+playerVis().toFixed(2); p.sneak=true; o.visDaySneak=+playerVis().toFixed(2); G.tod=23; const sp=randStreetPoint(0,99999,TILE.WALK); p.x=sp.x; p.y=sp.y; await w(200); o.visNightSneak=+playerVis().toFixed(2); p.sneak=false; o.visNight=+playerVis().toFixed(2);
// witness range at night sneaking vs day
G.tod=13; const q=new Ped(p.x+250,p.y,{role:'civ'}); q.a=Math.PI; G.peds.push(q); o.dayWitness=!!seesPlayer(q); G.tod=23; p.sneak=true; o.nightSneakWitness=!!seesPlayer(q); q.a=0; o.behind=!!seesPlayer(q); q.dead=1;
// takedown
G.tod=13; const g=new Ped(p.x+30,p.y,{role:'civ'}); g.a=0; g.state='idle'; G.peds.push(g); for(const x of G.peds) if(x!==g&&x!==p&&dist(x.x,x.y,p.x,p.y)<500) x.dead=1; o.tdTarget=takedownTarget()===g; const h0=G.heat; takedownNow(); o.ko=!!g.ko; o.heat=+(G.heat-h0).toFixed(2);
// speed while sneaking
p.sneak=true; const x0=p.x; Input.stick={active:true,dx:1,dy:0,ox:100,oy:100}; Input.kbd=false; await w(1000); o.sneakDx=Math.round(p.x-x0); p.sneak=false; const x1=p.x; await w(1000); o.walkDx=Math.round(p.x-x1); Input.stick={active:false,dx:0,dy:0};
// base infiltration
G.tod=23; p.sneak=true; G.heat=0; p.x=(W.base.x0+W.base.x1)/2; p.y=W.base.y1-200; await w(1500); o.baseStars=stars(); const sol=G.peds.filter(q=>q.army&&!q.dead).map(q=>Math.round(dist(q.x,q.y,p.x,p.y))+':'+(q.sus||0).toFixed(2)).slice(0,5); o.soldiers=sol; return o;})()
