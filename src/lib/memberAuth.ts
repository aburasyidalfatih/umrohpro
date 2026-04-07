import type { AstroCookies } from 'astro';

const COOKIE = 'member_session';

export function getMemberSession(cookies: AstroCookies): { memberId: number } | null {
  const val = cookies.get(COOKIE)?.value;
  if (!val) return null;
  try {
    const decoded = Buffer.from(val, 'base64').toString('utf-8');
    const data = JSON.parse(decoded);
    if (!data.memberId) return null;
    return data;
  } catch {
    return null;
  }
}

export function setMemberSession(cookies: AstroCookies, memberId: number): void {
  const val = Buffer.from(JSON.stringify({ memberId })).toString('base64');
  cookies.set(COOKIE, val, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  });
}

export function clearMemberSession(cookies: AstroCookies): void {
  cookies.delete(COOKIE, { path: '/' });
}

export function requireMember(cookies: AstroCookies): { memberId: number } {
  const session = getMemberSession(cookies);
  if (!session) throw new Error('Unauthorized');
  return session;
}
