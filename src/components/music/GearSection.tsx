"use client";

import { useState } from "react";
import {
  Laptop,
  Mic2,
  Music,
  Piano,
  Speaker,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import CategoryFilter from "@/components/common/CategoryFilter";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import EmptyState from "@/components/music/EmptyState";
import GearCard from "@/components/music/GearCard";
import GearCarousel from "@/components/music/GearCarousel";
import PluginList from "@/components/music/PluginList";
import type { GearItem } from "@/sanity/types";

interface GearType {
  type: GearItem["type"];
  title: string;
  icon: LucideIcon;
  /** Listed as compact pills instead of image-led cards. */
  isPlugin?: boolean;
}

const GEAR_TYPES: GearType[] = [
  { type: "instrument", title: "Instruments", icon: Music },
  { type: "hardware", title: "Hardware", icon: Mic2 },
  { type: "software", title: "Software", icon: Laptop },
  {
    type: "instrumentPlugin",
    title: "Instrument Plugins",
    icon: Piano,
    isPlugin: true,
  },
  {
    type: "mixingPlugin",
    title: "Mixing Plugins",
    icon: Speaker,
    isPlugin: true,
  },
];

const ALL = "all";

export default function GearSection({ gear }: { gear: GearItem[] }) {
  const [selected, setSelected] = useState<string>(ALL);

  const groups = GEAR_TYPES.map((gearType) => ({
    ...gearType,
    items: gear.filter((item) => item.type === gearType.type),
  })).filter(({ items }) => items.length > 0);

  return (
    <section aria-labelledby="gear-heading">
      <Reveal>
        <SectionHeading title="Gear & Software" id="gear-heading" />
      </Reveal>

      {groups.length > 0 ? (
        <>
          <div className="mt-10">
            <CategoryFilter
              categories={[
                { value: ALL, label: "All", count: gear.length },
                ...groups.map(({ type, title, items }) => ({
                  value: type,
                  label: title,
                  count: items.length,
                })),
              ]}
              selected={selected}
              onSelect={setSelected}
              label="Filter gear by type"
            />
          </div>

          <div className="mt-12 space-y-16">
            {groups
              .filter(({ type }) => selected === ALL || selected === type)
              .map(({ type, title, icon: Icon, isPlugin, items }) => (
                <div key={type}>
                  <div className="mb-6 flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg border border-brand/20 bg-brand/7 text-brand">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <h3 className="text-xl font-semibold tracking-tight text-white">
                      {title}
                    </h3>
                  </div>

                  {isPlugin ? (
                    <PluginList items={items} />
                  ) : selected === ALL ? (
                    <GearCarousel items={items} label={title} />
                  ) : (
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),17rem))] justify-center gap-4">
                      {items.map((item) => (
                        <GearCard key={item._id} item={item} layout="grid" />
                      ))}
                    </ul>
                  )}
                </div>
              ))}
          </div>
        </>
      ) : (
        <EmptyState icon={Wrench} message="Gear showcase coming soon." />
      )}
    </section>
  );
}
