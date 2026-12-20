import type { ProductKey } from './data';

export interface ProductPage {
  key: ProductKey; slug: string; nav: string; kick: string; title: string; lead: string;
  img: string; alt: string; feats: [string, string][]; featsTitle: string; note?: string;
  metaTitle: string; metaDesc: string;
}

/* every product has its own page */
export const PRODUCT_PAGES: ProductPage[] = [
  {
    key: 'new', slug: 'new-pallets', nav: 'New pallets', kick: 'Wooden pallets', title: 'New pallets, built fresh',
    lead: 'Cut and nailed from fresh pine in our own yard, in standard, euro (80 × 120 cm) and custom sizes. Every load of timber is checked for moisture and rot before it reaches the saw.',
    img: 'card-new.webp', alt: 'Stacks of new wooden pallets in our yard', featsTitle: 'Choose the build',
    feats: [['Light duty', 'The lighter build, easy to move by hand. For food, retail and pharma.'], ['Heavy duty', 'Thicker boards and extra nails where the weight sits.'], ['100 × 120 cm in stock', 'Our most requested size, kept in the yard for urgent orders.'], ['Heat treated for export', 'ISPM-15 heat treatment and stamp on request. Tell us the destination country.']],
    metaTitle: 'New Wooden Pallets in Sharjah | Al Madhi Carpentry', metaDesc: 'New pine pallets made in Al Sajaa, Sharjah. Light or heavy duty, any size, 100 × 120 cm in stock, ISPM-15 heat treatment on request.'
  },
  {
    key: 'used', slug: 'used-pallets', nav: 'Used pallets', kick: 'Wooden pallets', title: 'Used pallets, sorted by grade',
    lead: 'Second-hand pallets checked for broken boards and loose blocks, then graded so you only pay for the condition you need. Sold by the piece or by the lot.',
    img: 'card-used.webp', alt: 'Stacks of used wooden pallets', featsTitle: 'Our grades',
    feats: [['Grade A', 'Sound, with only light wear. For in-plant use and one-way export.'], ['Grade B', 'Our lowest price. Weathered, but holds together for storage and short trips.'], ['Mixed bulk lot', 'Assorted sizes in usable condition, sold by the lot.']],
    metaTitle: 'Used Pallets in Sharjah, Graded A and B | Al Madhi Carpentry', metaDesc: 'Used wooden pallets in Sharjah, inspected and graded. Grade A, Grade B and mixed bulk lots, sold by the piece or by the lot.'
  },
  {
    key: 'heavy', slug: 'heavy-duty-pallets', nav: 'Heavy duty', kick: 'Wooden pallets', title: 'Heavy duty, for the heaviest loads',
    lead: 'For steel, chemicals and machinery, where a standard pallet bends. Tell us the weight and how it is lifted, and we set the build to suit.',
    img: 'card-heavy.webp', alt: 'Heavy duty wooden pallets in a warehouse', featsTitle: 'What makes it stronger',
    feats: [['Thicker deck boards', 'So the top does not bow under a heavy point load.'], ['Extra nails', 'Placed where the weight sits, not spread evenly.'], ['Stronger blocks', 'A denser block pattern, so the base holds under a forklift.']],
    metaTitle: 'Heavy Duty Wooden Pallets in Sharjah | Al Madhi Carpentry', metaDesc: 'Heavy duty pallets for steel, chemicals and machinery. Thicker boards, extra nails and stronger blocks, built to the load.'
  },
  {
    key: 'plastic', slug: 'plastic-pallets', nav: 'Plastic', kick: 'Plastic pallets', title: 'Plastic pallets, new and used',
    lead: 'Moulded pallets that do not soak up water, rot or splinter. Plastic is not always the better choice, so tell us the job and we will say honestly which fits.',
    img: 'card-plastic.webp', alt: 'Plastic pallets loaded on a truck', featsTitle: 'Where plastic fits',
    feats: [['Food and pharma', 'No splinters or absorbed smells. Easy to wash or steam clean.'], ['Simple export', 'Plastic does not need ISPM-15 heat treatment.'], ['Used stock', 'Checked for cracks, washed and sorted by size before sale.']],
    metaTitle: 'Plastic Pallets in Sharjah, New & Used | Al Madhi Carpentry', metaDesc: 'New and used plastic pallets in Sharjah. Washable, no splinters, no ISPM-15 needed for export.'
  },
  {
    key: 'crates', slug: 'boxes-and-crates', nav: 'Crates', kick: 'More from the yard', title: 'Boxes and crates, built around your goods',
    lead: 'Closed wooden boxes and open export crates made to fit the item going inside. Send us its size, its weight and how it will be lifted.',
    img: 'card-crates.webp', alt: 'Wooden boxes and crates', featsTitle: 'What we build',
    feats: [['Machinery and equipment', 'Open or closed crates with bracing at the lift points.'], ['Fragile and glass goods', 'Fully closed boxes with padding inside.'], ['Palletised export', 'A crate built onto one of our pallets, so it moves as one unit.']],
    metaTitle: 'Wooden Boxes & Export Crates in Sharjah | Al Madhi Carpentry', metaDesc: 'Closed wooden boxes and open export crates made to measure in Sharjah, for machinery, fragile goods and palletised export.'
  },
  {
    key: 'furniture', slug: 'furniture-pallets', nav: 'Furniture', kick: 'More from the yard', title: 'Pallets for furniture and decor',
    lead: 'The same strong pallet, sanded smooth and checked for splinters and loose nails. Ready to stain, paint or leave raw.',
    img: 'card-furniture.webp', alt: 'Outdoor sofa made from pallets', featsTitle: 'Popular uses',
    feats: [['Tables and sofas', 'Sanded decks for indoor furniture.'], ['Garden and balcony', 'Benches, planters and outdoor seating.'], ['Decor and display', 'Shop displays, weddings and events.']],
    metaTitle: 'Sanded Pallets for Furniture and Decor | Al Madhi Carpentry', metaDesc: 'Sanded wooden pallets for sofas, tables, garden seating and displays, checked for splinters and loose nails.'
  },
  {
    key: 'shavings', slug: 'wood-shavings', nav: 'Wood shavings', kick: 'Wood shavings, since October 2025', title: 'Wood shavings, loose in sacks',
    lead: 'Clean, dry chips from our own saws. Not pressed into blocks, just loose shavings in sacks of about 11 to 14 kg. Nothing painted or treated goes in.',
    img: 'card-shavings.webp', alt: 'Sacks of wood shavings', featsTitle: 'What it is used for',
    feats: [['Animal bedding', 'Stables, poultry houses and small animals.'], ['Workshop floors', 'Soaks up oil, coolant and water. Spread it, then sweep it up.'], ['Packing fill', 'Cushioning for glassware, ceramics and machine parts.'], ['Bulk and landscaping', 'By the truckload for mulch, compost and site use.']],
    metaTitle: 'Wood Shavings in Sacks, Sharjah | Al Madhi Carpentry', metaDesc: 'Clean, dry wood shavings in sacks of about 11 to 14 kg, for animal bedding, workshop floors, packing and bulk use.'
  }
];
export const PAGE_BY_KEY = Object.fromEntries(PRODUCT_PAGES.map(p => [p.key, p])) as Record<string, ProductPage>;
export const productHref = (k: ProductKey) => (k === 'custom' ? 'custom-pallets.html' : `${PAGE_BY_KEY[k].slug}.html`);
