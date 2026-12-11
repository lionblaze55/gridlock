(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={}; const P=Panel; G.cash=90000; giveWeapon('pistol',40); WCOND().pistol={frame:.8,barrel:.55,action:.7,mag:.9}; GCORE().length=0; GCORE().push({id:'pistol',k:'barrel',c:.3,g:0}); Panel.open('gunws'); await w(200);
P.gwSel='c:pistol'; P.render(); [...document.querySelectorAll('#panel .ldet .pb')].find(b=>/Work on it/.test(b.textContent)).click(); await w(150);
const btns=()=>[...document.querySelectorAll('#panel .gdet2 .pb')].map(b=>b.textContent+(b.disabled?'(dis)':'')); o.cur=btns();
[...document.querySelectorAll('#panel .gdet2 .pb')].find(b=>/Pull it off/.test(b.textContent)).click(); await w(100); o.afterPull=[JSON.stringify(gcond('pistol').miss), GCORE().length, btns(), document.querySelector('#panel .ptitle').textContent];
G.player.weapon=WI.pistol; const c0=G.player.clip[WI.pistol]; playerFire0(0); o.fired=G.player.clip[WI.pistol]!==c0;
// select the better spare (the one we pulled, .55) and fit
const R=GCORE(); const i=R.findIndex(r=>r.c>.5); P.copt='l'+i; P.render(); o.spareBtns=btns(); [...document.querySelectorAll('#panel .gdet2 .pb')].find(b=>/Fit it/.test(b.textContent)).click(); await w(100); o.afterFit=[JSON.stringify(gcond('pistol').miss||{}), gcond('pistol').barrel, GCORE().length];
// swap with the 30% one
P.copt='l0'; P.render(); [...document.querySelectorAll('#panel .gdet2 .pb')].find(b=>/Swap it in/.test(b.textContent)).click(); await w(100); o.afterSwap=[gcond('pistol').barrel, GCORE().map(r=>r.c)];
// attachments: fit from bench label
gpAdd('laser',1); P.cslot='laser'; P.copt='1'; P.render(); o.attBtn=btns(); return o;})()
