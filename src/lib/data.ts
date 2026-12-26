export const CO = 'Al Madhi Carpentry';
export const PHONE_DISPLAY = '+971 50 597 4922';
export const PHONE_TEL = 'tel:+971505974922';
export const WA_NO = '971505974922';
export const EMAIL = 'almadhicarpentry@yahoo.com';
export const MAPS = 'https://www.google.com/maps/search/?api=1&query=Al+Madhi+Carpentry+Al+Sajaa+Sharjah';
export const INSTAGRAM = 'https://www.instagram.com/almadhicarpentry/';
export const HOURS = 'Mon to Sat, 6 am to 6 pm';
export const IMG = (n: string) => `assets/img/${n}`;

export type ProductKey = 'new' | 'used' | 'heavy' | 'custom' | 'plastic' | 'crates' | 'furniture' | 'shavings';
export type SizeKind = 'pallet' | 'custom' | 'dims' | 'none';
export interface Product {
  name: string;
  unit: string;
  size: SizeKind;
  ht?: boolean;
  opt?: { label: string; list: string[] };
  img: string;
  blurb: string;
  specs: string[];
  group: 'wood' | 'plastic' | 'more';
}

export const PRODUCTS: Record<ProductKey, Product> = {
  new: { name: 'New pallets', unit: 'pallets', size: 'pallet', ht: true, opt: { label: 'Build', list: ['Not sure', 'Light duty', 'Heavy duty'] }, img: 'card-new.webp', blurb: 'Fresh pine, built light or heavy duty.', specs: ['Any size', 'Light or heavy duty'], group: 'wood' },
  used: { name: 'Used pallets', unit: 'pallets', size: 'pallet', ht: true, opt: { label: 'Grade', list: ['Not sure', 'Grade A', 'Grade B', 'Mixed bulk lot'] }, img: 'card-used.webp', blurb: 'Inspected and graded before dispatch.', specs: ['Grade A and B', 'Bulk lots'], group: 'wood' },
  heavy: { name: 'Heavy duty pallets', unit: 'pallets', size: 'pallet', ht: true, img: 'card-heavy.webp', blurb: 'Reinforced for steel, chemicals and machinery.', specs: ['Thicker boards', 'Extra nails'], group: 'wood' },
  custom: { name: 'Custom pallets', unit: 'pallets', size: 'custom', opt: { label: 'Finish', list: ['Standard', 'Export grade (ISPM-15)', 'Food safe', 'Sanded finish'] }, img: 'card-custom.webp', blurb: 'Made to your drawing, photo or sample.', specs: ['Any size', 'ISPM-15 on request'], group: 'wood' },
  plastic: { name: 'Plastic pallets', unit: 'pallets', size: 'pallet', opt: { label: 'Condition', list: ['Either', 'New', 'Used'] }, img: 'card-plastic.webp', blurb: 'Washable and reusable. ISPM-15 not required.', specs: ['New', 'Used'], group: 'plastic' },
  crates: { name: 'Boxes and crates', unit: 'pieces', size: 'dims', ht: true, opt: { label: 'Type', list: ['Not sure', 'Open crate', 'Closed box'] }, img: 'card-crates.webp', blurb: 'Built around the goods they carry.', specs: ['Made to measure'], group: 'more' },
  furniture: { name: 'Pallets for furniture', unit: 'pallets', size: 'pallet', img: 'card-furniture.webp', blurb: 'Sanded pallets for sofas, tables and decor.', specs: ['Sanded'], group: 'more' },
  shavings: { name: 'Wood shavings', unit: 'sacks', size: 'none', opt: { label: 'Use', list: ['Not specified', 'Animal bedding', 'Workshop floors', 'Packing fill', 'Bulk and landscaping'] }, img: 'card-shavings.webp', blurb: 'Clean wood shavings, packed in sacks.', specs: ['11 to 14 kg per sack'], group: 'more' }
};
export const PRODUCT_KEYS = Object.keys(PRODUCTS) as ProductKey[];
export const SKIP = ['Not sure', 'Either', 'Standard', 'Not specified'];

export const SIZES = ['100 × 120 cm', '80 × 100 cm', '80 × 120 cm', '90 × 90 cm', '90 × 110 cm', '100 × 100 cm', '100 × 110 cm', '100 × 130 cm', '100 × 140 cm', '105 × 105 cm', '110 × 110 cm', '110 × 130 cm', '115 × 115 cm', '120 × 100 cm', '120 × 120 cm', '120 × 140 cm', '60 × 80 cm', '40 × 60 cm'];
export const EMIRATES = ['Sharjah', 'Dubai', 'Abu Dhabi', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];
export const DELIVERY = [...EMIRATES, 'Collection from our yard'];
export const HEAT = ['Not needed', 'Required for export', 'Not sure'];
export const SELL_ITEMS = ['Used pallets', 'Timber', 'Offcuts and dunnage', 'Mixed lot'];
export const DELIVERY_TIMES = ['Same or next day', 'Next day', 'About 2 days', 'Same or next day', 'Next day', '1 to 2 days', '1 to 2 days'];

export const NAV = [
  { key: 'index', label: 'Home', href: './' },
  { key: 'products', label: 'Products', href: 'products.html' },
  { key: 'about', label: 'About', href: 'about.html' },
  { key: 'delivery', label: 'Delivery', href: 'delivery.html' },
  { key: 'contact', label: 'Contact', href: 'contact.html' }
];
