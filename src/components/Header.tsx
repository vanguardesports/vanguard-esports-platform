"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigation } from "@/data/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return <header className="header">
    <div className="header-inner">
      <Link href="/" className="brand" onClick={() => setOpen(false)}>
        <span className="brand-mark">V<span>T</span></span>
        <span className="brand-name">VANGUARD<small>ESPORTS</small></span>
      </Link>
      <nav className="desktop-nav">
        {navigation.slice(0, 4).map(item => <Link key={item.href} href={item.href} className={path === item.href ? "active" : ""}>{item.label}</Link>)}
      </nav>
      <button className={`menu-toggle ${open ? "opened" : ""}`} onClick={() => setOpen(!open)} aria-label="Открыть меню" aria-expanded={open}>
        <span></span><span></span>
      </button>
    </div>
    <div className={`menu-panel ${open ? "show" : ""}`}>
      <div className="menu-panel-inner">
        <div className="menu-kicker">EXPLORE VANGUARD</div>
        <div className="menu-links">
          {navigation.map((item, i) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}><span>0{i + 1}</span>{item.label}<b>↗</b></Link>)}
        </div>
        <div className="menu-bottom">MORE THAN A TEAM <span>EST. 2026</span></div>
      </div>
    </div>
  </header>;
}
