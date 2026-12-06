import Link from "next/link";

export function Brand() {
  return <Link className="a-brand" href="/angaadi" aria-label="Angaadi by BasicBuilds">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/angaadi/icon.png" alt="" width="48" height="48" />
    <span><strong>அங்காடி</strong><small>ANGAADI BY BASICBUILDS</small></span>
  </Link>;
}
