import { PrismaClient } from '@prisma/client';
import { demoCredentials, seedDemoData } from '../src/services/demoSeed.service';

const prisma = new PrismaClient();

const main = async () => {
  const summary = await seedDemoData(prisma);

  console.log('Demo seed complete:', summary);
  console.log('Demo student login:', demoCredentials.studentEmail);
  console.log('Demo admin login:', demoCredentials.adminEmail);
  console.log('Demo password:', demoCredentials.password);
};

main()
  .catch((error) => {
    console.error('Demo seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
