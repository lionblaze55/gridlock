(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={}; const P=Panel; G.cash=90000; giveWeapon('pistol',40); WCOND().pistol={frame:.8,barrel:.55,action:.7,mag:.9}; addToCollection('pistol',{},{frame:.5,barrel:.5,action:.5,mag:.5},0); const sp=SPARES()[SPARES().length-1]; Panel.open('gunws'); await w(200);
const cardBtns=()=>[...document.querySelectorAll('#panel .ldet .pb')].map(b=>b.textContent+(b.disabled?'(dis)':''));
P.gwSel='c:pistol'; P.render(); o.carried=cardBtns().filter(t=>/Slow/.test(t)); startClean('pistol'); o.carriedClean=!!G.save.wclean;
P.gwSel='s:'+sp.uid; P.render(); o.spare=cardBtns().filter(t=>/Slow/.test(t)); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Slow fix/.test(b.textContent)).click(); await w(100); o.wclean=JSON.stringify(G.save.wclean)===JSON.stringify({uid:sp.uid,last:G.save.wclean.last}); const b0=sp.wc.barrel; await w(6000); o.progress=[b0, +sp.wc.barrel.toFixed(4)]; o.badge=[...document.querySelectorAll('#panel .gfx')].map(e=>e.textContent).join(',');
// open on bench while cleaning: button shows cleaning
P.render(); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Work on it/.test(b.textContent)).click(); await w(150); P.cslot='c:barrel'; P.copt='cur'; P.render(); o.bench=[...document.querySelectorAll('#panel .gdet2 .pb')].map(b=>b.textContent+(b.disabled?'(dis)':''));
document.querySelector('#panel .gtback').click(); await w(100);
// carry it → cleaning stops
P.gwSel='s:'+sp.uid; P.render(); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Carry it/.test(b.textContent)).click(); await w(100); o.afterCarry=G.save.wclean;
// backpack
Panel.open('inv'); Panel.gsel={side:'bag',key:'gun:pistol'}; Panel.render(); o.inv=[...document.querySelectorAll('#panel .pb')].map(b=>b.textContent).filter(t=>/Slow|Clean/.test(t));
return o;})()
