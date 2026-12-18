"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransitionRouter } from "next-view-transitions";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { scrollToY } from "@/lib/scroll";

type Phase = "idle" | "cover" | "reveal";

const TransitionContext = createContext<{ go: (href: string) => void }>({
  go: () => {},
});

const LABELS: Record<string, string> = { "/": "Jenny's", "/menu": "The menu" };

export const usePageTransition = () => useContext(TransitionContext);

/**
 * The curtain transition from the reference: a gold-lit panel rises over the
 * page with the wings mark, the route changes underneath, then it lifts away.
 * Navigation itself runs through next-view-transitions' router.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const router = useTransitionRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [label, setLabel] = useState("");
  const pending = useRef<string | null>(null);
  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const go = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = href;
        return;
      }
      if (url.pathname === window.location.pathname) {
        if (url.pathname === "/menu" && url.hash) {
          window.location.hash = url.hash;
          return;
        }
        const target = url.hash
          ? document.getElementById(url.hash.slice(1))
          : null;
        const margin =
          (target &&
            Number.parseFloat(getComputedStyle(target).scrollMarginTop)) ||
          0;
        scrollToY(
          target
            ? target.getBoundingClientRect().top + window.scrollY - margin
            : 0,
        );
        if (url.hash) history.replaceState(history.state, "", url.hash);
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      router.prefetch(url.pathname);
      pending.current = url.pathname;
      setLabel(LABELS[url.pathname] ?? "");
      setPhase("cover");
      later(() => router.push(href, { scroll: false }), 720);
      later(() => {
        if (!pending.current) return;
        pending.current = null;
        setPhase("reveal");
        later(() => setPhase("idle"), 900);
      }, 6000);
    },
    [router, later],
  );

  useEffect(() => {
    if (!pending.current || pending.current !== pathname) return;
    pending.current = null;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        setPhase("reveal");
        later(() => setPhase("idle"), 900);
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [pathname, later]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      for (const t of list) clearTimeout(t);
    };
  }, []);

  return (
    <TransitionContext.Provider value={{ go }}>
      {children}
      <div
        className="curtain"
        data-phase={phase}
        aria-hidden={phase === "idle"}
      >
        <div className="curtain-panel" />
        <div className="curtain-mark">
          <span className="curtain-wing curtain-wing-l" />
          <span className="curtain-wing curtain-wing-r" />
        </div>
        <p className="curtain-label display" aria-live="polite">
          {label}
        </p>
      </div>
    </TransitionContext.Provider>
  );
}

/** Link that routes through the curtain transition. */
export function TLink({
  href,
  onClick,
  ...rest
}: ComponentProps<typeof Link> & { href: string }) {
  const { go } = usePageTransition();
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          rest.target === "_blank"
        )
          return;
        e.preventDefault();
        go(href);
      }}
    />
  );
}
