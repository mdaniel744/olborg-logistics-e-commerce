import React from "react";
import { Check, LockKeyhole } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/i18n";
import { FILTER_OPTIONS } from "@/lib/catalogResults";

const FILTER_IMAGES = {
  "10ft": "10ft",
  "20ft": "20ft",
  "40ft": "40ft",
  standard: "20ft",
  high_cube: "high-cube",
  open_side: "open-side",
  new: "20ft",
  used: "used",
};

export function filterLabel(group, value, t, lang) {
  if (group === "size") return `${Number.parseInt(value, 10)} ${lang === "de" ? "Fuß" : "ft"}`;
  if (group === "stock") return lang === "de" ? "Auf Lager" : "W magazynie";
  return t(`common.${value}`);
}

export default function FilterChips({ filters, onChange, locked = {}, compact = false }) {
  const { lang, t } = useLang();
  const groups = ["size", "type", "condition"];

  return (
    <div className={compact ? "space-y-6" : "grid grid-cols-[1fr_1.15fr_.8fr] divide-x divide-[#DEDCD6]"}>
      {groups.map((group) => (
        <fieldset key={group} className={compact ? "min-w-0" : "min-w-0 px-4 first:pl-0 last:pr-0"}>
          <legend className="float-left mb-2.5 flex w-full items-center gap-1.5 text-[11px] font-bold uppercase tracking-[.12em] text-[#595C60]">
            {t(`common.${group}`)}
            {locked[group] && <LockKeyhole aria-hidden="true" className="h-3 w-3" />}
          </legend>
          <div className={compact ? "clear-both flex flex-wrap gap-2" : "clear-both grid auto-cols-fr grid-flow-col gap-1.5"}>
            {FILTER_OPTIONS[group].filter((value) => !locked[group] || locked[group] === value).map((value) => {
              const active = filters[group] === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  disabled={Boolean(locked[group])}
                  onClick={() => onChange(group, active ? null : value)}
                  className={`${compact
                    ? "inline-flex min-h-11 items-center gap-1.5 rounded-sm border px-3 text-sm"
                    : "relative flex min-h-[82px] flex-col items-center justify-end rounded-sm border-b-2 px-1 pb-2.5 pt-1 text-center text-xs transition-[transform,background-color] enabled:hover:scale-[1.025] motion-reduce:transform-none"}
                    font-semibold text-[#1A1C1E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A5100] ${active
                      ? "border-[#C58210] bg-[#FFF0D4]"
                      : "border-transparent bg-[#F4F3F0] enabled:hover:bg-[#EEEAE2]"}`}
                >
                  {!compact && (
                    <Image
                      src={`/images/filters/filter-container-${FILTER_IMAGES[value]}.png`}
                      alt=""
                      width={192}
                      height={120}
                      sizes="92px"
                      className="mx-auto mb-1 h-11 w-full max-w-[92px] object-contain"
                    />
                  )}
                  {active && <Check aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 text-[#825200] ${compact ? "" : "absolute right-1 top-1"}`} />}
                  {filterLabel(group, value, t, lang)}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
