import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { verifyPassword, createSession } from '@/lib/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const body = await request.json();
    const { username, password } = body;
    
    if (!username || !password) {
      return new Response(
        JSON.stringify({ error: 'Username dan password wajib diisi' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    const admin = await prisma.admin.findUnique({
      where: { username: username.trim() }
    });
    
    if (!admin || !admin.isActive) {
      return new Response(
        JSON.stringify({ error: 'Username atau password salah' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    const isValidPassword = await verifyPassword(password, admin.password);
    
    if (!isValidPassword) {
      return new Response(
        JSON.stringify({ error: 'Username atau password salah' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    createSession(admin.id, cookies);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Login berhasil',
        admin: {
          id: admin.id,
          username: admin.username,
          name: admin.name,
          email: admin.email
        }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Login error:', error);
    return new Response(
      JSON.stringify({ error: 'Terjadi kesalahan server. Silakan coba lagi.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
