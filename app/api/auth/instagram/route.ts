import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const clientId = process.env.INSTAGRAM_CLIENT_ID;
  const redirectUri = process.env.INSTAGRAM_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    return new NextResponse('INSTAGRAM_CLIENT_ID or INSTAGRAM_REDIRECT_URI not configured', { status: 500 });
  }

  // Instagram Basic Display / OAuth authorize URL
  const scope = encodeURIComponent('user_profile,user_media');
  const authUrl = `https://api.instagram.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
    redirectUri,
  )}&scope=${scope}&response_type=code`;

  return NextResponse.redirect(authUrl);
}
