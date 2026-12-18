"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TLink } from "@/components/layout/page-transition";
import { MenuIcon, PhoneIcon, PinIcon } from "@/components/ui/icons";
import { useOpen } from "@/lib/hooks";
import { type Restaurant, routes } from "@/lib/restaurant";

/** Mobile bottom dock: appears after the hero, hides over [data-dock-hide]. */
export function Dock({ restaurant }: { restaurant: Restaurant | null }) {
  const raw = usePathname();
  const pathname = raw === "/index" ? "/" : raw;
  const [shown, setShown] = useState(false);
  const open = useOpen(restaurant);
  const phone = restaurant?.phone?.trim();

  useEffect(() => {
    const visible = new Set<Element>();
    const update = () => {
      setShown(
        (pathname !== "/" || window.scrollY > 0.85 * window.innerHeight) &&
          visible.size === 0,
      );
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        update();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    const observe = () => {
      for (const el of document.querySelectorAll("[data-dock-hide]"))
        io.observe(el);
    };
    observe();
    const timer = window.setTimeout(observe, 800);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", update);
    };
  }, [pathname]);

  const live = open.state === "open" || open.state === "closing-soon";
  const tab = shown ? 0 : -1;

  return (
    <div
      className={`fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+10px)] z-40 transition-[transform,opacity] duration-500 ease-out-soft md:hidden ${shown ? "" : "pointer-events-none translate-y-[130%] opacity-0"}`}
      aria-hidden={!shown}
    >
      <div className="card !rounded-[24px] px-2.5 pb-2.5 pt-2">
        {open.word && (
          <p className="flex items-center justify-center gap-2 pb-1.5 text-[12.5px]">
            <span
              className={`bulb !h-[7px] !w-[7px] ${live ? "bulb-live" : "bulb-off"}`}
              aria-hidden
            />
            <span className="font-semibold">{open.word}</span>
            {open.detail && <span className="text-mute">· {open.detail}</span>}
          </p>
        )}
        <div
          className={`grid gap-2 ${phone ? "grid-cols-[1fr_1.35fr_1fr]" : "grid-cols-2"}`}
        >
          {pathname === "/menu" ? (
            <TLink
              href="/#visit"
              tabIndex={tab}
              className="btn btn-line !min-h-12 !px-3 !text-[14px]"
            >
              <PinIcon /> Find us
            </TLink>
          ) : (
            <TLink
              href={routes.menu}
              tabIndex={tab}
              className="btn btn-line !min-h-12 !px-3 !text-[14px]"
            >
              <MenuIcon /> Menu
            </TLink>
          )}
          <TLink
            href={routes.book}
            tabIndex={tab}
            className="btn btn-gold !min-h-12 !px-3 !text-[14px]"
          >
            Book a table
          </TLink>
          {phone && (
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              tabIndex={tab}
              className="btn btn-line !min-h-12 !px-3 !text-[14px]"
            >
              <PhoneIcon /> Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
