"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useState } from "react";
import { TLink } from "@/components/layout/page-transition";
import { Arrow, Logo, PhoneIcon } from "@/components/ui/icons";
import { OpenChip } from "@/components/ui/open-chip";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { type Restaurant, routes, venue } from "@/lib/restaurant";
import { lockScroll } from "@/lib/scroll";

const links = [
  { href: routes.menu, label: "Menu" },
  { href: "/#room", label: "The room" },
  { href: "/#visit", label: "Visit" },
];

const sheetLinks = [
  { href: routes.home, label: "Home" },
  ...links,
  { href: routes.book, label: "Book a table" },
];

export function Nav({ restaurant }: { restaurant: Restaurant | null }) {
  const raw = usePathname();
  const pathname = raw === "/index" ? "/" : raw;
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (pathname === "/") {
        if (y > 0.9 * window.innerHeight && y > last + 2) setHidden(true);
        else if (y < last - 2) setHidden(false);
      } else setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    lockScroll(true);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const phone = restaurant?.phone?.trim();
  const close = () => {
    // Release the scroll lock before the link's own navigation runs, so in-page
    // anchors (e.g. "Book a table" → /#book) can scroll from the open sheet.
    if (open) lockScroll(false);
    setOpen(false);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-out-soft ${hidden && !open ? "-translate-y-full" : ""} ${scrolled || open ? "bg-night-900 shadow-[0_1px_0_var(--line)]" : ""}`}
      >
        <nav
          className="mx-auto flex h-[var(--nav-h)] max-w-[1400px] items-center justify-between gap-4 px-5 md:px-8"
          aria-label="Main"
        >
          <TLink
            href={routes.home}
            aria-label={`${venue.fullName}, home`}
            className="relative z-10 -ml-1 p-1"
            onClick={close}
          >
            <Logo className="h-8 md:h-9" />
          </TLink>
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const current = link.href === pathname;
              return (
                <li key={link.href}>
                  <TLink
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className="group relative inline-flex h-11 items-center px-4 text-[15px] font-medium text-cream/85 transition-colors hover:text-cream"
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-4 bottom-2 h-px origin-left bg-gold transition-transform duration-500 ease-out-soft ${current ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                    />
                  </TLink>
                </li>
              );
            })}
          </ul>
          <div className="relative z-10 flex items-center gap-2 md:gap-4">
            <span
              className={`hidden transition-opacity duration-500 lg:block ${scrolled || pathname !== "/" ? "" : "pointer-events-none opacity-0"}`}
            >
              <OpenChip restaurant={restaurant} className="text-[13px]" />
            </span>
            <TLink
              href={routes.book}
              className="btn btn-gold !min-h-10 !px-4 !text-[14px] md:!min-h-11 md:!px-5"
              onClick={close}
            >
              <span>
                Book<span className="hidden md:inline"> a table</span>
              </span>
            </TLink>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-sheet"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong md:hidden"
            >
              <span className="relative block h-3 w-5" aria-hidden>
                <span
                  className={`absolute inset-x-0 top-0 h-[1.5px] rounded bg-cream transition-transform duration-500 ease-out-soft ${open ? "translate-y-[5.25px] rotate-45" : ""}`}
                />
                <span
                  className={`absolute inset-x-0 bottom-0 h-[1.5px] rounded bg-cream transition-transform duration-500 ease-out-soft ${open ? "-translate-y-[5.25px] -rotate-45" : ""}`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: "circle(0% at calc(100% - 42px) 32px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 42px) 32px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 42px) 32px)" }}
            transition={{ duration: 0.7, ease: EASE_OUT_SOFT }}
            className="sky fixed inset-0 z-40 flex flex-col overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-[calc(var(--nav-h)+28px)] md:hidden"
            style={
              {
                "--l1": "rgb(217 180 98 / 0.18)",
                "--p1": "85% 0%",
                "--l2": "rgb(42 85 216 / 0.22)",
              } as CSSProperties
            }
          >
            <ul className="flex flex-col">
              {sheetLinks.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.8,
                    ease: EASE_OUT_SOFT,
                    delay: 0.12 + 0.06 * i,
                  }}
                  className="border-b border-line"
                >
                  <TLink
                    href={link.href}
                    onClick={close}
                    className="group flex items-center justify-between py-4"
                  >
                    <span
                      className={`display text-[2.6rem] ${link.href === routes.book ? "accent" : ""}`}
                    >
                      {link.label}
                    </span>
                    <Arrow className="text-gold transition-transform duration-500 group-active:translate-x-1" />
                  </TLink>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-auto pt-10"
            >
              <OpenChip restaurant={restaurant} />
              <div className="mt-5 flex flex-wrap gap-3">
                {phone && (
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="btn btn-line"
                  >
                    <PhoneIcon /> Call us
                  </a>
                )}
                <a
                  href={`https://www.instagram.com/${venue.instagram}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-line"
                >
                  Instagram ↗
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
