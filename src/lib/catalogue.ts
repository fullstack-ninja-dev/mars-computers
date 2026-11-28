export const categories = [
  "Processors",
  "Motherboards",
  "Memory",
  "Graphics cards",
  "Storage",
  "Power supplies",
  "Cases",
  "Cooling",
  "Monitors",
  "Keyboards",
  "Mice",
  "Headsets",
] as const;

export type Category = (typeof categories)[number];

export type PublicProduct = {
  slug: string;
  name: string;
  category: string;
  isDemo: boolean;
  model: string;
  availability: "In stock" | "Limited stock" | "Out of stock" | "Enquire";
  description: string;
  specifications: Record<string, string>;
};

// Synthetic examples only. No prices or confidential dealer data belong here.
// Replace this repository with paginated public Supabase queries in the next phase.
const examples: Omit<PublicProduct, "slug" | "availability" | "isDemo">[] = [
  { name: "Orbit six-core processor", category: "Processors", model: "CPU-6", description: "A demo processor for the Mars component catalogue.", specifications: { Cores: "6", Socket: "Demo socket A", Verification: "Synthetic specifications — not a real product" } },
  { name: "Atlas micro-ATX motherboard", category: "Motherboards", model: "MB-MATX", description: "A demo motherboard with structured specification fields.", specifications: { Socket: "Demo socket A", Memory: "DDR5", "Form factor": "Micro-ATX", Verification: "Synthetic specifications — not a compatibility guarantee" } },
  { name: "Nova 32 GB memory kit", category: "Memory", model: "RAM-32", description: "A demo dual-module desktop memory kit.", specifications: { Capacity: "32 GB", Type: "DDR5", Modules: "2", Verification: "Synthetic specifications" } },
  { name: "Eclipse graphics card", category: "Graphics cards", model: "GPU-8", description: "A demo graphics card; real manufacturer data will be added later.", specifications: { Memory: "8 GB", Interface: "PCIe", Verification: "Synthetic specifications" } },
  { name: "Meteor 1 TB NVMe drive", category: "Storage", model: "SSD-1T", description: "A demo solid-state drive for catalogue testing.", specifications: { Capacity: "1 TB", Interface: "NVMe", Verification: "Synthetic specifications" } },
  { name: "Pulsar 650 W power supply", category: "Power supplies", model: "PSU-650", description: "A demo desktop power supply.", specifications: { Power: "650 W", "Form factor": "ATX", Verification: "Synthetic specifications" } },
  { name: "Horizon airflow case", category: "Cases", model: "CASE-A", description: "A demo PC enclosure for the parts catalogue.", specifications: { "Form factor": "Mid tower", Verification: "Synthetic specifications — clearance data pending" } },
  { name: "Aurora tower cooler", category: "Cooling", model: "COOL-A", description: "A demo air cooler with placeholder compatibility information.", specifications: { Type: "Air cooler", Verification: "Synthetic specifications — socket support pending" } },
  { name: "Vista 24-inch monitor", category: "Monitors", model: "MON-24", description: "A synthetic desktop monitor for the peripheral catalogue.", specifications: { Size: "24 inches", Resolution: "1920 × 1080", Verification: "Synthetic specifications" } },
  { name: "Vector mechanical keyboard", category: "Keyboards", model: "KEY-M", description: "A synthetic keyboard for catalogue testing.", specifications: { Connection: "USB", Layout: "Full size", Verification: "Synthetic specifications" } },
  { name: "Comet optical mouse", category: "Mice", model: "MOUSE-O", description: "A synthetic mouse for catalogue testing.", specifications: { Connection: "USB", Sensor: "Optical", Verification: "Synthetic specifications" } },
  { name: "Echo stereo headset", category: "Headsets", model: "HEAD-S", description: "A synthetic headset for catalogue testing.", specifications: { Type: "Over-ear", Microphone: "Included", Verification: "Synthetic specifications" } },
];

export const demoProducts: PublicProduct[] = Array.from({ length: 1200 }, (_, index) => {
  const example = examples[index % examples.length];
  const number = String(index + 1).padStart(4, "0");
  return {
    ...example,
    slug: `demo-part-${number}`,
    isDemo: true,
    name: `${example.name} · ${number}`,
    model: `${example.model}-${number}`,
    availability: index % 7 === 0 ? "Enquire" : index % 5 === 0 ? "Limited stock" : "In stock",
  };
});

export const PAGE_SIZE = 24;

export function searchCatalogue(query: string, category: string, requestedPage: number) {
  const term = query.toLowerCase().trim();
  const matches = demoProducts.filter((product) =>
    (!category || product.category === category) &&
    (!term || `${product.name} ${product.model} ${product.category}`.toLowerCase().includes(term)),
  );
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const normalizedPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const page = Math.min(normalizedPage, pages);
  return {
    products: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: matches.length,
    pages,
    page,
  };
}