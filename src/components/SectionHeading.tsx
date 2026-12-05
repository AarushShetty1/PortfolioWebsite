import type { SectionId } from "@/content/site";
import { sectionNumber } from "@/lib/format";

/** "01 BIO ———" : number, masked title, and a rule that draws in. */
export function SectionHeading({ id, title }: { id: SectionId; title: string }) {
  return (
    <div className="sh">
      <span className="n">{sectionNumber(id)}</span>
      <h2>
        <span className="mask">
          <span>{title}</span>
        </span>
      </h2>
      <hr />
    </div>
  );
}
