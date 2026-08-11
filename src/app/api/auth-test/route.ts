import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { auth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const session = await auth();
    return NextResponse.json({
      url: request.url,
      headers: Object.fromEntries(request.headers),
      env: {
        AUTH_URL: process.env.AUTH_URL,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
        VERCEL_URL: process.env.VERCEL_URL,
        NODE_ENV: process.env.NODE_ENV
      },
      cookies: allCookies,
      session
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message, stack: (err as Error).stack });
  }
}
