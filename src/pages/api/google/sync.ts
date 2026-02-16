import type { APIRoute } from 'astro';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { syncContactsToGoogle } from '@/lib/google';

export const POST: APIRoute = async ({ request, cookies }) => {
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

    const body = await request.json();
    const { contactIds } = body;

    // Check if Google is connected
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: { googleAccessToken: true }
    });

    if (!admin?.googleAccessToken) {
      return new Response(
        JSON.stringify({ error: 'Google account not connected. Please connect your Google account first.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get contacts to sync
    let contacts;
    if (contactIds && Array.isArray(contactIds) && contactIds.length > 0) {
      // Sync specific contacts
      contacts = await prisma.contact.findMany({
        where: { id: { in: contactIds } },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          company: true
        }
      });
    } else {
      // Sync all contacts
      contacts = await prisma.contact.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          company: true
        }
      });
    }

    if (contacts.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No contacts to sync' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Sync to Google Contacts
    const results = await syncContactsToGoogle(adminId, contacts);

    // Update last sync time
    await prisma.admin.update({
      where: { id: adminId },
      data: { lastGoogleSync: new Date() }
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully synced ${results.success} contacts to Google Contacts`,
        results: {
          total: contacts.length,
          success: results.success,
          failed: results.failed,
          errors: results.errors.slice(0, 5) // Only return first 5 errors
        }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Google sync error:', error);
    
    let errorMessage = 'Failed to sync contacts to Google';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
