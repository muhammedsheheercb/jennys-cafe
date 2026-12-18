import { Book } from "@/components/sections/book";
import { Chandeliers } from "@/components/sections/chandeliers";
import { Evenings } from "@/components/sections/evenings";
import { Hero } from "@/components/sections/hero";
import { MenuIndex } from "@/components/sections/menu-index";
import { OfferPopup } from "@/components/sections/offer-popup";
import { PrintedMenu } from "@/components/sections/printed-menu";
import { Room } from "@/components/sections/room";
import { Story } from "@/components/sections/story";
import { Visit } from "@/components/sections/visit";
import { menuGroups } from "@/lib/menu-groups";
import { restaurant } from "@/lib/restaurant";
import { structuredData } from "@/lib/structured-data";

export default function HomePage() {
  return (
    <main className="relative">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD structured data
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Hero restaurant={restaurant} />
      <Chandeliers />
      <Story />
      <PrintedMenu />
      <MenuIndex groups={menuGroups} />
      <Evenings />
      <Room />
      <Visit restaurant={restaurant} />
      <Book restaurant={restaurant} />
      <OfferPopup />
    </main>
  );
}
