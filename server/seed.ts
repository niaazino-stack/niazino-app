import { db } from "./db";
import { categories } from "@shared/schema";
import { sql } from "drizzle-orm";

const initialCategories = [
  {
    name: { en: "Electronics", fa: "الکترونیک" },
    slug: "electronics",
    icon: "monitor",
    order: 1,
  },
  {
    name: { en: "Vehicles", fa: "وسایل نقلیه" },
    slug: "vehicles",
    icon: "car",
    order: 2,
  },
  {
    name: { en: "Real Estate", fa: "املاک" },
    slug: "real-estate",
    icon: "home",
    order: 3,
  },
  {
    name: { en: "Home & Garden", fa: "خانه و باغ" },
    slug: "home-garden",
    icon: "trees",
    order: 4,
  },
  {
    name: { en: "Fashion", fa: "مد و پوشاک" },
    slug: "fashion",
    icon: "shirt",
    order: 5,
  },
  {
    name: { en: "Services", fa: "خدمات" },
    slug: "services",
    icon: "wrench",
    order: 6,
  },
  {
    name: { en: "Jobs", fa: "مشاغل" },
    slug: "jobs",
    icon: "briefcase",
    order: 7,
  },
  {
    name: { en: "Other", fa: "سایر" },
    slug: "other",
    icon: "package",
    order: 8,
  },
];

async function seed() {
  console.log("Seeding categories...");
  
  // Check if categories already exist
  const existingCategories = await db.select().from(categories);
  
  if (existingCategories.length > 0) {
    console.log("Categories already exist. Skipping seed.");
    return;
  }

  // Insert categories
  await db.insert(categories).values(initialCategories);
  
  console.log("Categories seeded successfully!");
}

seed()
  .then(() => {
    console.log("Seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
