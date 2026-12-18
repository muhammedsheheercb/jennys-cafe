import { TLink } from "@/components/layout/page-transition";
import { Wings } from "@/components/ui/icons";
import { routes } from "@/lib/restaurant";

export default function NotFound() {
  return (
    <main className="sky flex min-h-[90svh] items-center justify-center px-5 pt-[var(--nav-h)] text-center">
      <div>
        <Wings className="mx-auto w-28 opacity-80" />
        <h1 className="display mt-8 text-[clamp(2.6rem,9vw,5rem)]">
          This table’s <em className="accent">not here.</em>
        </h1>
        <p className="lede mx-auto mt-4">
          The page you were after has moved or never was. The menu and a table
          are one tap away.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <TLink href={routes.menu} className="btn btn-gold">
            See the menu
          </TLink>
          <TLink href={routes.home} className="btn btn-line">
            Home
          </TLink>
        </div>
      </div>
    </main>
  );
}
