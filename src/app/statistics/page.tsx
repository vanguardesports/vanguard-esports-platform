import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import StatsExplorer from "@/components/StatsExplorer";
import { teams } from "@/data/site";
export const metadata: Metadata = { title: "Statistics" };
export default function Statistics() { return <div className="page-shell"><section className="page-hero"><div className="eyebrow"><i /> PERFORMANCE DATA</div><h1>THE<br/><span>NUMBERS.</span></h1><p>Статистическая база Vanguard Esports. Только внесённые и подтверждённые данные.</p><div className="page-hero-index">05 / STATISTICS</div></section><section className="section-wrap page-section"><SectionTitle eyebrow="ORGANIZATION OVERVIEW" title="TEAM DATA"/><div className="stat-team-strip">{teams.map(t=><div key={t.id}><span>{t.name.toUpperCase()}</span><b>{t.players.length.toString().padStart(2,"0")}</b><small>PLAYERS</small></div>)}</div><SectionTitle eyebrow="OFFICIAL MATCHES" title="MATCH STATISTICS" description="Сводка матчей и результатов. Детальные индивидуальные показатели будут добавляться по мере поступления подтверждённых демо и таблиц."/><StatsExplorer/></section></div>; }
