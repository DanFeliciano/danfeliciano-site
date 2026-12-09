import { Section } from "@/components/layout/section";
import { DaaiValueCalculator } from "@/components/ui/daai-value-calculator";
import { OwnerOfferPage } from "@/components/ui/owner-offer-page";
import { getOwnerOffer } from "@/content/owner-offers";
import { createMetadata } from "@/lib/seo";

const offer = getOwnerOffer("ai-time-saver-sprint");

export const metadata = createMetadata({
  ...offer.metadata,
  path: offer.href,
});

export default function AiTimeSaverSprintPage() {
  return <OwnerOfferPage offer={offer} afterIntro={<Section id="ai-value" className="scroll-mt-24 bg-paper text-charcoal"><div className="mb-6 max-w-3xl"><p className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">DAAI business value calculator</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">Saving time is not the same as saving money.</h2><p className="mt-4 text-base leading-7 text-slate-600">Test the financial assumptions before deciding what to automate. <a className="font-bold underline decoration-signal decoration-2 underline-offset-4" href="/ai-value-calculator">Explore the standalone calculator and methodology.</a></p></div><DaaiValueCalculator /></Section>} />;
}
