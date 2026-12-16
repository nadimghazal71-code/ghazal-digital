// Illustrative shop data. All three ranges end on the same Sunday.
const samples = [
  {days:7, gain:18.6, orders:168, customers:124, values:[840,1560,1120,2280,1710,2310,3020]},
  {days:30, gain:12.4, orders:542, customers:396, values:[2450,4280,3650,5870,5420,6580,5200,7240]},
  {days:90, gain:24.7, orders:1492, customers:963, values:[7420,10540,8560,12090,9490,15780,12980,14260,17660]}
];
let sampleIndex = 0;

const icons = {
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up: '<path d="M5 19 19 5M6 5h13v13"/>',
  gift: '<path d="M4 11v10h16V11M12 7v14"/><rect x="2" y="7" width="20" height="4" rx="1"/><path d="M12 7C12 2 5 0 5 4q0 3 7 3c0-5 7-7 7-3q0 3-7 3"/>',
  whatsapp: '<path d="M4.1 17a9.5 9.5 0 1 1 3 3L2 22z"/><path stroke="none" fill="currentColor" d="M8 6.8q.8-.4 1.3.3l1 2.3q.2.5-.8 1.6 1.2 2.5 3.9 3.5l1.1-1.3q.2-.3.7-.1l2.4 1.2q.4 2.6-2.5 3c-3.6.1-9-4.6-8.6-8.3Q6.7 7.5 8 6.8"/>',
  website: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 6.5h.1M9 6.5h.1M9 9v11"/>',
  app: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  both: '<path d="m9 15 6-6m-5-2 2-2a5 5 0 1 1 7 7l-2 2m-3 3-2 2a5 5 0 1 1-7-7l2-2"/>',
  system: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  billing: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6m-6 4h4"/>',
  fix: '<path d="M13.5 2 4 14h7l-1 8 10-13h-7z"/>',
  bag: '<path d="M4 7h16l1 12q0 2-2 2H5q-2 0-2-2zM8 10V6a4 4 0 0 1 8 0v4"/>',
  people: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2M16 4q6 4 0 8m2 3q4 1 4 6"/>',
  check: '<path stroke-width="2.5" d="m5 12 5 5L20 7"/>',
  chart: '<path stroke-width="3" d="M5 19v-6m7 6V5m7 14V9"/>',
  money: '<circle cx="12" cy="12" r="10"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v2m0 8v2"/>'
};
function icon(id) {
  return `<svg class="icon i-${id}" viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>`;
}

function renderDashboard() {
  const d = t().hero.demo;
  $("showcase").hidden = false;
  $("boardTitle").innerHTML = icon("chart") + d.title;
  $("demoLabel").textContent = d.sample;
  $("metric").textContent = d.metric;
  $("period").setAttribute("aria-label", d.range);
  $("period").innerHTML = samples.map((s,i) =>
    `<button type="button" data-period="${i}">${s.days}${lang === "ar" ? "ي" : "D"}</button>`
  ).join("");
  $("order").innerHTML = `<i>${icon("bag")}</i><div><strong>${d.order}</strong><small><bdi>#1048</bdi> · ${d.city}</small></div><bdi>+$85</bdi>`;
  $("paid").innerHTML = `<i>${icon("check")}</i><div><strong>${d.paid}</strong><small>${d.now}</small></div>`;
  updateChart();
}

function updateChart() {
  const d = t().hero.demo;
  const s = samples[sampleIndex];
  const money = n => "$" + n.toLocaleString("en-US");
  $("total").textContent = money(s.values.reduce((a,b) => a+b));
  $("gain").innerHTML = icon("up") + s.gain + "%";
  $("stats").innerHTML = [["bag",d.sales,s.orders],["people",d.people,s.customers]].map(([key,label,n]) =>
    `<div><i>${icon(key)}</i><span>${label}<b>${n.toLocaleString("en-US")}</b></span></div>`
  ).join("");
  [...$("period").children].forEach((btn,i) => btn.setAttribute("aria-pressed", i === sampleIndex));

  const dx = 360/(s.values.length-1);
  const max = Math.max(...s.values);
  const points = s.values.map((v,i) => [10+dx*i, 134-118*v/max]);
  const line = points.map(([x,y],i) => i === 0 ? `M${x} ${y}` :
    `C${x-dx*.58} ${points[i-1][1]} ${x-dx*.42} ${y} ${x} ${y}`).join(" ");
  const labels = s.days === 7 ? d.days : points.map((_,i) => Math.max(1,Math.round(s.days*i/(points.length-1))));
  $("trend").innerHTML = `<svg viewBox="0 0 380 155" aria-hidden="true">
    <defs>
      <linearGradient id="line"><stop stop-color="#35d9a0"/><stop offset=".55" stop-color="#60f4b9"/><stop offset="1" stop-color="#83f8ca"/></linearGradient>
      <linearGradient id="area" x2="0" y2="1"><stop stop-color="#60f4b9" stop-opacity=".26"/><stop offset="1" stop-color="#35d9a0" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M10 16H370M10 54H370M10 92H370M10 130H370" stroke="#b5ceca" stroke-opacity=".14" stroke-dasharray="4 4"/>
    <path d="${line} V134 H10Z" fill="url(#area)"/>
    <path d="${line}" fill="none" stroke="url(#line)" stroke-linecap="round" stroke-width="3.5" pathLength="1" class="curve"/>
    ${points.map(([x,y],i) => `<g><text x="${x}" y="151" text-anchor="middle">${labels[i]}</text>
      <circle cx="${x}" cy="${y}" r="10" fill="#60f4b9" opacity=".2"/>
      <circle cx="${x}" cy="${y}" r="4.8" fill="#60f4b9" stroke="#faf8f4" stroke-width="2"/>
      <rect x="${x-dx/2}" width="${dx}" height="135" fill="transparent"><title>${money(s.values[i])}</title></rect>
    </g>`).join("")}
  </svg>`;
}
document.getElementById("period").addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button || sampleIndex === Number(button.dataset.period)) return;
  sampleIndex = Number(button.dataset.period);
  updateChart();
});
