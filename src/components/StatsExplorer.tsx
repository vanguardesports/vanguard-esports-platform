"use client";
import { useMemo, useState } from "react";
import { matches, teams } from "@/data/site";
export default function StatsExplorer() {
  const [team, setTeam] = useState("all");
  const [result, setResult] = useState("all");
  const filtered = useMemo(() => matches.filter(m => (team === "all" || m.team.toLowerCase() === team) && (result === "all" || m.result === result)), [team, result]);
  const wins = matches.filter(m => m.result === "win").length;
  const losses = matches.filter(m => m.result === "loss").length;
  return <div className="stats-explorer">
    <div className="stats-overview">
      <div><b>{matches.length}</b><span>RECORDED MATCHES</span></div>
      <div><b>{wins}</b><span>WINS</span></div>
      <div><b>{losses}</b><span>LOSSES</span></div>
      <div><b>{teams.length}</b><span>ACTIVE ROSTERS</span></div>
    </div>
    <div className="filter-row">
      <label>ROSTER<select value={team} onChange={e => setTeam(e.target.value)}><option value="all">All rosters</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
      <label>RESULT<select value={result} onChange={e => setResult(e.target.value)}><option value="all">All results</option><option value="win">Wins</option><option value="loss">Losses</option></select></label>
    </div>
    <div className="match-list">
      {filtered.map(m => <article className="match-row" key={m.id}>
        <div className="match-meta"><span>{m.event}</span><small>{m.date}</small></div>
        <div className="match-versus"><span>VANGUARD {m.team.toUpperCase()}</span><b>VS</b><span>{m.opponent.toUpperCase()}</span></div>
        <div className="match-score"><b>{m.score}</b><span className={m.result}>{m.result === "win" ? "VICTORY" : "DEFEAT"}</span></div>
        <div className="match-maps">{m.maps.map((map, i) => <span key={i}>{map}</span>)}</div>
        {m.note && <p className="match-note">{m.note}</p>}
      </article>)}
      {filtered.length === 0 && <div className="empty-state">По выбранным фильтрам матчей нет.</div>}
    </div>
    <p className="data-note">Показаны внесённые подтверждённые результаты. Детальная индивидуальная статистика доступна только для матчей, по которым переданы полные данные.</p>
  </div>;
}
