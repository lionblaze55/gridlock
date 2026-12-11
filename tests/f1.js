(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); G.cash=90000; giveWeapon('pistol',40); giveWeapon('rifle',60); WCOND().pistol={frame:.8,barrel:.55,action:.7,mag:.9}; addToCollection('pistol',{laser:1},{frame:.6,barrel:.4,action:.5,mag:.7},12); addToCollection('pistol',{},{frame:.9,barrel:.9,action:.9,mag:.9},0); addToCollection('shotgun',{},{frame:.5,barrel:.5,action:.5,mag:.5},6); GCORE().push({id:'pistol',k:'barrel',c:.3,g:0},{id:'rifle',k:'mag',c:.8,g:1}); gpAdd('sight',1);gpAdd('sight',1);gpAdd('muz',1); Panel.open('gunws'); await w(300); const o={}; const P=Panel, S=SPARES(), sp=S[0], pc=JSON.stringify(gcond('pistol'));
P.gwSel='s:'+sp.uid; P.render(); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Work on it/.test(b.textContent)).click(); await w(200);
o.title=document.querySelector('#panel .gtback')?document.querySelector('#panel .gtback').parentElement.textContent:null; o.tabsVis=getComputedStyle(document.querySelector('#panel .ptabs')).display; o.mountedWc=JSON.stringify(gcond('pistol'));
// fix barrel now on mounted gun
P.cslot='c:barrel'; P.copt='cur'; P.render(); const fx=[...document.querySelectorAll('#panel .gdet2 .pb')].find(b=>/Fix now/.test(b.textContent)); o.fixBtn=fx&&fx.textContent; fx&&fx.click(); await w(100); o.afterFix=gcond('pistol').barrel;
// save while mounted
doSave(true); o.saveCarried=JSON.stringify(G.save.wc.pistol)===pc; o.spBarrel=S[0].wc.barrel;
document.querySelector('#panel .gtback').click(); await w(100); o.carriedSame=JSON.stringify(gcond('pistol'))===pc; o.spBarrel2=S[0].wc.barrel; o.home=!!document.querySelector('#panel .ldet, #panel .ggrid[data-side=gw]');
// carry the shotgun (not carried type)
const sh=S.find(s=>s.id==='shotgun'); P.gwSel='s:'+sh.uid; P.render(); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Carry it/.test(b.textContent)).click(); await w(100); o.shotCarried=ownsGun('shotgun'); o.nS=SPARES().length;
// store it back
P.gwSel='c:shotgun'; P.render(); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Store it/.test(b.textContent)).click(); await w(100); o.shotStored=[ownsGun('shotgun'), SPARES().length];
// scrap a pistol with confirm
const p2=SPARES().find(s=>s.id==='pistol'&&s.mods.laser); P.gwSel='s:'+p2.uid; P.render(); let sb=()=>[...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Scrap/.test(b.textContent)); sb().click(); await w(50); o.conf=sb().textContent; const cash=G.cash; sb().click(); await w(50); o.scrapped=[SPARES().length, G.cash-cash, GPARTS()['laser:1']];
// work on carried, then scrap a spare core part
P.gpSel='k0'; P.render(); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Scrap/.test(b.textContent)).click(); await w(50); o.core=GCORE().length;
return o;})()
