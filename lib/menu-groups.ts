export interface MenuSection {
  id: string;
  name: string;
  count: number;
  dishes: string[];
  href: string;
}

export interface MenuGroup {
  key: "kitchen" | "cold" | "bar";
  label: string;
  line: string;
  photo: string;
  alt: string;
  count: number;
  sections: MenuSection[];
}

/** Snapshot of the reference site's live menu summary (served by its POS). */
export const menuGroups: MenuGroup[] = [
  {
    key: "kitchen",
    label: "The kitchen",
    line: "Breakfasts and brunch, pressed paninis, smash burgers and jackets, all day.",
    photo: "/photos/banquettes.jpg",
    alt: "Marble tables laid along Jenny's teal banquettes",
    count: 100,
    sections: [
      {
        id: "05f5aeef-cbae-442d-90f6-4bdf5a467251",
        name: "Breakfast",
        count: 6,
        dishes: ["Big Breakfast", "Small Breakfast", "American Breakfast"],
        href: "/menu#cat-05f5aeef-cbae-442d-90f6-4bdf5a467251",
      },
      {
        id: "78ed780e-1b1b-4e25-9d9d-425f23965191",
        name: "Brunch",
        count: 11,
        dishes: ["Halloumi Brunch", "Egg Royal", "Shakshuka"],
        href: "/menu#cat-78ed780e-1b1b-4e25-9d9d-425f23965191",
      },
      {
        id: "de28c9b7-80c1-4bfa-bd66-4d68f5e848de",
        name: "Lite Bite",
        count: 5,
        dishes: ["Beans on Toast", "1 Item", "2 Items"],
        href: "/menu#cat-de28c9b7-80c1-4bfa-bd66-4d68f5e848de",
      },
      {
        id: "3b63542d-4790-4fe7-85b2-a4ef3203e503",
        name: "Pita Club Sandwich",
        count: 5,
        dishes: [
          "Chicken Donner Skepasti",
          "Chicken & Bacon Skepasti",
          "Chicken & Halloumi Skepasti",
        ],
        href: "/menu#cat-3b63542d-4790-4fe7-85b2-a4ef3203e503",
      },
      {
        id: "ca7f3329-725c-4d1f-b29e-304f36ee2149",
        name: "Gyros",
        count: 4,
        dishes: [
          "Chicken Donner Gyros",
          "Steak Melt Gyros",
          "Halloumi & Sweet Chilli Gyros",
        ],
        href: "/menu#cat-ca7f3329-725c-4d1f-b29e-304f36ee2149",
      },
      {
        id: "c6e13337-dcbb-41ec-9655-0753c5e1c798",
        name: "Pancakes",
        count: 5,
        dishes: [
          "French Toast with Nutella",
          "French Toast with Bacon",
          "Naughty Nutella",
        ],
        href: "/menu#cat-c6e13337-dcbb-41ec-9655-0753c5e1c798",
      },
      {
        id: "6a746ee7-14dd-442d-ba28-6ce5fd1d266c",
        name: "Omelettes",
        count: 7,
        dishes: [
          "Ham, Spinach & Cherry Tomato Omelette",
          "Mediterranean Omelette",
          "Spinach & Feta Cheese Omelette",
        ],
        href: "/menu#cat-6a746ee7-14dd-442d-ba28-6ce5fd1d266c",
      },
      {
        id: "e6880200-481c-4e84-8ebc-507b8ff2241b",
        name: "Paninis or Toasties",
        count: 12,
        dishes: ["Steak & Mushroom", "Turkish Sausage & Tomato", "Tuna Melt"],
        href: "/menu#cat-e6880200-481c-4e84-8ebc-507b8ff2241b",
      },
      {
        id: "c3b2b8c3-1532-47c5-837b-a5290a3f5750",
        name: "Club Sandwiches",
        count: 5,
        dishes: [
          "Chicken & Turkish Sausage Club",
          "Halloumi & Turkish Sausage Club",
          "Chicken & Halloumi Club",
        ],
        href: "/menu#cat-c3b2b8c3-1532-47c5-837b-a5290a3f5750",
      },
      {
        id: "3d6fb4ab-4783-4227-b2bc-39352829c21b",
        name: "Cold Sandwiches",
        count: 4,
        dishes: [
          "Tuna Mayo Sandwich",
          "Ham Sandwich",
          "Prawn with Marie Rose Sandwich",
        ],
        href: "/menu#cat-3d6fb4ab-4783-4227-b2bc-39352829c21b",
      },
      {
        id: "ae6fa0e4-2140-43de-b37c-89a60a347a44",
        name: "Wraps",
        count: 6,
        dishes: [
          "Chicken Donner Wrap",
          "Chicken & Halloumi Wrap",
          "Turkish Sausage & Halloumi Wrap",
        ],
        href: "/menu#cat-ae6fa0e4-2140-43de-b37c-89a60a347a44",
      },
      {
        id: "180ca9cc-be6c-45bd-b6a5-6bf4bf037bd1",
        name: "Burgers",
        count: 7,
        dishes: [
          "Chef Special Burger",
          "Halloumi & Hummus Burger",
          "Buttermilk Chicken Burger",
        ],
        href: "/menu#cat-180ca9cc-be6c-45bd-b6a5-6bf4bf037bd1",
      },
      {
        id: "4780e54d-e9d9-4d2b-86e0-bd4434218a1e",
        name: "Baked Potatoes",
        count: 5,
        dishes: [
          "Chilli Con Carne & Cheese",
          "Prawns with Marie Rose Sauce",
          "Beans or Cheese",
        ],
        href: "/menu#cat-4780e54d-e9d9-4d2b-86e0-bd4434218a1e",
      },
      {
        id: "5b989330-d31d-48be-99d3-9aaefef697db",
        name: "Salads",
        count: 6,
        dishes: ["Crispy Chicken Caesar Salad", "Tuna Salad", "Greek Salad"],
        href: "/menu#cat-5b989330-d31d-48be-99d3-9aaefef697db",
      },
      {
        id: "df9b69f5-6753-48ce-b31e-b4a4b9053624",
        name: "Kid's Menu",
        count: 7,
        dishes: [
          "Sandwich & Fries",
          "Toasties & Fries",
          "Sausage, Fries & Beans",
        ],
        href: "/menu#cat-df9b69f5-6753-48ce-b31e-b4a4b9053624",
      },
      {
        id: "faf33df3-b024-44e3-8aaf-32992a10216f",
        name: "Sides",
        count: 5,
        dishes: ["Fries", "Truffle Fries", "Salt & Pepper Fries"],
        href: "/menu#cat-faf33df3-b024-44e3-8aaf-32992a10216f",
      },
    ],
  },
  {
    key: "cold",
    label: "Coffee & cold",
    line: "Proper coffee, iced lattes, milkshakes and smoothies, and something sweet.",
    photo: "/photos/sundae.jpg",
    alt: "A strawberry sundae on the marble counter",
    count: 39,
    sections: [
      {
        id: "893697f6-a6a7-48b4-b25d-8b5fb151f689",
        name: "Hot Beverages",
        count: 9,
        dishes: ["Cappuccino", "Flat White", "Matcha Latte"],
        href: "/menu#cat-893697f6-a6a7-48b4-b25d-8b5fb151f689",
      },
      {
        id: "675a079f-59ff-4705-8c37-56fd78797f10",
        name: "Iced Coffee",
        count: 5,
        dishes: ["Ice Caramel Latte", "Biscoff Ice Latte", "Nutella Ice Latte"],
        href: "/menu#cat-675a079f-59ff-4705-8c37-56fd78797f10",
      },
      {
        id: "8114503d-d0e9-4765-b5bb-8fa449323c99",
        name: "House Specials",
        count: 5,
        dishes: ["Luxury Hot Chocolate", "Caramel Latte", "Biscoff Latte"],
        href: "/menu#cat-8114503d-d0e9-4765-b5bb-8fa449323c99",
      },
      {
        id: "28d2e0ba-57ad-448c-8195-e9a28da890a5",
        name: "Brew Bar",
        count: 4,
        dishes: ["Herbal Tea", "English Breakfast Tea", "Earl Grey"],
        href: "/menu#cat-28d2e0ba-57ad-448c-8195-e9a28da890a5",
      },
      {
        id: "d9af6968-0aac-4aa7-8d32-90803de18fbf",
        name: "Soft Drinks",
        count: 6,
        dishes: ["Bottle", "Bottled Water", "Sparkling Water"],
        href: "/menu#cat-d9af6968-0aac-4aa7-8d32-90803de18fbf",
      },
      {
        id: "73ffb191-8052-443e-b028-c07968857e2d",
        name: "Milkshakes",
        count: 6,
        dishes: [
          "Chocolate Milkshake",
          "Strawberry Milkshake",
          "Banana Milkshake",
        ],
        href: "/menu#cat-73ffb191-8052-443e-b028-c07968857e2d",
      },
      {
        id: "8c07938a-8e47-47f2-8b70-488b1712c6ff",
        name: "Smoothies",
        count: 4,
        dishes: [
          "Strawberry & Banana Smoothie",
          "Banana & Mango Smoothie",
          "Mango & Pineapple Smoothie",
        ],
        href: "/menu#cat-8c07938a-8e47-47f2-8b70-488b1712c6ff",
      },
    ],
  },
  {
    key: "bar",
    label: "The bar",
    line: "Wine by the glass, gin, beer on draught and mocktails at the onyx bar.",
    photo: "/photos/bar.jpg",
    alt: "The glowing onyx bar with its gold stools",
    count: 56,
    sections: [
      {
        id: "c29db233-869d-4ebf-a5e3-6c7bc2d97883",
        name: "White Wine",
        count: 5,
        dishes: [
          "Cara Amica Pinot Grigio",
          "Tierra de Estrellas Sauvignon",
          "The Pick Chardonnay",
        ],
        href: "/menu#cat-c29db233-869d-4ebf-a5e3-6c7bc2d97883",
      },
      {
        id: "319d2989-f461-42c6-9de5-511343baebe0",
        name: "Red Wine",
        count: 5,
        dishes: [
          "Tierra de Estrellas Merlot",
          "Ca' del Lago Cabernet Sauvignon",
          "Dry River Shiraz",
        ],
        href: "/menu#cat-319d2989-f461-42c6-9de5-511343baebe0",
      },
      {
        id: "3b69ce48-096e-441d-838c-217526b57758",
        name: "Rose Wine",
        count: 2,
        dishes: [
          "Hilmar Springs Zinfandel Rose",
          "La Deliziosa Pinot Grigio Blush",
        ],
        href: "/menu#cat-3b69ce48-096e-441d-838c-217526b57758",
      },
      {
        id: "d6182d37-ead4-4427-b77b-ecafca28cf71",
        name: "Sparkling",
        count: 2,
        dishes: ["Ca'Belli Prosecco 20cl", "Ca'Belli Prosecco 75cl"],
        href: "/menu#cat-d6182d37-ead4-4427-b77b-ecafca28cf71",
      },
      {
        id: "66727bf6-1802-45cf-b66c-92a728af2c03",
        name: "Draught",
        count: 1,
        dishes: ["Peroni"],
        href: "/menu#cat-66727bf6-1802-45cf-b66c-92a728af2c03",
      },
      {
        id: "5941d98a-d06b-4079-a072-2d6f02dba980",
        name: "Beer & Cider",
        count: 4,
        dishes: ["Efes Draft 500ml", "Corona Extra 330ml", "Moretti 380ml"],
        href: "/menu#cat-5941d98a-d06b-4079-a072-2d6f02dba980",
      },
      {
        id: "b075588b-3a24-4658-b79a-caf9b8e8931b",
        name: "Vodka",
        count: 4,
        dishes: ["Absolut", "Belvedere", "Smirnoff"],
        href: "/menu#cat-b075588b-3a24-4658-b79a-caf9b8e8931b",
      },
      {
        id: "333eb0e9-6e41-485a-91eb-b0f38f07e4bc",
        name: "Rum",
        count: 4,
        dishes: ["Bacardi", "Kraken Spiced", "Captain Morgan Spiced"],
        href: "/menu#cat-333eb0e9-6e41-485a-91eb-b0f38f07e4bc",
      },
      {
        id: "9187b701-05ed-4503-96c9-80ba8212847f",
        name: "Gin",
        count: 10,
        dishes: ["Whitley Neill Raspberry", "Tanqueray", "Bombay Sapphire"],
        href: "/menu#cat-9187b701-05ed-4503-96c9-80ba8212847f",
      },
      {
        id: "349bbe17-4768-46f8-9b60-2d26260d74a5",
        name: "Whiskey",
        count: 4,
        dishes: ["Jameson", "Jim Beam", "Johnnie Walker"],
        href: "/menu#cat-349bbe17-4768-46f8-9b60-2d26260d74a5",
      },
      {
        id: "41f5d068-46cb-4c9d-8e7f-aace8ce953f9",
        name: "Brandy",
        count: 2,
        dishes: ["Courvoisier", "Remy Martin"],
        href: "/menu#cat-41f5d068-46cb-4c9d-8e7f-aace8ce953f9",
      },
      {
        id: "b4088a91-3df2-44af-ab5f-78012477bc00",
        name: "Liqueurs",
        count: 5,
        dishes: ["Limoncello", "Baileys", "Martini"],
        href: "/menu#cat-b4088a91-3df2-44af-ab5f-78012477bc00",
      },
      {
        id: "b197677a-e289-47bd-a913-31c71df9760a",
        name: "Shooters",
        count: 4,
        dishes: ["Tequila", "Tequila Rose", "Jägermeister"],
        href: "/menu#cat-b197677a-e289-47bd-a913-31c71df9760a",
      },
      {
        id: "88b04c16-d32a-44f0-9220-bc73056cd08d",
        name: "Mocktails",
        count: 4,
        dishes: ["Mojito", "Virgin Colada", "Frozen Strawberry"],
        href: "/menu#cat-88b04c16-d32a-44f0-9220-bc73056cd08d",
      },
    ],
  },
];
