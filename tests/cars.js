(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player; const sp=randStreetPoint(0,99999,TILE.ROAD); p.x=sp.x;p.y=sp.y; await w(300);
const T2=['hatch','wagon','scarab','lowrider','rally','hearse','gt','farmtruck']; const out={}; T2.forEach((t,i)=>{ const c=new Car(t,p.x-210+i*60,p.y+70,-Math.PI/2); c.ai={mode:'parked'}; G.cars.push(c); out[t]=[CAR_TYPES[t].name, Math.round(carValue({type:t})*2.3/50)*50, mktValue(t,{},1,1), JSON.stringify(buildReq(t))]; });
// drive one
const c=new Car('rally',p.x,p.y-80,0); G.cars.push(c); enterCar(c); Input.stick={active:true,ox:90,oy:300,dx:1,dy:0}; await w(2000); out.rallySpeed=Math.round(c.spd); Input.stick={active:false}; exitCar(true); p.x=sp.x; p.y=sp.y;
Panel.open('phone',{tab:'cars'}); await w(100); out.dealer=[...document.querySelectorAll('#panel .pcol')][1].innerText.slice(0,300).replace(/\n/g,' | '); Panel.close();
return out;})()
