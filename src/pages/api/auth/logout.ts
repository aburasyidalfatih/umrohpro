import type { APIRoute } from 'astro';
import { destroySession } from '@/lib/auth';

export const POST: APIRoute = async ({ cookies }) => {
  try {
    destroySession(cookies);
    
    return new Response(
      JSON.stringify({ success: true, message: 'Logout berhasil' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Logout error:', error);
    return new Response(
      JSON.stringify({ error: 'Terjadi kesalahan server' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
