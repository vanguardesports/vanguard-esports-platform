import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import StatsExplorer from "@/components/StatsExplorer";
export const metadata: Metadata = { title: "Matches" };
export default function Matches() { return <div className="page-shell"><section className="page-hero"><div className="eyebrow"><i /> COMPETITIVE RECORD</div><h1>MATCH<br/><span>CENTER.</span></h1><p>Результаты официальных матчей Vanguard Esports.</p><div className="page-hero-index">04 / MATCHES</div></section><section className="section-wrap page-section"><SectionTitle eyebrow="MATCH DATABASE" title="RESULTS & HISTORY" description="Используйте фильтры, чтобы выбрать состав и результат."/><StatsExplorer/></section></div>; }
