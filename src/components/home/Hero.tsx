import { site } from "@/content/site";
import { vars } from "@/lib/format";

export function Hero() {
  const { hero } = site;
  return (
    <section className="hero" id="hero" aria-label={hero.label}>
      <div className="hc" id="hc">
        <h1 aria-label={site.name}>
          <span className="mask">
            <span style={vars({ "--d": ".25s" })}>{site.firstName}</span>
          </span>
          <br />
          <span className="mask">
            <span style={vars({ "--d": ".4s" })}>{site.lastName}</span>
          </span>
        </h1>
        <p className="sub m fade" style={vars({ "--d": "1.3s" })}>
          <i />
          {hero.sub}
        </p>
      </div>
      <div className="scrollcue i mut fade halo" style={vars({ "--d": "2.8s" })}>
        <span>{hero.scroll}</span>
        <i />
      </div>
    </section>
  );
}
