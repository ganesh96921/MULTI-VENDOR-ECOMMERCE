import { Prisma, PrismaClient, ProductStatus, SkuStatus } from '@prisma/client';
import { buildProductImagePrompt } from '../src/modules/product/product.service';

const prisma = new PrismaClient();

interface SeedProduct {
  name: string;
  description: string;
  status: ProductStatus;
  categories: string[];
  skus: Array<{ code: string; price: number; attributes: Prisma.InputJsonObject }>;
}

const CATEGORIES: Array<{ name: string; slug: string; parent?: string }> = [
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Phones', slug: 'phones', parent: 'electronics' },
  { name: 'Laptops', slug: 'laptops', parent: 'electronics' },
  { name: 'Fashion', slug: 'fashion' },
  { name: 'Footwear', slug: 'footwear', parent: 'fashion' },
  { name: 'Home & Kitchen', slug: 'home-kitchen' },
  { name: 'Sports & Outdoors', slug: 'sports-outdoors' },
  { name: 'Books', slug: 'books' },
];

const PRODUCTS: SeedProduct[] = [
  {
    name: 'Aurora X1 Smartphone',
    description: 'Flagship 6.7" OLED smartphone with triple camera system.',
    status: ProductStatus.ACTIVE,
    categories: ['phones'],
    skus: [
      { code: 'AUR-X1-128', price: 699.0, attributes: { storage: '128GB', color: 'Midnight' } },
      { code: 'AUR-X1-256', price: 799.0, attributes: { storage: '256GB', color: 'Midnight' } },
    ],
  },
  {
    name: 'Nimbus Book Pro 14"',
    description: 'Thin-and-light laptop with 14" Retina display and 18h battery.',
    status: ProductStatus.ACTIVE,
    categories: ['laptops'],
    skus: [
      { code: 'NBP-14-512', price: 1499.0, attributes: { storage: '512GB', ram: '16GB' } },
      { code: 'NBP-14-1T', price: 1799.0, attributes: { storage: '1TB', ram: '24GB' } },
    ],
  },
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Over-ear ANC headphones with 40h playback.',
    status: ProductStatus.ACTIVE,
    categories: ['electronics'],
    skus: [
      { code: 'ANC-OVER-BLK', price: 249.0, attributes: { color: 'Black' } },
      { code: 'ANC-OVER-SLV', price: 249.0, attributes: { color: 'Silver' } },
    ],
  },
  {
    name: 'Trailblazer Running Shoes',
    description: 'Lightweight trail running shoes with responsive cushioning.',
    status: ProductStatus.ACTIVE,
    categories: ['footwear', 'sports-outdoors'],
    skus: [
      { code: 'TBR-42', price: 129.0, attributes: { size: '42' } },
      { code: 'TBR-43', price: 129.0, attributes: { size: '43' } },
      { code: 'TBR-44', price: 129.0, attributes: { size: '44' } },
    ],
  },
  {
    name: 'Organic Cotton T-Shirt',
    description: 'Everyday crew-neck tee made from 100% organic cotton.',
    status: ProductStatus.ACTIVE,
    categories: ['fashion'],
    skus: [
      { code: 'OCT-WHT-M', price: 29.5, attributes: { color: 'White', size: 'M' } },
      { code: 'OCT-WHT-L', price: 29.5, attributes: { color: 'White', size: 'L' } },
    ],
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    description: 'Hand-glazed ceramic dripper with matching carafe.',
    status: ProductStatus.ACTIVE,
    categories: ['home-kitchen'],
    skus: [{ code: 'CPO-SET-01', price: 54.0, attributes: { pieces: 2 } }],
  },
  {
    name: 'Stainless Steel Cookware Set',
    description: '10-piece induction-ready stainless steel cookware set.',
    status: ProductStatus.DRAFT,
    categories: ['home-kitchen'],
    skus: [{ code: 'SSC-SET-10', price: 329.0, attributes: { pieces: 10 } }],
  },
  {
    name: 'Yoga Mat Pro',
    description: 'Extra-thick non-slip yoga mat with alignment lines.',
    status: ProductStatus.ACTIVE,
    categories: ['sports-outdoors'],
    skus: [
      { code: 'YMP-6MM', price: 49.0, attributes: { thickness: '6mm', color: 'Teal' } },
      { code: 'YMP-8MM', price: 59.0, attributes: { thickness: '8mm', color: 'Teal' } },
    ],
  },
  {
    name: '4K Action Camera',
    description: 'Waterproof 4K action camera with gyro stabilization.',
    status: ProductStatus.ACTIVE,
    categories: ['electronics'],
    skus: [{ code: '4KC-ACT-01', price: 279.0, attributes: { resolution: '4K60' } }],
  },
  {
    name: 'Standing Desk Converter',
    description: 'Height-adjustable desk converter for home offices.',
    status: ProductStatus.ACTIVE,
    categories: ['home-kitchen'],
    skus: [{ code: 'SDC-01', price: 189.0, attributes: { width: '90cm' } }],
  },
  {
    name: 'Mechanical Keyboard TKL',
    description: 'Tenkeyless mechanical keyboard with hot-swap switches.',
    status: ProductStatus.ACTIVE,
    categories: ['electronics'],
    skus: [
      { code: 'MKB-TKL-RED', price: 109.0, attributes: { switch: 'Red' } },
      { code: 'MKB-TKL-BRN', price: 109.0, attributes: { switch: 'Brown' } },
    ],
  },
  {
    name: 'Smart Home Hub',
    description: 'Central hub for Zigbee and Wi-Fi smart home devices.',
    status: ProductStatus.DRAFT,
    categories: ['electronics'],
    skus: [{ code: 'SHH-HUB-01', price: 89.0, attributes: { protocol: 'Zigbee' } }],
  },
  {
    name: 'Canvas Weekender Bag',
    description: 'Durable waxed-canvas weekender with leather trim.',
    status: ProductStatus.ACTIVE,
    categories: ['fashion'],
    skus: [{ code: 'CWB-OLV', price: 149.0, attributes: { color: 'Olive' } }],
  },
  {
    name: 'Insulated Water Bottle 1L',
    description: 'Double-walled vacuum insulated bottle, 24h cold.',
    status: ProductStatus.ACTIVE,
    categories: ['sports-outdoors'],
    skus: [
      { code: 'IWB-1L-BLK', price: 34.0, attributes: { color: 'Black' } },
      { code: 'IWB-1L-BLU', price: 34.0, attributes: { color: 'Blue' } },
    ],
  },
  {
    name: 'Aromatic Soy Candle Trio',
    description: 'Set of three hand-poured soy wax candles.',
    status: ProductStatus.ARCHIVED,
    categories: ['home-kitchen'],
    skus: [{ code: 'ASC-TRIO-01', price: 42.0, attributes: { pieces: 3 } }],
  },
  {
    name: 'Bluetooth Portable Speaker',
    description: 'Rugged waterproof speaker with 20h battery life.',
    status: ProductStatus.ACTIVE,
    categories: ['electronics'],
    skus: [
      { code: 'BPS-MINI', price: 79.0, attributes: { size: 'Mini' } },
      { code: 'BPS-MAX', price: 149.0, attributes: { size: 'Max' } },
    ],
  },
  {
    name: 'Ergonomic Office Chair',
    description: 'Mesh-back ergonomic chair with adjustable lumbar support.',
    status: ProductStatus.ACTIVE,
    categories: ['home-kitchen'],
    skus: [{ code: 'EOC-ADJ-01', price: 419.0, attributes: { color: 'Graphite' } }],
  },
  {
    name: 'Learning TypeScript',
    description: 'A practical guide to type-safe JavaScript development.',
    status: ProductStatus.ACTIVE,
    categories: ['books'],
    skus: [
      { code: 'BK-TS-PB', price: 39.0, attributes: { format: 'Paperback' } },
      { code: 'BK-TS-EB', price: 25.0, attributes: { format: 'eBook' } },
    ],
  },
  {
    name: 'Designing Data Systems',
    description: 'Deep dive into distributed data architecture patterns.',
    status: ProductStatus.ACTIVE,
    categories: ['books'],
    skus: [{ code: 'BK-DDS-PB', price: 45.0, attributes: { format: 'Paperback' } }],
  },
  {
    name: 'Leather Passport Holder',
    description: 'Full-grain leather travel passport holder.',
    status: ProductStatus.DRAFT,
    categories: ['fashion'],
    skus: [{ code: 'LPH-TAN', price: 39.0, attributes: { color: 'Tan' } }],
  },
  {
    name: 'Resistance Band Set',
    description: 'Five-level resistance band set with door anchor.',
    status: ProductStatus.ACTIVE,
    categories: ['sports-outdoors'],
    skus: [{ code: 'RBS-5LVL', price: 32.0, attributes: { levels: 5 } }],
  },
  {
    name: 'Cast Iron Skillet 12"',
    description: 'Pre-seasoned cast iron skillet for stovetop and oven.',
    status: ProductStatus.ACTIVE,
    categories: ['home-kitchen'],
    skus: [{ code: 'CIS-12IN', price: 59.0, attributes: { size: '12in' } }],
  },
  {
    name: 'Mirrorless Camera Body',
    description: '24MP mirrorless camera body with 5-axis stabilization.',
    status: ProductStatus.ARCHIVED,
    categories: ['electronics'],
    skus: [{ code: 'MMC-BODY-24', price: 1299.0, attributes: { megapixels: 24 } }],
  },
  {
    name: 'Kids Educational Tablet',
    description: 'Rugged 8" tablet preloaded with learning apps.',
    status: ProductStatus.DRAFT,
    categories: ['electronics'],
    skus: [{ code: 'KET-8-64', price: 159.0, attributes: { storage: '64GB' } }],
  },
];

async function main(): Promise<void> {
  const existingProducts = await prisma.product.count();
  if (existingProducts > 0) {
    console.log(`Seed skipped: ${existingProducts} product(s) already present.`);
    return;
  }

  const vendor = await prisma.vendor.upsert({
    where: { email: 'owner@acme-store.test' },
    update: {},
    create: { name: 'Acme Store', email: 'owner@acme-store.test' },
  });

  const categoryBySlug = new Map<string, number>();
  for (const category of CATEGORIES.filter((c) => !c.parent)) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: { name: category.name, slug: category.slug },
    });
    categoryBySlug.set(category.slug, created.id);
  }
  for (const category of CATEGORIES.filter((c) => c.parent)) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: {
        name: category.name,
        slug: category.slug,
        parentId: categoryBySlug.get(category.parent as string),
      },
    });
    categoryBySlug.set(category.slug, created.id);
  }

  for (const product of PRODUCTS) {
    await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: product.name,
        description: product.description,
        imagePrompt: buildProductImagePrompt(product.name, product.description),
        status: product.status,
        categories: {
          connect: product.categories.map((slug) => ({ id: categoryBySlug.get(slug) as number })),
        },
        skus: {
          create: product.skus.map((sku) => ({
            code: sku.code,
            price: sku.price,
            attributes: sku.attributes,
            status: SkuStatus.ACTIVE,
          })),
        },
      },
    });
  }

  console.log(
    `Seed complete: vendor "${vendor.name}" (id=${vendor.id}) with ${PRODUCTS.length} products and ${CATEGORIES.length} categories.`,
  );
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
