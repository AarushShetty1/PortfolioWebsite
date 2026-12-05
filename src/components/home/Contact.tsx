import { Fragment } from "react";

import { sections, site } from "@/content/site";
import { vars } from "@/lib/format";

/** The dive: the lens grows out of the chrome, you fall through it, and land here. */
export function Contact() {
  const { contact } = site;
  const label = sections.find((s) => s.id === "contact")?.label;
  return (
    <section className="end" id="contact" aria-label={label}>
      <div className="stage" id="stage">
        <p className="figl i" id="figl" aria-hidden="true">
          {contact.figure[0]}
          <br />
          {contact.figure[1]}
        </p>
        <div className="land">
          <div>
            <h2 id="mw" aria-label={contact.heading}>
              {[...contact.heading].map((c, k) => (
                <Fragment key={k}>
                  {c === " " ? (
                    " "
                  ) : (
                    <span style={vars({ "--k": k })} aria-hidden="true">
                      {c}
                    </span>
                  )}
                </Fragment>
              ))}
            </h2>
            <div className="after">
              <div className="mail">
                <span>{site.email}</span>
                <button type="button" id="copy">
                  {contact.copy}
                </button>
              </div>
              <div className="acts">
                <a className="send" href={`mailto:${site.email}`}>
                  {contact.send}
                </a>
                <button className="totop" type="button" id="totop">
                  {contact.top}
                </button>
              </div>
              <div className="soc">
                {site.socials.map((s) => (
                  <a key={s.href} href={s.href}>
                    {s.label}
                  </a>
                ))}
                <span className="copy i">{contact.footer}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
