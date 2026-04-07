import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { requireMember } from '@/lib/memberAuth';
import fs from 'fs';
import path from 'path';

export const POST: APIRoute = async ({ request, cookies }) => {
  try { requireMember(cookies); } catch { return Response.json({ error: 'Unauthorized' }, { status: 401 }); }
  const { memberId } = requireMember(cookies);

  const form = await request.formData();
  const orderId = Number(form.get('orderId'));
  const file = form.get('proof') as File;

  if (!file || file.size === 0) return Response.json({ error: 'File wajib diupload' }, { status: 400 });

  const order = await prisma.order.findFirst({ where: { id: orderId, memberId } });
  if (!order) return Response.json({ error: 'Order tidak ditemukan' }, { status: 404 });

  const uploadDir = '/www/wwwroot/umrohpro.com/uploads/proofs';
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const ext = file.name.split('.').pop();
  const filename = `proof-${orderId}-${Date.now()}.${ext}`;
  const filePath = path.join(uploadDir, filename);
  fs.writeFileSync(filePath, Buffer.from(await file.arrayBuffer()));

  await prisma.order.update({ where: { id: orderId }, data: { proofPath: filePath, status: 'pending' } });

  return Response.json({ ok: true, message: 'Bukti pembayaran berhasil diupload' });
};
