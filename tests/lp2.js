(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const g=homeGarages()[0]; for(const [id,c] of [['eng_v8',.9],['eng_i4',.4],['tur:1',.8],['tur:1',.3],['brk:2',1],['gearbox',.6],['wheelset',.2],['exh:1',.95],['seats',.75]]) unitGive(id,c);
const c=new Car('sports',0,0,0); c.owned=1; c.legit=1; G.cars.push(c); storeIt(c); enterGarage(g); await w(300); Panel.open('hgarage',{g}); Panel.tab='veh'; Panel.wsel=myCars()[myCars().length-1].id; Panel.render(); await w(300);
const o={tiles:[...document.querySelectorAll('#panel .ggrid[data-side=loose] .gtile')].map(t=>t.querySelector('.gn').textContent+'|'+t.querySelector('.gfit').textContent+'|'+(t.querySelector('.gk')||{}).style?.width)};
document.querySelectorAll('#panel .ggrid[data-side=loose] .gtile')[5].click(); await w(300); o.card=document.querySelector('#panel .ldet')?.innerText.replace(/\n/g,' / ').slice(0,400);
o.btns=[...document.querySelectorAll('#panel .ldet .lbtns .pb')].map(b=>b.innerText.replace(/\n/g,' '));
// press fit
const fb=[...document.querySelectorAll('#panel .ldet .lbtns .pb')].find(b=>/Fit|Swap/.test(b.innerText)); if(fb){fb.click(); await w(300); o.afterFit=document.querySelectorAll('#panel .ggrid[data-side=loose] .gtile').length;}
return o;})()
