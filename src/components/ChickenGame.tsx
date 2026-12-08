"use client";
import { useEffect, useState } from "react";
export default function ChickenGame() {
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(30);
  const [playing, setPlaying] = useState(false);
  const [best, setBest] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  useEffect(() => { if (!playing) return; const t = setInterval(() => setSeconds(s => { if (s <= 1) { setPlaying(false); setBest(b => Math.max(b, score)); return 0; } return s - 1; }), 1000); return () => clearInterval(t); }, [playing, score]);
  const start = () => { setScore(0); setSeconds(30); setPlaying(true); setPos({ x: 50, y: 50 }); };
  const catchBird = () => { if (!playing) return; setScore(s => s + 1); setPos({ x: 8 + Math.random() * 84, y: 12 + Math.random() * 72 }); };
  return <div className="game-card">
    <div className="game-head"><div><div className="eyebrow"><i /> VANGUARD ARCADE</div><h3>CATCH THE CHICKEN</h3><p>Проверь реакцию. У тебя 30 секунд.</p></div><div className="game-score"><b>{score}</b><span>SCORE</span></div></div>
    <div className="game-stats"><span>TIME <b>{seconds}s</b></span><span>BEST <b>{best}</b></span></div>
    <div className={`game-field ${playing ? "active" : ""}`}>
      {playing ? <button className="chicken" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} onClick={catchBird} aria-label="Поймать цыплёнка">🐔</button> : <div className="game-overlay"><span>🐔</span><b>{seconds === 0 ? "TIME IS UP" : "READY?"}</b><small>{seconds === 0 ? `Твой результат: ${score}` : "Нажми START, чтобы начать"}</small></div>}
    </div>
    <button className="button button-light game-start" onClick={playing ? () => setPlaying(false) : start}>{playing ? "STOP GAME" : seconds === 0 ? "PLAY AGAIN" : "START GAME"} <span>↗</span></button>
  </div>;
}
