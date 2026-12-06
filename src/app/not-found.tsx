import Link from "next/link";
export default function NotFound() {
  const demo = process.env.ANGAADI_HOME === "true";
  return (
    <main id="main" className="container empty page-section">
      <p className="eyebrow">A LITTLE DETOUR</p>
      <h1>This page has slipped away.</h1>
      <p>{demo ? "Choose a shop from the Angaadi demo directory." : "Let’s find you something comfortable instead."}</p>
      <Link className="button" href={demo ? "/angaadi" : "/shop"}>
        {demo ? "Explore demo shops" : "Back to the collection"}
      </Link>
    </main>
  );
}
