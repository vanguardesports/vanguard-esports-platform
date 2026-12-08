import type { Metadata } from "next";
import SectionTitle from "@/components/SectionTitle";
import { news } from "@/data/site";
export const metadata: Metadata = { title: "News" };
export default function News() { return <div className="page-shell"><section className="page-hero"><div className="eyebrow"><i /> VANGUARD MEDIA</div><h1>THE<br/><span>NEWSROOM.</span></h1><p>Новости, результаты и важные события организации.</p><div className="page-hero-index">03 / NEWS</div></section><section className="section-wrap page-section"><SectionTitle eyebrow="LATEST UPDATES" title="ALL STORIES"/><div className="news-grid news-grid-page">{news.map((n,i)=><article className="news-card" key={n.title}><div className="news-card-top"><span>0{i+1} / {n.category}</span><span>{n.date}</span></div><div className="news-tag">{n.tag}</div><h3>{n.title}</h3><p>{n.description}</p><div className="news-card-bottom">VANGUARD ESPORTS <span>↗</span></div></article>)}</div></section></div>; }
