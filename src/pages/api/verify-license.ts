import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { key, domain } = await request.json();

    if (!key || !domain) {
      return Response.json({ valid: false, message: 'Key dan domain wajib diisi' }, { status: 400 });
    }

    const license = await prisma.license.findUnique({ where: { key } });

    if (!license) {
      return Response.json({ valid: false, message: 'Lisensi tidak ditemukan' }, { status: 404 });
    }

    if (license.status === 'revoked') {
      return Response.json({ valid: false, message: 'Lisensi telah dicabut' }, { status: 403 });
    }

    // First activation — lock domain
    if (license.status === 'inactive') {
      const expiresAt = license.plan === 'enterprise'
        ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        : license.plan === 'starter'
          ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
          : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // all 1 year update period

      await prisma.license.update({
        where: { key },
        data: { status: 'active', domain, activatedAt: new Date(), expiresAt },
      });

      return Response.json({
        valid: true,
        message: 'Lisensi berhasil diaktifkan',
        plan: license.plan,
        expires_at: expiresAt.toISOString(),
        domain,
      });
    }

    // Already activated — check domain match
    if (license.domain !== domain) {
      return Response.json({
        valid: false,
        message: 'Domain tidak sesuai dengan lisensi. Hubungi admin untuk reset domain.',
      }, { status: 403 });
    }

    const isExpired = license.expiresAt && license.expiresAt < new Date();

    return Response.json({
      valid: true,
      message: isExpired ? 'Lisensi aktif (masa update telah berakhir)' : 'Lisensi aktif',
      plan: license.plan,
      expires_at: license.expiresAt?.toISOString() ?? null,
      update_expired: isExpired,
      domain: license.domain,
    });

  } catch (e) {
    return Response.json({ valid: false, message: 'Server error' }, { status: 500 });
  }
};
