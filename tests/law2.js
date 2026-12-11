(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; G.tod=13; p.hp=9999; G.heat=0;
// traffic stop
const car=G.cars.find(c=>c.ai&&c.ai.mode==='traffic'&&c.driver&&!c.d.siren&&c.type!=='cop'&&dist(c.x,c.y,p.x,p.y)<1200); o.hasCar=!!car; if(!car) return o; flagDriver(car,'Speeding'); car.called=0; LAW.jobs.length=0;
const log=[]; for(let i=0;i<60;i++){ await w(1000); p.x=car.x+120; p.y=car.y+120; const J=LAW.jobs.find(j=>j.kind==='stop'); log.push(J?J.phase[0]+(J.arrest?'A':''):'-'); if(J&&J.phase==='escort'&&!o.esc){o.esc=1;} if(i>5&&!J) break; } o.stop=log.join(''); o.carDriver=!!car.driver;
// raid
const g=new Ped(p.x+200,p.y,{gang:'kings'}); g.state='idle'; G.peds.push(g); LAW.raidT=0.1; const rl=[]; for(let i=0;i<45;i++){ await w(1000); const J=LAW.jobs.find(j=>j.kind==='raid'||j.kind==='transport'); rl.push(J?J.kind[0]+J.phase[0]:'-'); if(i>8&&!J) break; } o.raid=rl.join(''); o.gDead=g.dead; o.gGone=!G.peds.includes(g);
return o;})()
