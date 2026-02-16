import { google } from 'googleapis';
import { prisma } from './db';

const SCOPES = [
  'https://www.googleapis.com/auth/contacts',
  'https://www.googleapis.com/auth/contacts.readonly'
];

export async function getGoogleSettings() {
  let settings = await prisma.googleSettings.findFirst({
    orderBy: { id: 'desc' }
  });

  // If no settings in database, create default from env (if exists)
  if (!settings) {
    const envClientId = import.meta.env.GOOGLE_CLIENT_ID;
    const envClientSecret = import.meta.env.GOOGLE_CLIENT_SECRET;
    const envRedirectUri = import.meta.env.GOOGLE_REDIRECT_URI;

    if (envClientId && envClientSecret && envRedirectUri) {
      settings = await prisma.googleSettings.create({
        data: {
          clientId: envClientId,
          clientSecret: envClientSecret,
          redirectUri: envRedirectUri,
          isConfigured: true
        }
      });
    }
  }

  return settings;
}

export async function getOAuth2Client() {
  const settings = await getGoogleSettings();

  if (!settings?.clientId || !settings?.clientSecret || !settings?.redirectUri) {
    throw new Error('Google OAuth credentials not configured. Please configure in Settings.');
  }

  return new google.auth.OAuth2(
    settings.clientId,
    settings.clientSecret,
    settings.redirectUri
  );
}

export async function getAuthUrl() {
  const oauth2Client = await getOAuth2Client();
  
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent'
  });
}

export async function getTokensFromCode(code: string) {
  const oauth2Client = await getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

export async function refreshAccessToken(refreshToken: string) {
  const oauth2Client = await getOAuth2Client();
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  
  const { credentials } = await oauth2Client.refreshAccessToken();
  return credentials;
}

export async function getGoogleContacts(adminId: number) {
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: {
      googleAccessToken: true,
      googleRefreshToken: true,
      googleTokenExpiry: true
    }
  });

  if (!admin?.googleAccessToken) {
    throw new Error('Google account not connected');
  }

  const oauth2Client = await getOAuth2Client();
  
  // Check if token expired and refresh if needed
  if (admin.googleTokenExpiry && new Date() >= new Date(admin.googleTokenExpiry)) {
    if (!admin.googleRefreshToken) {
      throw new Error('Refresh token not available. Please reconnect Google account.');
    }
    
    const newTokens = await refreshAccessToken(admin.googleRefreshToken);
    
    // Update tokens in database
    await prisma.admin.update({
      where: { id: adminId },
      data: {
        googleAccessToken: newTokens.access_token,
        googleTokenExpiry: newTokens.expiry_date ? new Date(newTokens.expiry_date) : null
      }
    });
    
    oauth2Client.setCredentials(newTokens);
  } else {
    oauth2Client.setCredentials({
      access_token: admin.googleAccessToken,
      refresh_token: admin.googleRefreshToken
    });
  }

  const people = google.people({ version: 'v1', auth: oauth2Client });
  
  const response = await people.people.connections.list({
    resourceName: 'people/me',
    pageSize: 1000,
    personFields: 'names,emailAddresses,phoneNumbers,organizations'
  });

  return response.data.connections || [];
}

export async function syncContactsToGoogle(adminId: number, contacts: any[]) {
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: {
      googleAccessToken: true,
      googleRefreshToken: true,
      googleTokenExpiry: true
    }
  });

  if (!admin?.googleAccessToken) {
    throw new Error('Google account not connected');
  }

  const oauth2Client = await getOAuth2Client();
  
  // Check if token expired and refresh if needed
  if (admin.googleTokenExpiry && new Date() >= new Date(admin.googleTokenExpiry)) {
    if (!admin.googleRefreshToken) {
      throw new Error('Refresh token not available');
    }
    
    const newTokens = await refreshAccessToken(admin.googleRefreshToken);
    
    await prisma.admin.update({
      where: { id: adminId },
      data: {
        googleAccessToken: newTokens.access_token,
        googleTokenExpiry: newTokens.expiry_date ? new Date(newTokens.expiry_date) : null
      }
    });
    
    oauth2Client.setCredentials(newTokens);
  } else {
    oauth2Client.setCredentials({
      access_token: admin.googleAccessToken,
      refresh_token: admin.googleRefreshToken
    });
  }

  const people = google.people({ version: 'v1', auth: oauth2Client });
  
  const results = {
    success: 0,
    failed: 0,
    errors: [] as string[]
  };

  for (const contact of contacts) {
    try {
      const contactResource = {
        names: [{ givenName: contact.name }],
        emailAddresses: [{ value: contact.email }],
        phoneNumbers: [{ value: contact.phone }]
      };

      if (contact.company) {
        (contactResource as any).organizations = [{ name: contact.company }];
      }

      await people.people.createContact({
        requestBody: contactResource
      });

      results.success++;
    } catch (error) {
      results.failed++;
      results.errors.push(`Failed to sync ${contact.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  return results;
}
