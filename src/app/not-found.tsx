import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="container empty page-section">
      <p className="eyebrow">A LITTLE DETOUR</p>
      <h1>This page has slipped away.</h1>
      <p>Choose a shop from the Angaadi demo directory.</p>
      <Link className="button" href="/">
        Explore demo shops
      </Link>
    </main>
  );
}
