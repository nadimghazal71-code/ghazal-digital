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
  reset: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  money: '<circle cx="12" cy="12" r="10"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v2m0 8v2"/>'
};
function icon(id) {
  return `<svg class="icon i-${id}" viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>`;
}

// A single simulated order. No customer data, external requests or saved state.
let orderStage = 0;
function renderDashboard() {
  const d = t().hero.demo;
  const ticket = $("showcase");
  ticket.hidden = false;
  ticket.dataset.stage = orderStage;
  $("shopName").textContent = d.shop;
  $("demoLabel").textContent = d.demo;
  $("orderNumber").innerHTML = d.order + ' <bdi dir="ltr">#1048</bdi>';
  $("orderItem").innerHTML = '<bdi dir="ltr">3 ×</bdi> ' + d.item;
  $("deliveryArea").textContent = d.area;
  $("stockLabel").textContent = d.stock;
  $("stockCount").innerHTML = orderStage ? "<s>24</s> → 21" : "24";
  $("driverLabel").textContent = orderStage === 1 ? d.driver : d.assigned;
  const driver = $("driverChoice");
  const selected = driver.selectedIndex;
  const choices = orderStage ? d.names : [d.pending];
  driver.replaceChildren(...choices.map(name => new Option(name)));
  driver.selectedIndex = orderStage ? Math.max(selected, 0) : 0;
  driver.disabled = orderStage !== 1;
  $("orderAction").innerHTML = d.actions[orderStage] + icon(orderStage === 2 ? "reset" : "arrow");
  $("orderStatus").textContent = d.states[orderStage];
}
document.getElementById("orderAction").addEventListener("click", () => {
  orderStage = (orderStage + 1) % 3;
  renderDashboard();
  if (orderStage === 1) $("driverChoice").focus({preventScroll:true});
});
