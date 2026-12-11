// ================= v2.07 PACE: road vehicles are 15% slower to top speed (police included, so chases stay even) =================
// boats, aircraft, bicycles and skateboards are left alone; the wider camera is in updateCamera
const PACE = .85;
for (const k in CAR_TYPES) { const d = CAR_TYPES[k]; if (d.boat || d.air || d.pedal || d._paced) continue; d.max = Math.round(d.max * PACE); d.acc = Math.round(d.acc * PACE); d._paced = 1; }
