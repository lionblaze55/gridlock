(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const g=homeGarages()[0]; for(const [id,c] of [['eng_v8',.9],['eng_i4',.4],['tur:1',.8],['tur:1',.3],['brk:2',1],['gearbox',.6],['wheelset',.2],['exh:1',.95],['seats',.75]]) unitGive(id,c);
const c=new Car('sports',0,0,0); c.owned=1; c.legit=1; G.cars.push(c); storeIt(c); enterGarage(g); await w(300); Panel.open('hgarage',{g}); Panel.tab='veh'; Panel.wsel=myCars()[myCars().length-1].id; Panel.render(); await w(300);
document.querySelectorAll('#panel .ggrid[data-side=loose] .gtile')[0].click(); await w(300); const o={btns:[...document.querySelectorAll('#panel .ldet .lbtns .pb')].map(b=>b.innerText.replace(/\n/g,' '))}; o.fittedIcons=document.querySelectorAll('#panel .pe.pei').length;
// picker modal
return o;})()
