import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { requireMember } from '@/lib/memberAuth';

export const POST: APIRoute = async ({ request, cookies }) => {
  try { requireMember(cookies); } catch { return Response.json({ error: 'Unauthorized' }, { status: 401 }); }
  const { memberId } = requireMember(cookies);
  const { subject, message, ticketId } = await request.json();

  if (ticketId) {
    // Reply to existing ticket
    const ticket = await prisma.ticket.findFirst({ where: { id: ticketId, memberId } });
    if (!ticket) return Response.json({ error: 'Ticket not found' }, { status: 404 });
    await prisma.ticketMessage.create({ data: { ticketId, sender: 'member', message } });
    await prisma.ticket.update({ where: { id: ticketId }, data: { status: 'open', updatedAt: new Date() } });
    return Response.json({ ok: true });
  }

  // Create new ticket
  const ticket = await prisma.ticket.create({
    data: {
      memberId,
      subject,
      messages: { create: { sender: 'member', message } },
    },
  });
  return Response.json({ ok: true, ticketId: ticket.id });
};
