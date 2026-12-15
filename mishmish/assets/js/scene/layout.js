// Composition of the opening scene for any viewport. Phone portrait and desktop landscape are composed
// separately; widths in between are interpolated so the sea horizon, the sun's path and the table
// keep their relationship (no cropped desktop scene on phones).
export const TEX = {
  city: { w: 2048, h: 704, horizon: 400, rocks: 1400 },
  ranges: { w: 2048, h: 256 },
  parapet: { w: 1024, h: 420, band: 98 },
  table: { w: 1600, h: 1500, far: 330, plateX: 930, plateY: 712 },
  branch: { w: 1100, h: 900 },
};
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// safeTop: the lowest point of the poster's type when it shares the sky with the sun (phones);
// the sun's path is kept below it, compressing the arc rather than crossing the words.
export function computeLayout(W, H, safeTop = 0) {
  const aspect = W / H;
  // 0 = phone portrait, 1 = desktop landscape
  const k = clamp((aspect - 0.62) / (1.45 - 0.62), 0, 1);
  const L = { W, H, k, portrait: k < 0.5 };
  L.horizon = H * mix(0.43, 0.515, k);
  // the sun's path: anchored on the "Sunset" sitting
  L.sunX = W * mix(0.69, 0.66, k);
  L.sunR = Math.min(mix(W * 0.068, H * 0.048, k), 60);
  L.skyTop = Math.max(H * mix(0.255, 0.19, k), safeTop + L.sunR * 1.4); // highest the sun may go (below the headline block)
  L.skyTop = Math.min(L.skyTop, L.horizon - H * 0.09);
  L.pxPerDeg = (L.horizon - L.skyTop) / 12.5;
  L.hScale = mix(0.55, 0.42, k); // horizontal compression of the azimuth swing
  // city and coast
  const cw = W * mix(1.25, 0.64, k);
  const cs = cw / TEX.city.w;
  const cx = mix(W * 0.43 - (TEX.city.rocks / TEX.city.w) * cw, -W * 0.04, k);
  L.city = [cx, L.horizon - TEX.city.horizon * cs, cw, TEX.city.h * cs];
  L.ranges = [cx - cw * 0.08, L.horizon - TEX.ranges.h * cs * 0.75 + 1, cw * 1.05, TEX.ranges.h * cs * 0.75];
  // clouds fill the sky above the horizon
  L.clouds = [-W * 0.05, H * mix(0.12, 0.04, k), W * 1.1, L.horizon - H * mix(0.12, 0.04, k) - H * 0.035];
  // parapet: coping + tile band then plaster wall
  L.parapetTop = L.horizon + H * mix(0.1, 0.13, k);
  L.parapetScale = (H * mix(0.034, 0.05, k)) / TEX.parapet.band;
  // table, anchored so the plate sits under the sun's reflection
  // the far edge of the cloth sits just below the coping; the plate sits low in the frame
  const farY = L.parapetTop + H * mix(0.03, 0.04, k), plateY = H * mix(0.655, 0.865, k);
  const ts = (plateY - farY) / (TEX.table.plateY - TEX.table.far), tw = TEX.table.w * ts;
  const tx = L.sunX - TEX.table.plateX * ts;
  const ty = farY - TEX.table.far * ts;
  L.table = [tx, ty, tw, TEX.table.h * ts];
  L.tableScale = ts;
  L.plate = { x: tx + TEX.table.plateX * ts, y: ty + TEX.table.plateY * ts };
  // branch in the top corner
  const bw = W * mix(0.58, 0.32, k);
  L.branch = [W - bw * mix(0.7, 0.86, k), -H * mix(0.075, 0.12, k), bw, bw * (TEX.branch.h / TEX.branch.w)];
  return L;
}

// Screen position of the sun for a solar position, relative to the sunset sitting's azimuth
export function sunScreen(L, elevation, azimuth, azRef) {
  return { x: L.sunX + (azimuth - azRef) * L.pxPerDeg * L.hScale, y: L.horizon - elevation * L.pxPerDeg };
}
