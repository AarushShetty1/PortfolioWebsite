import Image from "next/image";

import { SectionHeading } from "@/components/SectionHeading";
import { site } from "@/content/site";
import { vars } from "@/lib/format";

export function Bio() {
  const { bio } = site;
  return (
    <section className="s" id="bio">
      <SectionHeading id="bio" title={bio.heading} />
      <div className="bio">
        <div className="avw">
          <div className="bmo" id="fig" role="img" aria-label={bio.avatar.label}>
            <div className="figb">
              <Image src="/avatar/body.webp" alt="" width={391} height={1200} draggable={false} unoptimized />
              <div className="fh" id="fh">
                <Image src="/avatar/head.webp" alt="" width={391} height={1200} draggable={false} unoptimized />
                <i className="lid l" />
                <i className="lid r" />
              </div>
            </div>
            <i className="fsh" />
          </div>
          <div className="bub m" id="bub" aria-hidden="true">
            {bio.avatar.hello}
          </div>
          <div className="flr" aria-hidden="true" />
          <p className="avcap m mut" aria-hidden="true">
            <span>{bio.avatar.caption}</span>
            <span>{bio.avatar.scale}</span>
          </p>
        </div>
        <div className="biocard rv" style={vars({ "--d": ".1s" })}>
          {bio.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="tools m">{bio.tools}</p>
        </div>
      </div>
    </section>
  );
}
