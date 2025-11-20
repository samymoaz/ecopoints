import { db } from './db';
import { materials, storeItems } from '@shared/schema';

async function seed() {
  console.log('Seeding database...');

  // Seed materials
  const materialData = [
    {
      type: 'Plastic',
      pointsPerKg: '5.00',
      description: 'All types of plastic bottles, containers, and packaging materials',
    },
    {
      type: 'Paper',
      pointsPerKg: '3.00',
      description: 'Newspapers, magazines, cardboard, and office paper',
    },
    {
      type: 'Iron/Metal',
      pointsPerKg: '8.00',
      description: 'Scrap metal, iron, aluminum cans, and metal containers',
    },
    {
      type: 'Glass',
      pointsPerKg: '2.50',
      description: 'Glass bottles, jars, and containers',
    },
    {
      type: 'Electronics',
      pointsPerKg: '12.00',
      description: 'Old phones, computers, cables, and electronic devices',
    },
  ];

  for (const material of materialData) {
    await db.insert(materials).values(material).onConflictDoNothing();
  }

  console.log('✅ Materials seeded');

  // Seed store items
  const storeItemData = [
    {
      itemName: 'Eco-Friendly Recycling Bin Set',
      price: 150,
      description: 'Set of 3 color-coded bins for separating plastic, paper, and metal',
      category: 'Bins',
      stock: 50,
    },
    {
      itemName: 'Reusable Shopping Bags (Pack of 5)',
      price: 75,
      description: 'Durable cotton bags for eco-friendly shopping',
      category: 'Accessories',
      stock: 100,
    },
    {
      itemName: 'Stainless Steel Water Bottle',
      price: 120,
      description: '1L insulated water bottle to reduce plastic waste',
      category: 'Accessories',
      stock: 80,
    },
    {
      itemName: 'Composting Kit',
      price: 200,
      description: 'Complete home composting system for organic waste',
      category: 'Tools',
      stock: 30,
    },
    {
      itemName: 'Recycled Paper Notebook Set',
      price: 50,
      description: 'Pack of 3 notebooks made from 100% recycled paper',
      category: 'Stationery',
      stock: 150,
    },
  ];

  for (const item of storeItemData) {
    await db.insert(storeItems).values(item).onConflictDoNothing();
  }

  console.log('✅ Store items seeded');
  console.log('Database seeding completed!');
}

seed().catch(console.error);
