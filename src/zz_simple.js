// ================= STREAMLINED RULES =================
// Three systems run in a cut-down form. Nothing is removed from saves, and the full code is still here:
// set a flag to 0 to get that system's full version back.
//  police — stars, witnesses phoning it in (☎), surrender, bribes, sneak + takedown. Off: outfit/car descriptions,
//           payphone runs, neighbourhood memory, security cameras, light-based visibility, two kinds of heat.
//  hack   — turn on HACK, tap a highlighted target, it happens. Charges (3–8, by phone) that refill. Off: profile cards,
//           the skill tree, relay towers and their puzzle, upload time, battery from phone parts, focus.
//  quiet  — the city still polices itself and gangs still feud, but none of it puts messages on your screen,
//           and it happens far less often (traffic stops especially).
//  guns   — guns never misfire, however worn.
const SIMPLE = { police: 1, hack: 1, quiet: 1, guns: 1 };
// hack charges
const HK_REFILL = 6;
function hkMax() { let n = 3; try { const d = G.save && activePhone(); if (d) n = devStats(d).charges; } catch (e) { } return clamp(n | 0, 3, 8); }
function hkCharges() { const m = hkMax(); if (G.hkChg === undefined) G.hkChg = m; if (G.hkChg > m) G.hkChg = m; return G.hkChg; }
{ const _u = update; update = function (dt) { _u(dt); if (!SIMPLE.hack || G.mode !== 'play') return; if (hkCharges() < hkMax()) { G.hkChgT = (G.hkChgT || 0) + dt; if (G.hkChgT >= HK_REFILL * (1 - SKM.hack * .45)) { G.hkChgT = 0; G.hkChg++; } } else G.hkChgT = 0; }; }
// the one thing a tap does to each kind of target: [action id, icon]
function hkOne(t) { const o = t.o;
  switch (t.k) {
    case 'ped': case 'gang': { const P = profileOf(o); return P.bal && !o.skimmed ? ['skim', '💸'] : ['ring', '📳']; }
    case 'cop': return stars() > 0 ? ['jam', '📻'] : ['ring', '📳'];
    case 'car': case 'copcar': return ['stall', '🛑'];
    case 'parked': return o.wired ? ['alarm', '🚨'] : ['unlock', '🔓'];
    case 'lamp': return ['lamp', '💡'];
    case 'hydrant': return ['burst', '🚒'];
    case 'atm': return ['atm', '🏧'];
    case 'vend': return ['vend', '🥤'];
    case 'light': return ['green', '🚦'];
    case 'vent': return ['steam', '♨'];
  } return null; }
function hkQuick(t) { const a = hkOne(t); if (!a) return; if (hkCharges() < 1) { Snd.play('bad'); return toast('📡 Recharging…'); }
  G.hkChg--; G.hkZap = { x: hX(t), y: hY(t), t: .35 }; Snd.play('beep'); try { hkDone({ tgt: t, id: a[0] }); } catch (e) { console.error('hack', e); } G.hkList = hkScan(); }
