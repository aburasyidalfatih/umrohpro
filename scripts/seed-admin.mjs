import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating default admin user...');
  
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.admin.create({
    data: {
      username: 'admin',
      password: hashedPassword,
      name: 'Administrator',
      email: 'admin@umrohpro.com',
      isActive: true
    }
  });
  
  console.log('✓ Admin user created successfully!');
  console.log('');
  console.log('Login credentials:');
  console.log('- Username: admin');
  console.log('- Password: admin123');
  console.log('- URL: http://localhost:4321/admin/login');
  console.log('');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
