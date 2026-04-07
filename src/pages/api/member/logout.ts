import type { APIRoute } from 'astro';
import { clearMemberSession } from '@/lib/memberAuth';

export const POST: APIRoute = async ({ cookies }) => {
  clearMemberSession(cookies);
  return Response.json({ ok: true });
};
