import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  try {
    requireAuth(cookies);
    
    const id = parseInt(params.id || '0');
    if (!id) {
      return new Response(
        JSON.stringify({ error: 'ID tidak valid' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    const body = await request.json();
    const { status, notes } = body;
    
    const updateData: any = {};
    
    if (status) {
      if (!['new', 'contacted', 'follow-up', 'converted', 'closed'].includes(status)) {
        return new Response(
          JSON.stringify({ error: 'Status tidak valid' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      updateData.status = status;
    }
    
    if (notes !== undefined) {
      updateData.notes = notes;
    }
    
    const contact = await prisma.contact.update({
      where: { id },
      data: updateData
    });
    
    return new Response(
      JSON.stringify({ success: true, data: contact }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    console.error('Update contact error:', error);
    return new Response(
      JSON.stringify({ error: 'Terjadi kesalahan server' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
