import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";
import ChickenGame from "@/components/ChickenGame";
import { teams, news, matches, achievements } from "@/data/site";

export default function Home() {
  const latest = matches[0];
  return <>
    <section className="hero">
      <div className="hero-grid"></div><div className="hero-content">
        <div className="hero-label"><span className="live-dot"></span> INDEPENDENT ESPORTS ORGANIZATION <span>EST. 2026</span></div>
        <div className="hero-title-wrap"><div className="hero-symbol">V<span>T</span></div><h1>VANGUARD<br/><em>ESPORTS</em></h1></div>
        <p className="hero-motto">MORE THAN A TEAM<span>.</span></p>
        <div className="hero-actions"><Link href="/rosters/" className="button button-light">EXPLORE ROSTERS <span>↗</span></Link><Link href="/about/" className="text-link">DISCOVER OUR STORY <span>→</span></Link></div>
      </div>
      <div className="hero-side">VANGUARD / COMPETITIVE DIVISION / 2026</div>
      <div className="hero-bottom"><span>01 — ORGANIZATION</span><span>BUILT TO COMPETE. UNITED TO WIN.</span><span>SCROLL TO EXPLORE ↓</span></div>
    </section>

    <section className="intro-section section-wrap">
      <div className="intro-index">01 / WHO WE ARE</div>
      <div className="intro-copy"><div className="eyebrow"><i /> OUR IDENTITY</div><h2>MORE THAN<br/>A <span>TEAM.</span></h2><p>Vanguard Esports — киберспортивная организация, объединяющая игроков, амбиции и дисциплину. Мы строим конкурентную среду, в которой каждый состав развивается как часть единой системы.</p><Link href="/about/" className="arrow-link">ABOUT VANGUARD <span>↗</span></Link></div>
      <div className="intro-stat"><b>04</b><span>ROSTERS<br/>ONE ORGANIZATION</span><div className="stat-line"></div><small>MAIN / ACADEMY / JUNIOR / UNITED</small></div>
    </section>

    <section className="rosters-section section-wrap">
      <SectionTitle eyebrow="02 / OUR STRUCTURE" title="ROSTERS" description="Четыре направления. Единый стандарт. Общая цель."/>
      <div className="roster-grid">
        {teams.map((team, i) => <Link href="/rosters/" className="roster-card" key={team.id}><div className="roster-card-top"><span>0{i+1} / {team.status}</span><b>↗</b></div><div className="roster-card-mark">V<span>T</span></div><h3>{team.name}</h3><p>{team.subtitle}</p><div className="roster-card-bottom"><span>{team.players.length} PLAYERS</span><span>VIEW ROSTER →</span></div></Link>)}
      </div>
    </section>

    <section className="feature-match">
      <div className="feature-match-inner"><div><div className="eyebrow"><i /> LATEST RESULT</div><h2>THE<br/><span>RESULT.</span></h2><p>{latest.event} · {latest.date}</p></div><div className="feature-result"><div className="feature-teams"><span>VANGUARD<br/><b>{latest.team.toUpperCase()}</b></span><small>VS</small><span>{latest.opponent.toUpperCase()}</span></div><div className="feature-score">{latest.score}</div><div className="feature-outcome"><span>VICTORY</span>{latest.maps.join(" / ")}</div><Link href="/matches/" className="arrow-link">ALL MATCHES <span>↗</span></Link></div></div>
    </section>

    <section className="news-section section-wrap">
      <div className="section-heading-row"><SectionTitle eyebrow="03 / LATEST UPDATES" title="NEWS" description="Последние события Vanguard Esports."/><Link href="/news/" className="arrow-link">ALL NEWS <span>↗</span></Link></div>
      <div className="news-grid">{news.map((item, i) => <article className="news-card" key={item.title}><div className="news-card-top"><span>0{i+1} / {item.category}</span><span>{item.date}</span></div><div className="news-tag">{item.tag}</div><h3>{item.title}</h3><p>{item.description}</p><div className="news-card-bottom">VANGUARD ESPORTS <span>↗</span></div></article>)}</div>
    </section>

    <section className="achievements-section section-wrap"><SectionTitle eyebrow="04 / TRACK RECORD" title="MILESTONES" description="Результаты, которые формируют историю организации."/><div className="timeline">{achievements.map((a, i) => <div className="timeline-item" key={a.title}><span className="timeline-num">0{i+1}</span><div><small>{a.date} · {a.team}</small><h3>{a.title}</h3><p>{a.detail}</p></div><span className="timeline-arrow">↗</span></div>)}</div></section>

    <section className="arcade-section section-wrap"><div className="arcade-copy"><div className="eyebrow"><i /> A LITTLE BREAK</div><h2>VANGUARD<br/><span>ARCADE.</span></h2><p>Небольшой тест реакции от Vanguard. Поймай цыплёнка за 30 секунд и установи личный рекорд.</p></div><ChickenGame /></section>
    <section className="closing-cta"><div className="eyebrow"><i /> THE NEXT CHAPTER STARTS NOW</div><h2>STAY<br/><span>VANGUARD.</span></h2><Link href="/contacts/" className="button button-light">GET IN TOUCH <span>↗</span></Link></section>
  </>;
}
