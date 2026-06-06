import { NextResponse } from 'next/server';
import { prisma } from '../../../../../src/lib/prisma';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  if (!code) return new NextResponse('Missing code', { status: 400 });

  const clientId = process.env.INSTAGRAM_CLIENT_ID;
  const clientSecret = process.env.INSTAGRAM_CLIENT_SECRET;
  const redirectUri = process.env.INSTAGRAM_REDIRECT_URI;
  const tokenEndpoint = process.env.INSTAGRAM_TOKEN_ENDPOINT || 'https://api.instagram.com/oauth/access_token';
  const userinfoEndpoint = process.env.INSTAGRAM_USERINFO_ENDPOINT || 'https://graph.instagram.com/me';

  if (!clientId || !clientSecret || !redirectUri) {
    return new NextResponse('Instagram OAuth not configured (check env vars)', { status: 500 });
  }

  // Exchange code for access token (Instagram Basic Display or Graph depending on endpoints)
  const tokenRes = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      code,
    }),
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    return new NextResponse(`Token exchange failed: ${text}`, { status: 500 });
  }

  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token || tokenJson.data?.access_token;
  const providerId = tokenJson.user_id || tokenJson.data?.user_id || tokenJson.id || tokenJson.data?.id;

  if (!accessToken || !providerId) {
    return new NextResponse('Token response missing access token or provider id', { status: 500 });
  }

  // Fetch user info
  // For Basic Display: GET https://graph.instagram.com/me?fields=id,username&access_token={access-token}
  const userRes = await fetch(`${userinfoEndpoint}?fields=id,username&access_token=${encodeURIComponent(accessToken)}`);
  if (!userRes.ok) {
    const text = await userRes.text();
    return new NextResponse(`Userinfo fetch failed: ${text}`, { status: 500 });
  }

  const userJson = await userRes.json();
  const username = userJson.username || userJson.data?.username || null;
  const name = userJson.name || userJson.data?.name || null;

  const workspace = await prisma.workspace.findFirst();
  if (!workspace) return new NextResponse('No workspace found to attach account to', { status: 500 });

  await prisma.socialAccount.upsert({
    where: { provider_providerId: { provider: 'instagram', providerId: String(providerId) } },
    create: {
      provider: 'instagram',
      providerId: String(providerId),
      name: name ?? username ?? 'Instagram Account',
      username: username ?? null,
      accessToken,
      refreshToken: null,
      workspaceId: workspace.id,
    },
    update: {
      accessToken,
      name: name ?? undefined,
      username: username ?? undefined,
      updatedAt: new Date(),
    },
  });

  return NextResponse.redirect('/dashboard');
}
