"use client";

import { useId, useState } from "react";
import { CtaButton } from "@/components/ui/cta-button";
import {
  calculateDaaiValue, daaiDefaults, daaiHandoffKey, daaiLimits, daaiMoney,
  normalizeDaaiInput, summarizeDaaiValue, type DaaiInputs,
} from "@/lib/daai-value";

const fields: { key: keyof DaaiInputs; label: string; help: string; example: string; unit: string; sliderMax: number; sliderStep: number }[] = [
  { key: "volume", label: "Monthly work volume", help: "Count the invoices, tickets, requests, documents or other work items in this one process. Use a typical month, not the total for the whole business.", example: "Example: 250 invoices per week is about 1,083 per month.", unit: "items", sliderMax: 20000, sliderStep: 100 },
  { key: "eligible", label: "Work that could realistically improve", help: "Estimate the share of those items that the proposed redesign or automation can safely handle. Exclude work outside its scope, requiring unresolved judgment, or lacking reliable data.", example: "If 400 of 1,000 items qualify, enter 40%.", unit: "%", sliderMax: 100, sliderStep: 1 },
  { key: "minutes", label: "Net human minutes saved per eligible item", help: "Subtract the future total human touch time from the current total. Include review, corrections, exception handling and allocated oversight in the future time. Do not count waiting time as labor savings.", example: "10 minutes now and 7 minutes after review and corrections = 3 minutes saved.", unit: "min", sliderMax: 60, sliderStep: 0.1 },
  { key: "rate", label: "Avoidable hourly labor expense", help: "Use what an hour of paid work would actually cost to remove: avoidable wages, related payroll costs, overtime or contractor expense. Do not use a customer billing rate or assume fixed salaries disappear.", example: "If an avoidable contractor hour costs $70, enter $70. If nothing is avoidable, set the conversion below to 0%.", unit: "$/hr", sliderMax: 250, sliderStep: 5 },
  { key: "realization", label: "Released capacity converted into expense reduction", help: "Estimate the percentage of released hours that will actually reduce paid expense. Time redirected to other work is useful capacity, not a reduction in expense. Use zero unless you have a credible mechanism.", example: "If 20 hours are released but only 5 paid hours disappear, enter 25%.", unit: "%", sliderMax: 100, sliderStep: 1 },
  { key: "monthlyCost", label: "Additional monthly operating costs", help: "Include incremental subscriptions, AI usage, hosting, support, maintenance and monitoring. Avoid counting review labor here if it is already deducted from net minutes saved.", example: "A $60 subscription plus $40 in monthly usage = $100.", unit: "$/mo", sliderMax: 5000, sliderStep: 50 },
  { key: "investment", label: "One-time implementation investment", help: "Estimate upfront redesign, development, integration, testing, training and deployment. Keep this separate from recurring costs.", example: "A $1,500 build plus $1,000 in training and setup = $2,500.", unit: "$", sliderMax: 50000, sliderStep: 250 },
];

const actionClass = "inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-charcoal transition hover:border-signal focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-signal";

export function DaaiValueCalculator() {
  const prefix = useId();
  const [values, setValues] = useState<DaaiInputs>({...daaiDefaults});
  const [share, setShare] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [handoffError, setHandoffError] = useState("");
  const r = calculateDaaiValue(values);
  const summary = summarizeDaaiValue(values);

  function update(key: keyof DaaiInputs, n: number) {
    setValues(prev => ({ ...prev, [key]: normalizeDaaiInput(key, n) }));
    setCopyStatus("");
    setHandoffError("");
  }
  async function copy() {
    try { await navigator.clipboard.writeText(summary); setCopyStatus("Business case copied."); }
    catch { setCopyStatus("Copy unavailable. Select and copy the summary below."); }
  }
  const metrics = [
    ["Capacity released per month", r.hours.toFixed(1) + " hrs", (r.hours * 12).toFixed(1) + " hours at annual run rate"],
    ["Gross labor-cost equivalent", daaiMoney(r.gross), "Not financial savings"],
    ["Potential monthly expense reduction", daaiMoney(r.potentialReduction), "Before additional operating costs"],
    ["Net monthly expense benefit", daaiMoney(r.monthlyNet), "After recurring operating costs"],
    ["Annualized net benefit", daaiMoney(r.annualNet), "Before one-time investment"],
    ["First-year net benefit", daaiMoney(r.firstYearNet), "Assumes 12 months at full run rate"],
    ["Simple payback", r.payback === null ? "No payback" : r.payback.toFixed(1) + " months", "Undiscounted; no ramp-up or financing"],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <section aria-labelledby={prefix + "-assumptions"} className="rounded-lg border border-slate-200 bg-white p-5 shadow-command sm:p-6">
        <h2 id={prefix + "-assumptions"} className="text-2xl font-black text-charcoal">Your operating assumptions</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">Move the sliders or enter a precise number. Start with conservative assumptions for one workflow.</p>
        <div className="mt-6 grid gap-6">
          {fields.map(f => {
            const id = prefix + "-" + f.key;
            const max = Math.max(f.sliderMax, values[f.key]);
            return <div key={f.key} className="border-b border-slate-200 pb-5 last:border-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={id + "-range"} className="text-sm font-black text-charcoal">{f.label}</label>
                <div className="flex items-center gap-2">
                  <input aria-label={f.label + " precise value"} aria-describedby={id + "-help"} className="min-h-11 w-28 rounded-md border border-slate-300 px-2 text-right text-sm tabular-nums text-charcoal focus:border-signal" type="number" min={daaiLimits[f.key].min} max={daaiLimits[f.key].max} step={daaiLimits[f.key].step} value={values[f.key]} onChange={e => update(f.key, Number(e.target.value))}/>
                  <span className="text-xs font-bold text-slate-600">{f.unit}</span>
                </div>
              </div>
              <p id={id + "-help"} className="mt-2 text-sm leading-6 text-slate-600">{f.help}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">{f.example}</p>
              <input id={id + "-range"} aria-describedby={id + "-help"} aria-valuetext={values[f.key] + " " + f.unit} className="mt-3 block h-11 w-full accent-ink" type="range" min={0} max={max} step={f.sliderStep} value={values[f.key]} onChange={e => update(f.key, Number(e.target.value))}/>
              <div className="flex justify-between text-xs tabular-nums text-slate-600" aria-hidden="true"><span>0 {f.unit}</span><span>{max.toLocaleString("en-US")} {f.unit}</span></div>
            </div>;
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className={actionClass} onClick={() => update("realization", 0)}>What if no expenses are eliminated?</button>
          <button type="button" className={actionClass} onClick={() => {setValues({...daaiDefaults});setCopyStatus("");setHandoffError("");}}>Reset assumptions</button>
        </div>
      </section>
      <section aria-labelledby={prefix + "-results"} className="rounded-lg bg-graphite p-5 text-white sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.12em] text-signal">Illustrative results</p>
        <h2 id={prefix + "-results"} className="mt-3 text-2xl font-black">Potential business impact</h2>
        <div aria-live="polite" aria-atomic="true" className="mt-5 grid gap-3 sm:grid-cols-2">
          {metrics.map(([label,value,note]) => <div key={label} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-bold leading-5 text-slate-300">{label}</p>
            <p className="mt-2 break-words text-2xl font-black tabular-nums text-white">{value}</p>
            <p className="mt-1 text-xs leading-5 text-slate-300">{note}</p>
          </div>)}
        </div>
        <h3 className="mt-6 text-lg font-black">From time saved to net benefit</h3>
        <div className="mt-3 grid gap-3">
          {[["Gross labor-cost equivalent",r.gross],["Potential expense reduction",r.potentialReduction],["Additional recurring cost",values.monthlyCost],["Net recurring benefit",r.monthlyNet]].map(([label,value]) => {
            const amount = Number(value);
            const scale = Math.max(1,r.gross, values.monthlyCost, Math.abs(r.monthlyNet));
            return <div key={label}>
              <div className="flex justify-between gap-3 text-xs font-bold text-slate-200"><span>{label}</span><span>{daaiMoney(amount)}</span></div>
              <div className="mt-1 h-3 overflow-hidden rounded-sm bg-white/10" aria-hidden="true"><div className={amount < 0 ? "h-full bg-red-300" : "h-full bg-signal"} style={{width: Math.abs(amount)/scale*100+"%"}}/></div>
            </div>;
          })}
        </div>
        <p className="mt-5 border-l-2 border-signal pl-3 text-sm font-semibold leading-6 text-white">
          {r.monthlyNet <= 0 ? "Your assumptions do not support a positive recurring expense-reduction case. Released capacity may still have value, but it must be established separately." : r.firstYearNet < 0 ? "Recurring benefit is positive, but the investment would not be recovered within the first year under these assumptions." : "These assumptions indicate a potentially positive expense-reduction case. Verify the actual baseline, avoidable cost and operational controls before investing."}
        </p>
        <p className="mt-4 text-xs leading-5 text-slate-300">These are estimates, not verified results. The model excludes incremental revenue, working-capital improvements, taxes, financing costs and ramp-up. It is not a deployment approval or a promise of savings.</p>
        <details className="mt-4 rounded-md border border-white/20 p-3">
          <summary className="cursor-pointer text-sm font-bold">View business case summary</summary>
          <textarea aria-label="Business case summary" className="mt-3 min-h-48 w-full rounded-md bg-white p-3 text-xs leading-5 text-charcoal" readOnly value={summary}/>
        </details>
        <button type="button" className="mt-3 inline-flex min-h-11 items-center rounded-md border border-white/30 px-4 text-sm font-bold text-white hover:border-signal hover:text-signal" onClick={copy}>Copy business case summary</button>
        <p role="status" className="mt-2 text-xs text-slate-200">{copyStatus}</p>
        <div className="mt-5 border-t border-white/20 pt-5">
          <h3 className="text-xl font-black">Would it be worth finding out what this opportunity is actually worth?</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">Bring the work that is slowing your business down. Dan can help validate the assumptions and identify the smallest practical fix.</p>
          <label className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-200"><input type="checkbox" className="mt-1 h-4 w-4 accent-signal" checked={share} onChange={e => setShare(e.target.checked)}/> Include these estimates in my inquiry draft. They will not be sent until I choose to submit.</label>
          <CtaButton className="mt-4 w-full" href="/contact#describe-the-problem" onClick={event => {
            try {
              sessionStorage.removeItem(daaiHandoffKey);
              if (share) sessionStorage.setItem(daaiHandoffKey, summary);
            } catch {
              if (share) {event.preventDefault();setHandoffError("Your browser blocked the draft transfer. Copy the summary, then open Contact without including it.");}
            }
          }}>Validate my business case</CtaButton>
          {handoffError && <p role="alert" className="mt-2 text-sm text-white">{handoffError}</p>}
        </div>
      </section>
    </div>
  );
}
