import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import * as readline from 'readline';

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve));
}

async function createAdmin() {
  try {
    console.log('\n=== Create Admin User ===\n');
    
    const username = await question('Username: ');
    const password = await question('Password: ');
    const name = await question('Full Name: ');
    const email = await question('Email: ');
    
    if (!username || !password || !name || !email) {
      console.error('All fields are required!');
      process.exit(1);
    }
    
    const existingAdmin = await prisma.admin.findFirst({
      where: {
        OR: [
          { username },
          { email }
        ]
      }
    });
    
    if (existingAdmin) {
      console.error('Admin with this username or email already exists!');
      process.exit(1);
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const admin = await prisma.admin.create({
      data: {
        username,
        password: hashedPassword,
        name,
        email,
        isActive: true
      }
    });
    
    console.log('\n✓ Admin user created successfully!');
    console.log('\nAdmin Details:');
    console.log(`- ID: ${admin.id}`);
    console.log(`- Username: ${admin.username}`);
    console.log(`- Name: ${admin.name}`);
    console.log(`- Email: ${admin.email}`);
    console.log('\nYou can now login at /admin/login\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    rl.close();
  }
}

createAdmin();
