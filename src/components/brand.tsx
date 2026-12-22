import Link from "next/link";

export function Logo() {
  return <Link href="/" className="brand"><span className="brand-mark">C<span>•</span></span><span>Campus<span className="brand-accent">Mart</span></span></Link>;
}
