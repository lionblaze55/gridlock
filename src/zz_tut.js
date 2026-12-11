// ================= v2.07 FIRST-TIME TIPS =================
// New saves ask once: take the tips or skip them. Tips then pop up one at a time when they're relevant,
// each shown once. When they've all been seen (or skipped) they stay off until Settings turns them back on.
// G.settings.tut: undefined = never asked, 1 = tips running, 0 = off.   G.settings.tutSeen = { id: 1, ... }
const TUT = { cur: null, el: null, gap: 2, shownAt: 0, doneT: 0, intro: false, x0: 0, y0: 0 };
const tutSave = () => store.set('gl_settings', G.settings);
const tutSeen = () => G.settings.tutSeen || (G.settings.tutSeen = {});
const tutKey = (k, t) => Input.kbd ? t + ' [' + k + ']' : t;
const tutCtl = id => { const L = Input._L; return L && L.btns.find(b => b.id === id && b.show); };
const tutRect = r => r ? [r[0] + r[2] / 2, r[1] + r[3] / 2, Math.max(r[2], r[3]) / 2 + 6] : null;
const tutBtn = id => { const b = tutCtl(id); return b ? [b.x, b.y, b.r + 8] : null; };
const tutPill = k => { const r = HUD.pillAt && HUD.pillAt[k]; return r && G.t - r[4] < .5 ? tutRect(r) : null; };
const TIPS = [
  { id: 'move', when: () => !pCar(), text: () => Input.kbd ? 'Walk with WASD or the arrow keys. Hold Shift to run.' : 'Drag anywhere on the left side of the screen to walk. Push the stick all the way out to run.',
    at: () => { const L = Input._L; return L && !Input.kbd ? [L.stick.x, L.stick.y, L.stick.r + 10] : null; }, done: () => Math.hypot(G.player.x - TUT.x0, G.player.y - TUT.y0) > 220 },
  { id: 'car', after: 'move', when: () => !pCar() && G.cars.some(c => c.isRide && !c.dead), text: () => 'Your first car is parked close by. Look for the 🔑 YOURS tag, walk up to it and tap GET IN.',
    at: () => { const c = G.cars.find(c => c.isRide && !c.dead); if (!c || !inView(c.x, c.y, -20)) return null; const z = G.cam.z; return [VW / 2 + (c.x - G.cam.x) * z, VH / 2 + (c.y - G.cam.y) * z, 34 * z + 10]; }, done: () => !!pCar() },
  { id: 'drive', when: () => !!pCar() && !isAir(pCar()), text: () => Input.kbd ? 'W and S drive and brake, A and D steer, Space is the handbrake. Press F to get out.' : G.settings.drive === 'classic' ? 'Steer with the stick and hold GAS to go. BRAKE also reverses. EXIT gets you out.' : 'Push the stick the way you want to go and the car turns and speeds up. Pull back to brake or reverse. EXIT gets you out.',
    at: () => Input.kbd ? null : tutBtn('car'), wait: 6 },
  { id: 'map', after: 'move', when: () => G.t > 40 && !!G.settings.minimap && !!Input.miniBtn, text: () => tutKey('M', 'That\'s your minimap. Tap it to open the full city map, where you can tap any spot to set a GPS route.'), at: () => tutRect(Input.miniBtn), done: () => !!G.fullMap },
  { id: 'jobs', after: 'map', when: () => !G.mission, text: () => 'Need money? Ringing payphones give out jobs. They\'re the blue ☎ icons on the map. Walk up to one and tap USE.', wait: 7 },
  { id: 'phone', after: 'jobs', when: () => !!Input.phoneBtn, text: () => 'This is your phone. It has the marketplace, your contacts, property listings and more. A red dot means something new is waiting.', at: () => tutRect(Input.phoneBtn), wait: 7 },
  { id: 'use', when: () => !pCar() && !!tutCtl('act'), text: () => tutKey('E', 'USE shows up when you\'re close to something: a person to talk to, a door, a shop counter, a payphone.'), at: () => tutBtn('act'), wait: 5 },
  { id: 'fire', after: 'move', when: () => !pCar() && G.t > 25, text: () => Input.kbd ? 'Click or press J to punch or shoot. Q switches weapons.' : 'The big red button punches, or shoots once you have a gun. Drag it to aim. SWAP switches weapons.', at: () => tutBtn('fire'), wait: 5 },
  { id: 'wanted', any: 1, when: () => stars() > 0, text: () => 'The cops are after you. Get out of their sight and the stars fade on their own. If they corner you, surrendering costs less than getting killed.', wait: 7 },
  { id: 'hurt', any: 1, when: () => !G.player.dead && G.player.hp < 45, text: () => 'You\'re hurt. Eat or drink something from your bag, grab food at a diner or store, or pay for treatment at a hospital (✚ on the map).', at: () => tutRect(Input.bagBtn), wait: 7 },
  { id: 'hack', after: 'jobs', when: () => !pCar() && !!tutPill('hack'), text: () => tutKey('U', 'HACK lights up things you can mess with: cars, streetlights, cash machines, people\'s phones. Tap HACK, then tap something that glows.'), at: () => tutPill('hack'), done: () => !!G.hkOn, wait: 8 },
  { id: 'end', after: 'phone', when: () => G.t > 150, text: () => 'That\'s the basics. The game saves on its own as you play. If you ever want these tips again, turn them back on in Settings.', wait: 6 },
];
function tutActive() { return G.settings.tut === 1 && G.mode === 'play' && G.inGame; }
function tutBlocked() { return G.menuOpen || G.dlgOpen || G.invOpen || G.paused || G.chatOpen || (G.fullMap && !(TUT.cur && TUT.cur.id === 'map')) || G.player.dead || G.fade > 0; }
function tutEl() {
  if (TUT.el) return TUT.el; const st = document.createElement('style');
  st.textContent = `#tutbox{position:fixed;left:50%;top:max(54px,15vh);transform:translateX(-50%);width:min(88vw,380px);z-index:9;display:none;background:rgba(10,14,20,.95);border:2px solid #f2c230;border-radius:10px;padding:10px 12px 9px;box-shadow:0 6px 0 rgba(0,0,0,.5);font:500 14px/1.38 Rubik,sans-serif;color:#eef1f5;pointer-events:auto}
#tutbox.show{display:block;animation:tutin .22s ease-out}@keyframes tutin{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}
#tutbox .tt{font:700 11px Rubik,sans-serif;letter-spacing:.08em;color:#f2c230;margin-bottom:3px}#tutbox .tx{margin-bottom:8px}#tutbox .tb{display:flex;gap:8px;justify-content:flex-end}
#tutbox button{font:700 13px Rubik,sans-serif;border-radius:7px;padding:7px 13px;border:0;cursor:pointer}#tutbox .ok{background:#f2c230;color:#111}#tutbox .sk{background:transparent;color:#aab3bf;border:1px solid #47505c}`;
  document.head.appendChild(st); const el = document.createElement('div'); el.id = 'tutbox'; el.innerHTML = '<div class="tt"></div><div class="tx"></div><div class="tb"><button class="sk"></button><button class="ok"></button></div>';
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  document.body.appendChild(el); return (TUT.el = el);
}
function tutShow(title, text, ok, skip, onOk, onSkip) {
  const el = tutEl(); el.querySelector('.tt').textContent = title; el.querySelector('.tx').textContent = text;
  const bo = el.querySelector('.ok'), bs = el.querySelector('.sk'); bo.textContent = ok; bs.textContent = skip;
  bo.onclick = e => { e.stopPropagation(); Snd.play('ui'); onOk(); }; bs.onclick = e => { e.stopPropagation(); Snd.play('ui'); onSkip(); };
  el.classList.add('show');
}
function tutHide() { if (TUT.el) TUT.el.classList.remove('show'); }
function tutFinish(cur) { if (cur) tutSeen()[cur.id] = 1; TUT.cur = null; TUT.gap = 3; tutHide(); if (TIPS.every(t => tutSeen()[t.id])) G.settings.tut = 0; tutSave(); }
function tutOff() { G.settings.tut = 0; TUT.cur = null; TUT.intro = false; tutHide(); tutSave(); }
function tutIntro() {
  TUT.intro = true; TUT.cur = null;
  tutShow('NEW IN SAN VARRO?', 'Short tips will pop up as you play to show you the basics. Skip them if you already know your way around. You can switch them back on in Settings.', 'Show me', 'Skip tutorial',
    () => { TUT.intro = false; G.settings.tut = 1; G.settings.tutSeen = {}; TUT.gap = 1.5; tutHide(); tutSave(); }, () => { TUT.intro = false; tutOff(); });
}
function tutTick(dt) {
  if (TUT.intro) return; if (!tutActive()) { if (TUT.cur) { TUT.cur = null; tutHide(); } return; }
  const cur = TUT.cur;
  if (cur) { if (tutBlocked() && cur.id !== 'map') { tutHide(); return; } TUT.el && !TUT.el.classList.contains('show') && TUT.el.classList.add('show');
    const age = G.t - TUT.shownAt; if (cur.done && age > 1.2 && cur.done()) { TUT.doneT += dt; if (TUT.doneT > .8) tutFinish(cur); } else if (!cur.done && cur.wait && age > cur.wait + 14) tutFinish(cur); return; }
  if ((TUT.gap -= dt) > 0 || tutBlocked()) return;
  const seen = tutSeen(); const tip = TIPS.find(t => !seen[t.id] && (!t.after || seen[t.after]) && t.when());
  if (!tip) return; TUT.cur = tip; TUT.shownAt = G.t; TUT.doneT = 0; TUT.x0 = G.player.x; TUT.y0 = G.player.y;
  const left = TIPS.filter(t => !seen[t.id]).length;
  tutShow('TIP' + (left > 1 ? '' : ' · LAST ONE'), tip.text(), 'Got it', 'Skip all tips', () => tutFinish(tip), () => tutOff());
}
// the target a tip talks about gets a pulsing ring
function tutDrawRing() {
  const cur = TUT.cur; if (!cur || !cur.at || !tutActive() || tutBlocked()) return; let a; try { a = cur.at(); } catch (e) { a = null; } if (!a) return;
  const g = ctx, k = (G.t * 1.6) % 1; g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.strokeStyle = 'rgba(242,194,48,.95)'; g.lineWidth = 3; g.beginPath(); g.arc(a[0], a[1], a[2], 0, TAU); g.stroke();
  g.strokeStyle = `rgba(242,194,48,${(1 - k) * .8})`; g.lineWidth = 2; g.beginPath(); g.arc(a[0], a[1], a[2] + 4 + k * 14, 0, TAU); g.stroke(); g.restore();
}
{ const _rc = renderControls; renderControls = function () { _rc(); tutDrawRing(); }; }
{ const _hp = hudDrawPill; hudDrawPill = function (q, x, y, h) { _hp(q, x, y, h); if (q.k) (HUD.pillAt || (HUD.pillAt = {}))[q.k] = [x, y, q.w, h, G.t]; }; }
{ const _u = update; update = function (dt) { _u(dt); try { tutTick(dt); } catch (e) { } }; }
// brand-new saves ask once, unless the player has already turned tips off
{ const _sg = startGame; startGame = function (mp) { const fresh = !(loadSlot(G.slot) || {}).t; if (fresh && G.settings.tut !== 0) store.set('gl_seenhelp', 1); const r = _sg.apply(this, arguments); TUT.cur = null; tutHide();
    if (fresh && G.settings.tut !== 0) setTimeout(() => { if (G.inGame && G.mode === 'play') tutIntro(); }, 1600); return r; }; }
// Settings: turn tips back on (starts them over) or off
{ const _sm = settingsMenu; settingsMenu = function (back) { _sm(back); const S = G.settings, on = S.tut === 1;
    const row = seg('Tutorial tips', [[1, 'On'], [0, 'Off']], on ? 1 : 0, v => { if (v) { S.tut = 1; S.tutSeen = {}; TUT.gap = 2; } else tutOff(); tutSave(); settingsMenu(back); });
    const note = h('div', { class: 'small', text: on ? 'Tips pop up as you play, each one once.' : 'Turn on to see the beginner tips again from the start.' });
    const first = menuBox.querySelector('.lbl'); if (first) { menuBox.insertBefore(row[0], first); menuBox.insertBefore(row[1], first); menuBox.insertBefore(note, first); } else menuBox.append(...row, note); }; }
