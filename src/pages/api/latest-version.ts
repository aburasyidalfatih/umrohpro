import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';

export const GET: APIRoute = async () => {
  const latest = await prisma.appVersion.findFirst({
    where: { stable: true },
    orderBy: { createdAt: 'desc' },
    select: { version: true, changelog: true, createdAt: true },
  });

  if (!latest) {
    return Response.json({ version: '1.0.0', changelog: '', available: false });
  }

  return Response.json({
    version: latest.version,
    changelog: latest.changelog,
    released_at: latest.createdAt.toISOString(),
    available: true,
  });
};
