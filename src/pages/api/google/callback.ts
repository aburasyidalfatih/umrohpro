import type { APIRoute } from 'astro';
import { getTokensFromCode } from '@/lib/google';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export const GET: APIRoute = async ({ request, cookies, redirect }) => {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');
    const error = url.searchParams.get('error');

    if (error) {
      return redirect('/admin/contacts?google_error=' + encodeURIComponent(error));
    }

    if (!code) {
      return redirect('/admin/contacts?google_error=no_code');
    }

    // Get admin session
    const session = getSession(cookies);
    if (!session) {
      return redirect('/admin/login');
    }

    // Exchange code for tokens
    const tokens = await getTokensFromCode(code);

    if (!tokens.access_token) {
      return redirect('/admin/contacts?google_error=no_token');
    }

    // Save tokens to database
    await prisma.admin.update({
      where: { id: session.adminId },
      data: {
        googleAccessToken: tokens.access_token,
        googleRefreshToken: tokens.refresh_token || null,
        googleTokenExpiry: tokens.expiry_date ? new Date(tokens.expiry_date) : null
      }
    });

    return redirect('/admin/contacts?google_connected=true');
  } catch (error) {
    console.error('Google callback error:', error);
    return redirect('/admin/contacts?google_error=callback_failed');
  }
};
