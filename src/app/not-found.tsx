import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="container empty page-section">
      <p className="eyebrow">A LITTLE DETOUR</p>
      <h1>This page has slipped away.</h1>
      <p>Let’s find you something comfortable instead.</p>
      <Link className="button" href="/shop">
        Back to the collection
      </Link>
    </main>
  );
}
