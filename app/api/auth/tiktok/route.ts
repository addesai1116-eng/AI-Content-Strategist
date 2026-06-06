import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const clientId = process.env.TIKTOK_CLIENT_ID;
  const redirectUri = process.env.TIKTOK_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    return new NextResponse('TIKTOK_CLIENT_ID or TIKTOK_REDIRECT_URI not configured', { status: 500 });
  }

  // TikTok authorize URL differs by API flavor; keep as configurable via env if needed.
  const scope = encodeURIComponent('user.info.basic user.video.list');
  const authUrl = `https://www.tiktok.com/v2/auth/authorize?client_key=${clientId}&response_type=code&scope=${scope}&redirect_uri=${encodeURIComponent(
    redirectUri,
  )}`;

  return NextResponse.redirect(authUrl);
}
