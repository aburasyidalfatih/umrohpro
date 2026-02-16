import type { APIRoute } from 'astro';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const POST: APIRoute = async ({ cookies }) => {
  try {
    // Check authentication
    let adminId: number;
    try {
      const auth = requireAuth(cookies);
      adminId = auth.adminId;
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Remove Google tokens
    await prisma.admin.update({
      where: { id: adminId },
      data: {
        googleAccessToken: null,
        googleRefreshToken: null,
        googleTokenExpiry: null,
        lastGoogleSync: null
      }
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Google account disconnected successfully'
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Google disconnect error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to disconnect Google account' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
