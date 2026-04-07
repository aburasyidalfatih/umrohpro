import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import crypto from 'crypto';

const WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET || '';

export const POST: APIRoute = async ({ request }) => {
  // Verify GitHub signature
  const signature = request.headers.get('x-hub-signature-256') || '';
  const body = await request.text();

  if (WEBHOOK_SECRET) {
    const expected = 'sha256=' + crypto.createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');
    if (signature !== expected) {
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }
  }

  const event = request.headers.get('x-github-event');
  if (event !== 'push') {
    return Response.json({ ok: true, skipped: true });
  }

  const payload = JSON.parse(body);
  const branch = payload.ref?.replace('refs/heads/', '');
  const commits = payload.commits || [];
  const pusher = payload.pusher?.name || 'unknown';
  const repoName = payload.repository?.full_name || '';
  const commitSha = payload.after?.substring(0, 7) || '';

  // Only process main/master branch
  if (!['main', 'master'].includes(branch)) {
    return Response.json({ ok: true, skipped: true });
  }

  // Build commit summary
  const commitMessages = commits.map((c: any) => `- ${c.message.split('\n')[0]}`).join('\n');

  // Save pending release notification
  await prisma.pendingRelease.upsert({
    where: { id: 1 },
    update: {
      branch,
      commitSha,
      pusher,
      repoName,
      commitMessages,
      createdAt: new Date(),
      dismissed: false,
    },
    create: {
      id: 1,
      branch,
      commitSha,
      pusher,
      repoName,
      commitMessages,
      dismissed: false,
    },
  });

  return Response.json({ ok: true, message: 'Webhook received' });
};
