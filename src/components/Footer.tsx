import Link from "next/link";
export default function Footer() {
  return <footer className="footer">
    <div className="footer-top">
      <div><div className="footer-logo">VT</div><div className="footer-motto">MORE THAN A TEAM</div></div>
      <div className="footer-links"><Link href="/about/">ABOUT</Link><Link href="/rosters/">ROSTERS</Link><Link href="/contacts/">CONTACTS</Link></div>
    </div>
    <div className="footer-bottom"><span>© 2026 VANGUARD ESPORTS</span><span>BUILT FOR COMPETITION.</span></div>
  </footer>;
}
