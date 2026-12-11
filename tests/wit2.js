(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=99999; G.tod=13; await w(800);
const ph=W.phones[0]; const s=facSpotNear(ph.x,ph.y,220,320); p.x=s.x; p.y=s.y; await w(300); for(const q of G.peds) if(q.role==='cop') q.dead=1;
const wq=new Ped(p.x+60,p.y,{role:'civ'}); G.peds.push(wq); const c=new Car('sedan',p.x-50,p.y,0); c.color='#c0392b'; G.cars.push(c); enterCar(c); await w(1500); o.inCar=pCar()===c;
G.reports.length=0; o.pre=[G.reports.length, wq instanceof Ped, !!G.scene, !!wq.inside, W.phones.length];
const _r=Math.random; Math.random=()=>.1; reportCrime(1,'Grand theft auto','witness',wq); Math.random=_r; const R=G.reports[G.reports.length-1]; o.post=[G.reports.length, R&&R.who===wq, !!(R&&R.look), !!(R&&R.phone)];
let t=0; const tr=[]; while(t<30000 && G.reports.includes(R)){ await w(1000); t+=1000; tr.push(Math.round(dist(wq.x,wq.y,(R.phone||ph).x,(R.phone||ph).y))+wq.state[0]); } o.track=tr.join(' '); o.callAfter=t; o.desc=G.desc&&[G.desc.carTxt,G.desc.shirtTxt]; o.stars=stars();
G.heat=0; G.heatT=0; G.heatL=0; callOffCops(); await w(300); const cp=new Ped(c.x+150,c.y,{role:'cop'}); cp.state='idle'; cp.still=1; G.peds.push(cp); let rec=0; for(let i=0;i<10&&!rec;i++){ await w(1000); if(stars()>0) rec=1; } o.recognised=rec; o.lines=descLines().map(l=>l[0]); return o;})()
