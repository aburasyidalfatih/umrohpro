import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_REPO = process.env.GITHUB_REPO || 'aburasyidalfatih/demo-umrohpro';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    requireAuth(cookies);
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { version, changelog, stable, commitSha } = await request.json();

  if (!version || !changelog) {
    return Response.json({ error: 'Version and changelog required' }, { status: 400 });
  }

  // Download ZIP from GitHub
  const ref = commitSha || 'main';
  const zipUrl = `https://api.github.com/repos/${GITHUB_REPO}/zipball/${ref}`;

  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'UmrohPro-Admin',
  };
  if (GITHUB_TOKEN) headers['Authorization'] = `Bearer ${GITHUB_TOKEN}`;

  const response = await fetch(zipUrl, { headers });
  if (!response.ok) {
    return Response.json({ error: `GitHub download failed: ${response.status}` }, { status: 500 });
  }

  // Save ZIP
  const uploadDir = '/www/wwwroot/umrohpro.com/uploads/versions';
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const zipPath = path.join(uploadDir, `umrohpro-${version}.zip`);
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(zipPath, buffer);

  // Create version record
  await prisma.appVersion.create({
    data: { version, changelog, stable: stable ?? false, zipPath },
  });

  // Dismiss pending release
  await prisma.pendingRelease.updateMany({ data: { dismissed: true } });

  return Response.json({ ok: true, message: `Version ${version} created successfully` });
};
