import { Fragment } from "react";

import { site } from "@/content/site";

/** The band under the hero. Five copies, so the runtime can loop it seamlessly. */
export function Marquee() {
  return (
    <div className="mq" aria-hidden="true">
      <div id="mq">
        {Array.from({ length: 5 }, (_, r) => (
          <Fragment key={r}>
            {site.marquee.map((m) => (
              <Fragment key={m.text}>
                {m.outline ? <em>{m.text}</em> : m.text} <b>≈</b>{" "}
              </Fragment>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
