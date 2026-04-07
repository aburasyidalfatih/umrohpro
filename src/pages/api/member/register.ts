import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { setMemberSession } from '@/lib/memberAuth';
import bcrypt from 'bcrypt';

export const POST: APIRoute = async ({ request, cookies }) => {
  const { name, email, whatsapp, password, plan } = await request.json();

  if (!name || !email || !whatsapp || !password || !plan) {
    return Response.json({ error: 'Semua field wajib diisi' }, { status: 400 });
  }

  const existing = await prisma.member.findUnique({ where: { email } });
  if (existing) return Response.json({ error: 'Email sudah terdaftar' }, { status: 400 });

  const planPrices: Record<string, number> = {
    starter: 1500000,
    professional: 2500000,
    enterprise: 5500000,
  };
  if (!planPrices[plan]) return Response.json({ error: 'Paket tidak valid' }, { status: 400 });

  const hashed = await bcrypt.hash(password, 12);
  const member = await prisma.member.create({ data: { name, email, whatsapp, password: hashed } });

  await prisma.order.create({
    data: {
      memberId: member.id,
      plan,
      amount: planPrices[plan],
      status: 'pending',
    },
  });

  setMemberSession(cookies, member.id);
  return Response.json({ ok: true, redirect: '/member/dashboard' });
};
