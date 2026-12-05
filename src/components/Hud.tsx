import { sections, site } from "@/content/site";
import { pad } from "@/lib/format";

/** The fixed interface around the page: logo, section nav, sound, clock, depth gauge. */
export function Hud() {
  const { hud } = site;
  return (
    <>
      <header className="hud top">
        <a className="logo" href="#top" aria-label={site.name}>
          A<b>.</b>S
        </a>
        <nav className="nv m" aria-label={hud.navLabel}>
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.label}
            </a>
          ))}
        </nav>
        <div className="tr m halo">
          <button type="button" className="snd" id="snd" aria-pressed="false" title={hud.soundTitle}>
            <i className="eq" aria-hidden="true">
              <b />
              <b />
              <b />
              <b />
            </i>
            <span>{hud.soundOff}</span>
          </button>
          <button type="button" id="clk" aria-label={hud.clockLabel}>
            {`${hud.clockPrefix} --:--:--`}
          </button>
        </div>
      </header>
      <div className="hud rail m halo" aria-hidden="true" id="rail">
        <span className="dp" id="dp">
          {hud.depth}
          <b id="dpv">{`0000 ${hud.depthUnit}`}</b>
        </span>
        {Array.from({ length: 31 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="hud bl m mut halo" aria-hidden="true">
        {`${hud.place} · `}
        <span id="todl">{site.ocean.day.label}</span>
        {` · ${hud.water}`}
      </div>
      <div className="hud br m mut halo" aria-hidden="true" id="sect">
        {`00 / ${pad(sections.length - 1)} — ${hud.index}`}
      </div>
    </>
  );
}
