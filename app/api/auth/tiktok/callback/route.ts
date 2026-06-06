import { NextResponse } from 'next/server';
import { prisma } from '../../../../../src/lib/prisma';

// NOTE: TikTok endpoints and responses vary; set the following env vars to match the API you're using:
// - TIKTOK_TOKEN_ENDPOINT  (e.g., https://open-api.tiktok.com/oauth/access_token)
// - TIKTOK_USERINFO_ENDPOINT (e.g., https://open-api.tiktok.com/user/info/)

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  if (!code) return new NextResponse('Missing code', { status: 400 });

  const clientId = process.env.TIKTOK_CLIENT_ID;
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET;
  const redirectUri = process.env.TIKTOK_REDIRECT_URI;
  const tokenEndpoint = process.env.TIKTOK_TOKEN_ENDPOINT;
  const userinfoEndpoint = process.env.TIKTOK_USERINFO_ENDPOINT;

  if (!clientId || !clientSecret || !redirectUri || !tokenEndpoint || !userinfoEndpoint) {
    return new NextResponse('TikTok OAuth not configured (check env vars)', { status: 500 });
  }

  // Exchange code for access token (implementation depends on TikTok API flavor)
  const tokenRes = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    return new NextResponse(`Token exchange failed: ${text}`, { status: 500 });
  }

  const tokenJson = await tokenRes.json();
  // Expect tokenJson to contain access_token and open_id / user id depending on API
  const accessToken = tokenJson.access_token || tokenJson.data?.access_token;
  const providerId = tokenJson.open_id || tokenJson.data?.open_id || tokenJson.data?.openId;
  const refreshToken = tokenJson.refresh_token || tokenJson.data?.refresh_token;

  if (!accessToken || !providerId) {
    return new NextResponse('Token response missing access token or provider id', { status: 500 });
  }

  // Fetch user info
  const userRes = await fetch(userinfoEndpoint + `?access_token=${encodeURIComponent(accessToken)}&open_id=${encodeURIComponent(providerId)}`);
  if (!userRes.ok) {
    const text = await userRes.text();
    return new NextResponse(`Userinfo fetch failed: ${text}`, { status: 500 });
  }

  const userJson = await userRes.json();
  // Extract name/username depending on API response shape
  const username = userJson.data?.username || userJson.data?.nick_name || userJson.username || userJson.data?.display_name || null;
  const name = userJson.data?.nickname || userJson.data?.name || null;

  // attach to the first workspace for now (you may want to select workspace in UI)
  const workspace = await prisma.workspace.findFirst();
  if (!workspace) return new NextResponse('No workspace found to attach account to', { status: 500 });

  await prisma.socialAccount.upsert({
    where: { provider_providerId: { provider: 'tiktok', providerId } },
    create: {
      provider: 'tiktok',
      providerId,
      name: name ?? username ?? 'TikTok User',
      username: username ?? null,
      accessToken,
      refreshToken: refreshToken ?? null,
      workspaceId: workspace.id,
    },
    update: {
      accessToken,
      refreshToken: refreshToken ?? undefined,
      name: name ?? undefined,
      username: username ?? undefined,
      updatedAt: new Date(),
    },
  });

  return NextResponse.redirect('/dashboard');
}
