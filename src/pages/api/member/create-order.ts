import type { APIRoute } from 'astro';
import { requireMember } from '@/lib/memberAuth';
import { prisma } from '@/lib/db';

const planPrices: Record<string, number> = {
  starter: 1500000,
  professional: 2500000,
  enterprise: 5500000,
};

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const { memberId } = requireMember(cookies);
    const { plan } = await request.json();

    if (!planPrices[plan]) {
      return Response.json({ error: 'Paket tidak valid' }, { status: 400 });
    }

    // Cek tidak ada pending order
    const existing = await prisma.order.findFirst({
      where: { memberId, status: 'pending' },
    });
    if (existing) {
      return Response.json({ error: 'Masih ada invoice yang belum dibayar' }, { status: 400 });
    }

    await prisma.order.create({
      data: { memberId, plan, amount: planPrices[plan], status: 'pending' },
    });

    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
};
