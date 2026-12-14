export const DAY = 24 * 60 * 60 * 1000;

export const addDays = (n) => new Date(Date.now() + n * DAY).toISOString().slice(0, 10);
export const todayStr = () => new Date().toISOString().slice(0, 10);

export const daysUntil = (dateStr) => {
  const today = new Date(new Date().toDateString());
  return Math.ceil((new Date(dateStr) - today) / DAY);
};

// One place decides how money looks. Amounts are always stored in USD.
let fx = { code: "USD", rate: 1 };
export const setFx = (code, rate) => { fx = rate ? { code, rate } : { code: "USD", rate: 1 }; };
export const money = (n) =>
  new Intl.NumberFormat(fx.code === "INR" ? "en-IN" : "en-US", { style: "currency", currency: fx.code, maximumFractionDigits: 0 }).format(n * fx.rate);

export const timeAgo = (at) => {
  const m = Math.round((Date.now() - at) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  return new Date(at).toLocaleDateString();
};

export const monthlyCost = (l) => l.costPerSeat * l.totalSeats;
export const idleSeatsOf = (l) => l.seats.filter((s) => s.lastActiveDays >= 30);
export const idleCost = (l) => idleSeatsOf(l).length * l.costPerSeat;
export const freeSeats = (l) => l.totalSeats - l.seats.length;

// 30 / 60 / 90 day idle tiers
export const idleTier = (days) => (days >= 90 ? 90 : days >= 60 ? 60 : days >= 30 ? 30 : 0);

// Renewal window: 30 / 60 / 90 days out
export const renewalBucket = (days) => (days < 0 ? "overdue" : days <= 30 ? "30" : days <= 60 ? "60" : days <= 90 ? "90" : "later");

// Last day to cancel = renewal date minus the vendor's notice period
export const cancelBy = (l) =>
  new Date(new Date(l.renewalDate).getTime() - (l.noticeDays || 0) * DAY).toISOString().slice(0, 10);

// Derived numbers. Never stored in state, always computed from licenses.
export function computeStats(licenses) {
  const totalMonthly = licenses.reduce((s, l) => s + monthlyCost(l), 0);
  const assignedSeats = licenses.reduce((s, l) => s + l.seats.length, 0);
  const idleSeats = licenses.reduce((s, l) => s + idleSeatsOf(l).length, 0);
  const potentialSavings = licenses.reduce((s, l) => s + idleCost(l), 0);
  const renewalsDue = licenses.filter((l) => {
    const d = daysUntil(l.renewalDate);
    return d >= 0 && d <= 30;
  }).length;
  return { totalMonthly, totalAnnual: totalMonthly * 12, licenseCount: licenses.length, assignedSeats, idleSeats, potentialSavings, renewalsDue };
}

export function spendBy(licenses, key) {
  const map = {};
  licenses.forEach((l) => (map[l[key]] = (map[l[key]] || 0) + monthlyCost(l)));
  return Object.entries(map).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

// Two or more apps in the same category = possible duplicate tools
export function findDuplicates(licenses) {
  const map = {};
  licenses.forEach((l) => { map[l.category] = map[l.category] || []; map[l.category].push(l); });
  return Object.entries(map)
    .filter(([, apps]) => apps.length > 1)
    .map(([category, apps]) => {
      const cost = apps.reduce((s, l) => s + monthlyCost(l), 0);
      return { category, apps: apps.map((a) => a.name), cost, savings: Math.round(cost * 0.2) };
    });
}

// One row per employee, collected from every license's seats
export function peopleFrom(licenses) {
  const map = {};
  licenses.forEach((l) =>
    l.seats.forEach((s) => {
      const key = s.user.toLowerCase();
      const p = (map[key] = map[key] || { key, name: s.user, dept: s.dept, apps: [], cost: 0, idle: 0 });
      p.apps.push({ license: l, seat: s });
      p.cost += l.costPerSeat;
      if (s.lastActiveDays >= 30) p.idle += 1;
    })
  );
  return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
}

// Turns license data into alert objects (stored in the Redux alerts slice)
export function computeAlerts(licenses, budget = 0) {
  const alerts = [];
  const total = licenses.reduce((s, l) => s + monthlyCost(l), 0);
  if (budget > 0 && total > budget) {
    alerts.push({ id: `budget-${Math.round(total)}-${budget}`, level: "danger", tag: "Budget",
      message: `Monthly spend of ${money(total)} is ${money(total - budget)} over your ${money(budget)} budget.`, link: "/analytics" });
  }
  licenses.forEach((l) => {
    const d = daysUntil(l.renewalDate);
    const plural = `${d} day${d === 1 ? "" : "s"}`;
    if (d >= 0 && d <= 90) {
      if (l.autoRenew) {
        const level = d <= 30 ? "danger" : d <= 60 ? "warning" : "info";
        const note = l.noticeDays ? ` Cancel by ${cancelBy(l)} to opt out.` : " Turn off auto-renew if you no longer need it.";
        alerts.push({ id: `renew-${l.id}-${level}`, level, tag: d <= 30 ? "Auto-renewal" : "Renewal notice",
          message: `${l.name} auto-renews in ${plural}.${note}`, link: `/licenses/${l.id}` });
      } else if (d <= 30) {
        alerts.push({ id: `manual-${l.id}`, level: "info", tag: "Renewal notice",
          message: `${l.name} needs a manual renewal decision in ${plural}.`, link: `/licenses/${l.id}` });
      }
    }
    const idle = idleSeatsOf(l).length;
    if (idle > 0) {
      alerts.push({ id: `idle-${l.id}-${idle}`, level: "warning", tag: "Savings",
        message: `${idle} unused ${l.name} seat${idle === 1 ? "" : "s"} found. You could save ${money(idleCost(l))} a month.`, link: `/licenses/${l.id}` });
    }
    if (l.approved === false) {
      alerts.push({ id: `shadow-${l.id}`, level: "security", tag: "Security",
        message: `${l.name} is not on the approved software list. Review it before more people sign up.`, link: "/requests" });
    }
  });
  const order = { danger: 0, security: 1, warning: 2, info: 3 };
  return alerts.sort((a, b) => order[a.level] - order[b.level]);
}

export function downloadCsv(licenses) {
  const head = ["App", "Vendor", "Category", "Department", "Seats assigned", "Total seats", "Cost per seat", "Monthly cost", "Billing", "Renewal date", "Auto-renew", "Approved", "Idle seats"];
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = licenses.map((l) => [l.name, l.vendor, l.category, l.department, l.seats.length, l.totalSeats, l.costPerSeat,
    monthlyCost(l), l.billing, l.renewalDate, l.autoRenew ? "Yes" : "No", l.approved === false ? "No" : "Yes", idleSeatsOf(l).length]);
  const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url; a.download = "licensegrid-licenses.csv"; a.click();
  URL.revokeObjectURL(url);
}
