import type { APIRoute } from 'astro';
import { requireMember } from '@/lib/memberAuth';
import { prisma } from '@/lib/db';
import fs from 'fs';

export const GET: APIRoute = async ({ params, cookies }) => {
  try { requireMember(cookies); } catch { return new Response('Unauthorized', { status: 401 }); }
  const { memberId } = requireMember(cookies);

  // Check has paid order
  const order = await prisma.order.findFirst({ where: { memberId, status: 'paid' } });
  if (!order) return new Response('No active license', { status: 403 });

  const type = params.type;
  const files: Record<string, { path: string; name: string; mime: string }> = {
    'cpanel': { path: '/www/wwwroot/umrohpro.com/public/installers/install.php', name: 'install.php', mime: 'application/x-php' },
    'vps': { path: '/www/wwwroot/umrohpro.com/public/installers/install-vps.sh', name: 'install-vps.sh', mime: 'text/x-sh' },
  };

  const file = files[type as string];
  if (!file || !fs.existsSync(file.path)) return new Response('File not found', { status: 404 });

  const content = fs.readFileSync(file.path);
  return new Response(content, {
    headers: {
      'Content-Type': file.mime,
      'Content-Disposition': `attachment; filename="${file.name}"`,
    },
  });
};
