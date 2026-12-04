import Link from "next/link";
import type { ReactNode } from "react";

type ArrowLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

/**
 * Text link with a trailing arrow that slides on hover/focus.
 * External links open in a new tab and say so to screen readers.
 */
export function ArrowLink({ href, children, className = "" }: ArrowLinkProps) {
  const external = /^https?:\/\//.test(href);
  // Internal page routes ("/", "/about") use Next's <Link>; anchors, mailto, and external URLs use <a>.
  const Tag = href.startsWith("/") ? Link : "a";

  return (
    <Tag
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`group inline-flex items-center gap-2 font-mono text-[0.78rem] uppercase tracking-[0.12em] text-fg transition-colors duration-300 hover:text-accent focus-visible:text-accent ${className}`}
    >
      <span className="border-b border-line pb-0.5 transition-colors duration-300 group-hover:border-accent">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="transition-transform duration-300 ease-out group-hover:translate-x-1 group-focus-visible:translate-x-1"
      >
        →
      </span>
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </Tag>
  );
}
