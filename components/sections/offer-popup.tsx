"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { TLink } from "@/components/layout/page-transition";
import { happyHourOn } from "@/lib/happy-hour";
import { useNow } from "@/lib/hooks";
import { happyHour } from "@/lib/restaurant";

const STORAGE_KEY = "jennys-offer-popup";

function remember() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {}
}

/** Happy-hour toast: slides in after a moment, stands aside for the printed menu. */
export function OfferPopup() {
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const router = useRouter();
  const now = useNow();
  const [shown, setShown] = useState(false);
  const home = pathname === "/";

  useEffect(() => {
    if (!happyHour.running) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {}
    let timer: number | undefined;
    let done = false;
    const menuInView = () => {
      const el = document.getElementById("printed-menu");
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top < 0.85 * window.innerHeight && r.bottom > 0;
    };
    const check = () => {
      if (done) return;
      if (home && menuInView()) {
        done = true;
        window.clearTimeout(timer);
        setShown(false);
        return;
      }
      if (
        (home || window.scrollY > 0.4 * window.innerHeight) &&
        timer === undefined
      )
        timer = window.setTimeout(() => setShown(true), home ? 1800 : 600);
    };
    window.addEventListener("scroll", check, { passive: true });
    check();
    return () => {
      window.removeEventListener("scroll", check);
      window.clearTimeout(timer);
    };
  }, [home]);

  const dismiss = useCallback(() => {
    remember();
    setShown(false);
  }, []);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown, dismiss]);

  if (!happyHour.running) return null;
  const on = happyHourOn(now);

  return (
    <AnimatePresence>
      {shown && (
        <motion.aside
          role="dialog"
          aria-label="Happy hour offer"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          className="fixed inset-x-3 top-[calc(var(--nav-h)+8px)] z-[60] md:inset-x-auto md:bottom-6 md:right-6 md:top-auto md:w-[350px]"
        >
          <div
            className="flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-1.5 shadow-[0_20px_50px_-18px_rgb(0_0_0/0.9),0_0_0_1px_rgb(var(--gold-rgb)/0.4)]"
            style={{
              background:
                "radial-gradient(60% 120% at 0% 50%, rgb(var(--gold-rgb) / 0.14), transparent 70%), linear-gradient(180deg, var(--night-850), var(--night-950))",
            }}
          >
            <button
              type="button"
              onClick={() => {
                remember();
                setShown(false);
                if (home)
                  window.dispatchEvent(
                    new CustomEvent("jennys:open-print", {
                      detail: happyHour.printPage,
                    }),
                  );
                else router.push("/#happy-hour");
              }}
              aria-label="Open the happy-hour page of the menu"
              className="relative h-11 w-11 shrink-0 overflow-clip rounded-full ring-1 ring-gold/50"
            >
              <Image
                src="/photos/menu-print/page-2.jpg"
                alt=""
                fill
                sizes="48px"
                className="object-cover object-[50%_40%]"
              />
            </button>
            <p className="min-w-0 flex-1 leading-tight">
              <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-300">
                <span
                  aria-hidden
                  className={`h-1.5 w-1.5 shrink-0 rounded-full bg-gold ${on ? "animate-pulse" : ""}`}
                />
                <span className="truncate">
                  {on ? (
                    "Happy hour · on now"
                  ) : (
                    <>
                      <span className="md:hidden">Lunch happy hour</span>
                      <span className="hidden md:inline">
                        Happy hour lunch deal
                      </span>
                    </>
                  )}
                </span>
              </span>
              <span className="mt-0.5 block truncate font-display text-[16px]">
                <span className="italic text-gold-300">
                  {happyHour.discount}
                </span>{" "}
                off drinks
                <span className="hidden md:inline"> with lunch</span>
              </span>
            </p>
            <TLink
              href="/#happy-hour"
              onClick={dismiss}
              className="btn btn-gold !min-h-9 shrink-0 !px-3.5 !text-[13px]"
            >
              See
            </TLink>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-cream/70 transition-colors hover:text-gold-300"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
