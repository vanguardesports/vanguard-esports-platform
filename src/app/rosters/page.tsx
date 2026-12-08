import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import { teams } from "@/data/site";
export const metadata: Metadata = { title: "Rosters" };
export default function Rosters() {
  return <div className="page-shell"><section className="page-hero"><div className="eyebrow"><i /> COMPETITIVE DIVISION</div><h1>OUR<br/><span>ROSTERS.</span></h1><p>Игроки, представляющие Vanguard Esports на соревновательной сцене.</p><div className="page-hero-index">02 / ROSTERS</div></section>
    <section className="section-wrap page-section"><SectionTitle eyebrow="THE LINEUPS" title="FOUR DIRECTIONS" description="Каждый состав — часть общей структуры Vanguard."/>
      <div className="rosters-full">{teams.map((team, i) => <article className="roster-full-card" key={team.id}><div className="roster-full-head"><span>0{i+1} / {team.status}</span><span>{team.players.length} ACTIVE PLAYERS</span></div><div className="roster-full-title"><div className="roster-card-mark">V<span>T</span></div><div><h2>{team.name}</h2><p>{team.subtitle}</p></div></div><div className="player-grid">{team.players.map((p, n) => <div className="player-tile" key={p.nick}><span>0{n+1}</span><b>{p.nick}</b>{p.captain && <small>CAPTAIN</small>}</div>)}</div>{team.substitutes && <div className="substitutes"><span>SUBSTITUTES</span>{team.substitutes.map(p => <b key={p.nick}>{p.nick}</b>)}</div>}</article>)}</div>
    </section></div>;
}
