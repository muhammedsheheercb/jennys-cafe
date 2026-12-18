export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.jennysplace.co.uk/#website",
      url: "https://www.jennysplace.co.uk/",
      name: "Jenny's Café & Bar",
      inLanguage: "en-GB",
      publisher: {
        "@id": "https://www.jennysplace.co.uk/#restaurant",
      },
    },
    {
      "@type": ["Restaurant", "CafeOrCoffeeShop"],
      "@id": "https://www.jennysplace.co.uk/#restaurant",
      name: "Jenny's Café & Bar",
      alternateName: [
        "Jenny's",
        "Jenny's Restaurant, Café & Bar",
        "Jenny's Place",
      ],
      url: "https://www.jennysplace.co.uk/",
      image: [
        "https://www.jennysplace.co.uk/opengraph-image.jpg",
        "https://www.jennysplace.co.uk/photos/real/jennys-front.jpg",
        "https://www.jennysplace.co.uk/photos/real/jennys-room.jpg",
      ],
      logo: "https://www.jennysplace.co.uk/brand/logo.png",
      description:
        "A restaurant, café and bar on Stanley Square in Sale: all-day breakfast and brunch, burgers, proper coffee, wine and Saturday dinners. See the menu or book.",
      servesCuisine: ["Café", "British", "Breakfast", "Brunch", "Coffee"],
      telephone: "+44 7881 020468",
      address: {
        "@type": "PostalAddress",
        streetAddress: "25 Stanley Square",
        addressLocality: "Sale",
        postalCode: "M33 7WZ",
        addressCountry: "GB",
      },
      hasMap: "https://maps.google.com/?cid=7742446766207848706",
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Sunday"],
          opens: "09:00",
          closes: "17:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Friday", "Saturday"],
          opens: "09:00",
          closes: "22:00",
        },
      ],
      hasMenu: "https://www.jennysplace.co.uk/menu",
      acceptsReservations: true,
      potentialAction: [
        {
          "@type": "ReserveAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: "https://www.jennysplace.co.uk/#book",
          },
          name: "Book a table",
        },
      ],
      sameAs: [
        "https://www.instagram.com/jennyscafesale/",
        "https://maps.google.com/?cid=7742446766207848706",
        "https://www.tripadvisor.co.uk/Restaurant_Review-g1022653-d9791585-Reviews-Jenny_s_cafe_bar-Sale_Trafford_Greater_Manchester_England.html",
      ],
    },
  ],
} as const;
