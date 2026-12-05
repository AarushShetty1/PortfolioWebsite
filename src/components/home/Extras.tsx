import Image from "next/image";

import { site } from "@/content/site";

/** Pieces the hidden extras use: the peeking avatar, the dive stamp, toasts and bubbles. */
export function Extras() {
  const { extras, bio } = site;
  return (
    <>
      <div className="peek" id="peek" aria-hidden="true">
        <Image src="/avatar/head.webp" alt="" width={391} height={1200} unoptimized />
        <span className="m">{bio.avatar.found}</span>
      </div>
      <div className="stamp" id="stamp" role="status">
        <b className="m">{extras.stamp.title}</b>
        <span className="m" id="stampN" />
        <i className="i">{extras.stamp.note}</i>
      </div>
      <div className="toast m" id="toast" role="status" aria-live="polite" />
      <div className="bubs" id="bubs" aria-hidden="true" />
    </>
  );
}
