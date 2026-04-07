import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { setMemberSession } from '@/lib/memberAuth';
import bcrypt from 'bcrypt';

export const POST: APIRoute = async ({ request, cookies }) => {
  const { email, password } = await request.json();
  const member = await prisma.member.findUnique({ where: { email } });
  if (!member || !(await bcrypt.compare(password, member.password))) {
    return Response.json({ error: 'Email atau password salah' }, { status: 401 });
  }
  setMemberSession(cookies, member.id);
  return Response.json({ ok: true, redirect: '/member/dashboard' });
};
