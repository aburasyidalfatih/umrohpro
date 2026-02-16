import bcrypt from 'bcrypt';
import type { AstroCookies } from 'astro';

const SESSION_COOKIE_NAME = 'umrohpro_session';
const SESSION_SECRET = import.meta.env.SESSION_SECRET || 'default-secret-change-me';

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

export function createSession(adminId: number, cookies: AstroCookies): void {
  const sessionData = {
    adminId,
    exp: Date.now() + 24 * 60 * 60 * 1000
  };
  
  cookies.set(SESSION_COOKIE_NAME, JSON.stringify(sessionData), {
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60,
    path: '/'
  });
}

export function getSession(cookies: AstroCookies): { adminId: number } | null {
  const sessionCookie = cookies.get(SESSION_COOKIE_NAME);
  
  if (!sessionCookie) {
    return null;
  }
  
  try {
    const sessionData = JSON.parse(sessionCookie.value);
    
    if (sessionData.exp < Date.now()) {
      return null;
    }
    
    return { adminId: sessionData.adminId };
  } catch (error) {
    return null;
  }
}

export function destroySession(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
}

export function requireAuth(cookies: AstroCookies): { adminId: number } {
  const session = getSession(cookies);
  
  if (!session) {
    throw new Error('Unauthorized');
  }
  
  return session;
}
