import { CHIP, CHIP_ACCENT } from "@/lib/styles";
import type { GearItem } from "@/sanity/types";

const categoryOf = (item: GearItem) => item.category?.trim() || "Other";

/** Plugins as pills under their category, both in the order Sanity gives. */
export default function PluginList({ items }: { items: GearItem[] }) {
  const categories = [...new Set(items.map(categoryOf))];

  return (
    <dl className="divide-y divide-line border-y border-line">
      {categories.map((category) => (
        <div
          key={category}
          className="grid gap-3 py-5 sm:grid-cols-[14rem_1fr] sm:gap-8"
        >
          <dt className="text-sm font-medium text-slate-300">{category}</dt>
          <dd>
            <ul className="flex flex-wrap gap-1.5">
              {items
                .filter((item) => categoryOf(item) === category)
                .map((item) => (
                  <li
                    key={item._id}
                    className={item.featured ? CHIP_ACCENT : CHIP}
                  >
                    {item.name}
                  </li>
                ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
