export const daaiDefaults = {
  volume: 1000, eligible: 40, minutes: 1.8, rate: 70, realization: 35,
  monthlyCost: 100, investment: 2500,
};
export type DaaiInputs = typeof daaiDefaults;

export const daaiLimits = {
  volume: { min: 0, max: 1000000, step: 1 },
  eligible: { min: 0, max: 100, step: 1 },
  minutes: { min: 0, max: 480, step: 0.1 },
  rate: { min: 0, max: 1000, step: 1 },
  realization: { min: 0, max: 100, step: 1 },
  monthlyCost: { min: 0, max: 100000, step: 1 },
  investment: { min: 0, max: 10000000, step: 1 },
} satisfies Record<keyof DaaiInputs, {min:number;max:number;step:number}>;

export function normalizeDaaiInput(key: keyof DaaiInputs, value: number) {
  const { min, max, step } = daaiLimits[key];
  const safe = Number.isFinite(value) ? value : min;
  const bounded = Math.max(min, Math.min(max, safe));
  return step === 0.1 ? Math.round(bounded * 10) / 10 : Math.round(bounded);
}

export function calculateDaaiValue(values: DaaiInputs) {
  const v = Object.fromEntries(Object.keys(daaiDefaults).map(key => {
    const k = key as keyof DaaiInputs;
    return [k, normalizeDaaiInput(k, values[k])];
  })) as DaaiInputs;
  const eligibleVolume = v.volume * v.eligible / 100;
  const hours = eligibleVolume * v.minutes / 60;
  const gross = hours * v.rate;
  const potentialReduction = gross * v.realization / 100;
  const monthlyNet = potentialReduction - v.monthlyCost;
  const annualNet = monthlyNet * 12;
  const firstYearNet = annualNet - v.investment;
  const payback = monthlyNet > 0 ? v.investment / monthlyNet : null;
  return { eligibleVolume, hours, gross, potentialReduction, monthlyNet, annualNet, firstYearNet, payback };
}

export const daaiMoney = (value: number) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
}).format(value);

export const daaiHandoffKey = "daai-business-case-v1";

export function summarizeDaaiValue(v: DaaiInputs) {
  const r = calculateDaaiValue(v);
  return [
    "DAAI business value estimate (visitor assumptions, not verified results)",
    "Monthly work items: " + v.volume.toLocaleString("en-US"),
    "Eligible work: " + v.eligible + "%",
    "Net minutes saved per eligible item: " + v.minutes,
    "Avoidable hourly labor cost: " + daaiMoney(v.rate),
    "Share converted to expense reduction: " + v.realization + "%",
    "Additional monthly operating cost: " + daaiMoney(v.monthlyCost),
    "One-time implementation cost: " + daaiMoney(v.investment),
    "Monthly capacity released: " + r.hours.toFixed(1) + " hours",
    "Potential monthly expense reduction: " + daaiMoney(r.potentialReduction),
    "Net monthly benefit: " + daaiMoney(r.monthlyNet),
    "Annualized net benefit: " + daaiMoney(r.annualNet),
    "First-year net benefit at full run rate: " + daaiMoney(r.firstYearNet),
    "Simple payback: " + (r.payback === null ? "No payback" : r.payback.toFixed(1) + " months"),
    "Excludes revenue, working capital, taxes, financing and ramp-up. No financial benefits are verified.",
  ].join("\n");
}
