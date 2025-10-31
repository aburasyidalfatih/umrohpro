import type { APIRoute } from 'astro';
import { requireAuth } from '@/lib/auth';
import { getAuthUrl } from '@/lib/google';

export const GET: APIRoute = async ({ cookies }) => {
  try {
    // Check authentication
    try {
      requireAuth(cookies);
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Generate Google OAuth URL
    const authUrl = await getAuthUrl();

    return new Response(
      JSON.stringify({ authUrl }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Google auth error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate auth URL' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
