import type { APIRoute } from 'astro';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const POST: APIRoute = async ({ request, cookies }) => {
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

    const body = await request.json();
    const { clientId, clientSecret, redirectUri } = body;

    if (!clientId || !clientSecret || !redirectUri) {
      return new Response(
        JSON.stringify({ error: 'All fields are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Validate redirect URI format
    try {
      new URL(redirectUri);
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Invalid redirect URI format' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get existing settings or create new
    const existingSettings = await prisma.googleSettings.findFirst({
      orderBy: { id: 'desc' }
    });

    let settings;
    if (existingSettings) {
      // Update existing
      settings = await prisma.googleSettings.update({
        where: { id: existingSettings.id },
        data: {
          clientId: clientId.trim(),
          clientSecret: clientSecret.trim(),
          redirectUri: redirectUri.trim(),
          isConfigured: true
        }
      });
    } else {
      // Create new
      settings = await prisma.googleSettings.create({
        data: {
          clientId: clientId.trim(),
          clientSecret: clientSecret.trim(),
          redirectUri: redirectUri.trim(),
          isConfigured: true
        }
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Google OAuth settings saved successfully',
        settings: {
          id: settings.id,
          isConfigured: settings.isConfigured
        }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Save Google settings error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to save settings. Please try again.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
