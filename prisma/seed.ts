import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      name: 'Administrator',
      email: 'admin@umrohpro.com',
      isActive: true
    }
  });

  console.log('✅ Admin user created/updated:');
  console.log('   Username: admin');
  console.log('   Password: admin123');
  console.log('   Email:', admin.email);
  console.log('');
  console.log('⚠️  IMPORTANT: Please change the default password after first login!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
