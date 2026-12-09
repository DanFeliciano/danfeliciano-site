import { Section } from "@/components/layout/section";
import { PageHeader } from "@/components/ui/page-header";
import { DaaiValueCalculator } from "@/components/ui/daai-value-calculator";
import { FinalCTA } from "@/components/ui/final-cta";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "AI Business Value Calculator | Dan Feliciano",
  description: "Estimate released capacity, potential expense reductions, costs and payback before investing in AI or automation. Saving time is not the same as saving money.",
  path: "/ai-value-calculator",
});

const steps = [
  ["Identify the opportunity", "Determine which work can realistically be improved."],
  ["Release capacity", "Measure total human effort after review, rework and exceptions."],
  ["Convert the capacity", "Remove avoidable paid expense or establish separately how additional work generates contribution."],
  ["Account for the costs", "Include recurring technology and control costs plus one-time implementation."],
  ["Verify the results", "Reconcile actual process performance with financial records."],
];

export default function AiValueCalculatorPage() {
  return <main id="main-content">
    <PageHeader eyebrow="AI business value calculator" title="Saving time is not the same as saving money." subhead="Estimate the capacity AI or automation could release, the expenses you could actually reduce, and whether the investment makes sense before committing to it." primaryAction={{ label: "Calculate potential value", href: "#calculator" }} secondaryAction={{ label: "Explore the AI Time Saver Sprint", href: "/ai-time-saver-sprint" }} />
    <Section id="calculator" className="scroll-mt-24 bg-paper text-charcoal"><DaaiValueCalculator /></Section>
    <Section className="bg-white text-charcoal">
      <p className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">From productivity to profitability</p>
      <h2 className="mt-3 text-balance text-3xl font-black sm:text-4xl">What turns time saved into actual value?</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{steps.map(([title,body],i)=><article key={title} className="rounded-lg border border-slate-200 bg-paper p-5"><p className="text-xs font-black text-slate-500">Step {i+1}</p><h3 className="mt-2 text-lg font-black">{title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{body}</p></article>)}</div>
      <p className="mt-6 max-w-3xl text-base leading-7 text-slate-600">Powered by Dan Feliciano's Design for Automation and Artificial Intelligence (DAAI) framework. Fix the work first, establish decision authority and exception controls, prove the workflow, then verify realized business value. Sometimes the right answer is a simpler process without AI.</p>
    </Section>
    <FinalCTA title="Ready to validate the opportunity?" body="Bring one workflow and its current costs. We can determine which assumptions need evidence before you invest." cta="Discuss your business challenge" href="/contact"/>
  </main>;
}
