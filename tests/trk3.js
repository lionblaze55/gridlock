(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={}, p=G.player; await w(60000); o.state=G.bet.state; o.t=Math.round(G.bet.t); o.cps=G.bet.cars.map(c=>c.ai.cp); o.win=G.bet.win; o.paid=G.bet.paid;
// street challenge
const sp=randStreetPoint(0,99999,TILE.ROAD); p.x=sp.x; p.y=sp.y; await w(300); const mine=new Car('sports',p.x,p.y,0); mine.owned=1; mine.legit=1; G.cars.push(mine); enterCar(mine);
const opp=new Car('muscle',p.x+60,p.y+40,0); applyMods(opp,{eng:2,p:'#ff1744'}); opp.driver={role:'civ',name:'Dex'}; makeTrafficAI(opp,0,1); opp.streetR=1; G.cars.push(opp);
G.hornT=G.t; streetTick(); await w(200); o.dlg=document.querySelector('#dlg .opts').innerText.replace(/\n/g,' | '); [...document.querySelectorAll('#dlg .opts button')][0].click(); await w(300); o.street=G.race?G.race.R.n+' cps '+G.race.cps.length:null;
await w(4000); o.oppMoving=Math.round(opp.spd); failMission('test'); await w(300); o.oppAfter=opp.ai.mode;
// gang event
Panel.open('meet',{tab:'gang'}); await w(100); o.gangRows=[...document.querySelectorAll('#panel .prow b')].map(b=>b.textContent).join('|'); Panel.close(); gangGo(GANG_EVENTS[0],500); await w(200); o.gang=G.mission&&G.mission.hud(); const st=G.mission&&G.nav; o.nav=!!st;
return o;})()
