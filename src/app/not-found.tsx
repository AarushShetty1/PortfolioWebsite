import type { Metadata } from "next";
import Link from "next/link";

import { site } from "@/content/site";

export const metadata: Metadata = {
  title: site.notFound.title,
  robots: { index: false },
};

export default function NotFound() {
  const { notFound } = site;
  return (
    <main className="nf" id="top">
      <p className="m">
        <span style={{ color: "var(--color-accent)" }}>{notFound.code}</span>
      </p>
      <h1>
        {notFound.heading}
        <b>.</b>
      </h1>
      <p className="d">{notFound.body}</p>
      <Link className="btn f" href="/">
        {notFound.home}
      </Link>
    </main>
  );
}
