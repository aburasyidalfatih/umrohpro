import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export const GET: APIRoute = async ({ request }) => {
  // Verify license key + domain
  const key = request.headers.get('X-License-Key');
  const domain = request.headers.get('X-License-Domain');

  if (!key || !domain) {
    return Response.json({ error: 'Missing license credentials' }, { status: 401 });
  }

  const license = await prisma.license.findUnique({ where: { key } });

  if (!license || license.status === 'revoked' || license.domain !== domain) {
    return Response.json({ error: 'Invalid or unauthorized license' }, { status: 403 });
  }

  // Get latest stable version with zip
  const version = await prisma.appVersion.findFirst({
    where: { stable: true, zipPath: { not: null } },
    orderBy: { createdAt: 'desc' },
  });

  if (!version?.zipPath) {
    return Response.json({ error: 'No update package available' }, { status: 404 });
  }

  const zipFile = path.resolve(version.zipPath);
  if (!fs.existsSync(zipFile)) {
    return Response.json({ error: 'Update file not found on server' }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(zipFile);

  return new Response(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="umrohpro-${version.version}.zip"`,
      'Content-Length': fileBuffer.length.toString(),
    },
  });
};
