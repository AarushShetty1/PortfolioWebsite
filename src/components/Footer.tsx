import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:px-8">
      <div className="meta flex flex-col gap-3 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {site.name} <span aria-hidden="true">·</span> {site.footer.note}
        </p>
        <p>Last updated {site.footer.lastUpdated}</p>
      </div>
    </footer>
  );
}
