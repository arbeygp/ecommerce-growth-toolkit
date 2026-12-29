const $ = (id) => document.getElementById(id);
const number = (id) => Math.max(0, Number($(id).value) || 0);
const money = (value) => value.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2});

function calculate() {
  const spend = number("spend");
  const revenue = number("revenue");
  const orders = number("orders");
  const sessions = number("sessions");
  const margin = Math.min(100, number("margin")) / 100;

  $("roas").textContent = spend ? `${(revenue / spend).toFixed(2)}x` : "—";
  $("cpa").textContent = orders ? money(spend / orders) : "—";
  $("cvr").textContent = sessions ? `${((orders / sessions) * 100).toFixed(2)}%` : "—";
  $("aov").textContent = orders ? money(revenue / orders) : "—";
  $("ber").textContent = margin ? `${(1 / margin).toFixed(2)}x` : "—";
  $("contribution").textContent = money(revenue * margin - spend);
}

$("calculate").addEventListener("click", calculate);
["spend", "revenue", "orders", "sessions", "margin"].forEach((id) => {
  $(id).addEventListener("input", calculate);
});
calculate();
