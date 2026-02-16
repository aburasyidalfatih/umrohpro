import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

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
    const { name, email } = body;
    
    if (!name || !email) {
      return new Response(
        JSON.stringify({ error: 'Name and email are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    // Check if email is already used by another admin
    const existingAdmin = await prisma.admin.findFirst({
      where: { 
        email: email.toLowerCase().trim(),
        NOT: { id: adminId }
      }
    });
    
    if (existingAdmin) {
      return new Response(
        JSON.stringify({ error: 'Email is already in use by another admin' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    // Update profile
    const updatedAdmin = await prisma.admin.update({
      where: { id: adminId },
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim()
      },
      select: {
        id: true,
        username: true,
        name: true,
        email: true
      }
    });
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Profile updated successfully',
        admin: updatedAdmin
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Update profile error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to update profile. Please try again.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
