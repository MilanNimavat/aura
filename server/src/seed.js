const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Seed Admin
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
    },
  });
  console.log({ admin });

  // Seed Rates
  const rates = [
    { product: 'Cumin Seeds', grade: 'Singapore 99%', price: 3250, change: 2.5, history: JSON.stringify([3100, 3150, 3120, 3200, 3220, 3250]) },
    { product: 'Coriander Seeds', grade: 'Eagle Machine Clean', price: 1100, change: -0.5, history: JSON.stringify([1120, 1115, 1110, 1105, 1100, 1100]) },
    { product: 'Turmeric Finger', grade: 'Salem Double Polished', price: 1550, change: 1.2, history: JSON.stringify([1480, 1500, 1520, 1515, 1530, 1550]) },
    { product: 'Red Chili', grade: 'Teja S17 (Stemless)', price: 2350, change: 0.0, history: JSON.stringify([2350, 2350, 2340, 2360, 2350, 2350]) },
    { product: 'Black Pepper', grade: '550 GL', price: 6100, change: 3.8, history: JSON.stringify([5800, 5900, 5950, 6000, 6050, 6100]) },
    { product: 'Fennel Seeds', grade: 'Singapore 99%', price: 1800, change: -1.2, history: JSON.stringify([1850, 1840, 1820, 1810, 1805, 1800]) },
  ];

  for (const rate of rates) {
    await prisma.globalRate.create({ data: rate });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
