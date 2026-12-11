(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=99999; G.tod=13; await w(800);
// 1. witness runs to a payphone
const ph=W.phones[0]; p.x=ph.x+260; p.y=ph.y; if(sceneSolid(Math.floor(p.x/T),Math.floor(p.y/T))){const s=facSpotNear(ph.x,ph.y,200,320); p.x=s.x;p.y=s.y;} await w(300);
for(const q of G.peds) if(dist2(q.x,q.y,p.x,p.y)<900*900 && q.role==='cop') q.dead=1;
const wq=new Ped(p.x+60,p.y,{role:'civ'}); G.peds.push(wq); const c=new Car('sedan',p.x-50,p.y,0); c.color='#c0392b'; G.cars.push(c); enterCar(c); await w(200);
const _r=Math.random; Math.random=()=>.1; reportCrime(1,'Grand theft auto','witness',wq); Math.random=_r; const R=G.reports[G.reports.length-1]; o.phone=!!R.phone; o.d0=Math.round(dist(wq.x,wq.y,ph.x,ph.y));
let t=0; while(t<25000 && G.reports.includes(R)){ await w(500); t+=500; } o.callAfter=t; o.d1=Math.round(dist(wq.x,wq.y,ph.x,ph.y)); o.desc=G.desc&&[G.desc.carTxt,G.desc.shirtTxt]; o.stars=stars();
// 2. lose the stars, then get recognised at 0 stars in the hot car
G.heat=0; G.heatT=0; G.heatL=0; callOffCops(); await w(300); const cp=new Ped(c.x+120,c.y,{role:'cop'}); cp.state='walk'; G.peds.push(cp); let rec=0; for(let i=0;i<8&&!rec;i++){ await w(1000); if(stars()>0) rec=1; } o.recognised=rec; o.lines=descLines().map(l=>l[0]);
// 3. ditch car + change shirt
G.heat=0; callOffCops(); cp.dead=1; exitCar(true); await w(200); p.shirt='#16a085'; await w(1500); o.linesAfter=descLines().map(l=>l[0]);
// 4. lay low indoors: stars fall faster
G.heat=2.2; markSeen(); const sh=W.buildings.find(b=>b.type==='safehouse'&&b.door)||W.buildings.find(b=>b.door&&owned(b)); o.safehouse=!!sh;
// 5. memory signature
const d=districtAt(p.x,p.y); MEM()[d]={car:{},shirt:{[p.shirt]:3},t:Date.now()}; o.known=knownHere(); return o;})()
