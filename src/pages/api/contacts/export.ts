import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export const GET: APIRoute = async ({ request, cookies }) => {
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

    const url = new URL(request.url);
    const status = url.searchParams.get('status') || 'all';
    const search = url.searchParams.get('search') || '';

    // Build query filters
    const where: any = {};
    
    if (status !== 'all') {
      where.status = status;
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { company: { contains: search } }
      ];
    }

    // Fetch all matching contacts
    const contacts = await prisma.contact.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    // Generate CSV content
    const csvHeaders = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'Travel/Perusahaan',
      'Message',
      'Status',
      'Notes',
      'Created At',
      'Updated At'
    ];

    const csvRows = contacts.map(contact => [
      contact.id,
      escapeCsvField(contact.name),
      escapeCsvField(contact.email),
      escapeCsvField(contact.phone),
      escapeCsvField(contact.company || '-'),
      escapeCsvField(contact.message),
      contact.status,
      escapeCsvField(contact.notes || '-'),
      formatDateTime(contact.createdAt),
      formatDateTime(contact.updatedAt)
    ]);

    // Combine headers and rows
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.join(','))
    ].join('\n');

    // Add UTF-8 BOM for Excel compatibility
    const bom = '\uFEFF';
    const csvWithBom = bom + csvContent;

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `contacts-export-${timestamp}.csv`;

    return new Response(csvWithBom, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache'
      }
    });
  } catch (error) {
    console.error('Export contacts error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to export contacts' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

// Helper function to escape CSV fields
function escapeCsvField(field: string): string {
  if (field == null) return '""';
  
  // Convert to string
  const str = String(field);
  
  // If field contains comma, quote, or newline, wrap in quotes and escape quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  
  return str;
}

// Helper function to format datetime
function formatDateTime(date: Date): string {
  return new Date(date).toLocaleString('id-ID', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}
