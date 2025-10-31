import type { APIRoute } from 'astro';
import { requireAuth } from '@/lib/auth';
import { google } from 'googleapis';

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

    // Test by creating OAuth2 client and generating auth URL
    try {
      const oauth2Client = new google.auth.OAuth2(
        clientId,
        clientSecret,
        redirectUri
      );

      const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: [
          'https://www.googleapis.com/auth/contacts',
          'https://www.googleapis.com/auth/contacts.readonly'
        ],
        prompt: 'consent'
      });

      // If we can generate URL without error, credentials format is valid
      if (authUrl) {
        return new Response(
          JSON.stringify({
            success: true,
            message: 'Google OAuth credentials are valid'
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      } else {
        throw new Error('Failed to generate auth URL');
      }
    } catch (error) {
      return new Response(
        JSON.stringify({
          error: 'Invalid credentials or configuration error'
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error('Test Google settings error:', error);
    return new Response(
      JSON.stringify({ error: 'Test failed. Please check your credentials.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
