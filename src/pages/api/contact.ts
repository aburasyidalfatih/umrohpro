import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { name, email, phone, company, message } = body;
    
    if (!name || !email || !phone || !message) {
      return new Response(
        JSON.stringify({ error: 'Semua field wajib diisi kecuali company' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    const contact = await prisma.contact.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        company: company?.trim() || null,
        message: message.trim(),
        status: 'new'
      }
    });
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Terima kasih! Pesan Anda telah diterima. Tim kami akan segera menghubungi Anda.',
        contactId: contact.id
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Contact form error:', error);
    return new Response(
      JSON.stringify({ error: 'Terjadi kesalahan server. Silakan coba lagi.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
