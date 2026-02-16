import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export const DELETE: APIRoute = async ({ params, cookies }) => {
  try {
    requireAuth(cookies);
    
    const id = parseInt(params.id || '0');
    if (!id) {
      return new Response(
        JSON.stringify({ error: 'ID tidak valid' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    await prisma.contact.delete({
      where: { id }
    });
    
    return new Response(
      JSON.stringify({ success: true, message: 'Contact berhasil dihapus' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    console.error('Delete contact error:', error);
    return new Response(
      JSON.stringify({ error: 'Terjadi kesalahan server' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
