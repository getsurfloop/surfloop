import Link from "next/link";
export default function Logo({ mark = true }){
  return (
    <Link href="/" className="logo" aria-label="Surfloop">
      {mark && <span className="mark" aria-hidden="true"><svg viewBox="0 0 25 24" fill="none" stroke="#032027" strokeWidth="2.2" strokeLinecap="round"><path d="M3 7c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 4.3-2 6.5 0"/><path d="M3 12c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 4.3-2 6.5 0"/><path d="M3 17c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 4.3-2 6.5 0"/></svg></span>}
      <span>Surfl</span>
      <svg className="loop" viewBox="0 0 120 56" aria-hidden="true"><path d="M60 28 C46 6 12 4 12 28 C12 52 46 50 60 28" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round"/><path d="M60 28 C74 50 108 52 108 28 C108 4 74 6 60 28" fill="none" stroke="var(--wax)" strokeWidth="13" strokeLinecap="round"/></svg>
      <span>p</span>
    </Link>
  );
}
