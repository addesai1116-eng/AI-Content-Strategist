const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing data (posts, accounts, users, workspaces)...');
  await prisma.post.deleteMany();
  await prisma.instagramAccount.deleteMany();
  await prisma.user.deleteMany();
  await prisma.workspace.deleteMany();

  console.log('Creating test workspace, user, account and posts...');
  const workspace = await prisma.workspace.create({ data: { name: 'Test Workspace' } });

  await prisma.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice Tester',
      role: 'ADMIN',
      workspaceId: workspace.id,
    },
  });

  const account = await prisma.instagramAccount.create({
    data: {
      instagramId: 'ig_12345',
      name: 'Test Account',
      username: 'test_account',
      accessToken: 'fake_access_token',
      workspaceId: workspace.id,
    },
  });

  const now = new Date();
  const posts = [
    {
      instagramPostId: 'post_1',
      caption: 'First test post',
      mediaType: 'IMAGE',
      postedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 7),
      impressions: 1200,
      reach: 1100,
      likes: 150,
      comments: 12,
      shares: 3,
      saves: 5,
    },
    {
      instagramPostId: 'post_2',
      caption: 'A fun reel',
      mediaType: 'REEL',
      postedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2),
      impressions: 8000,
      reach: 7600,
      likes: 1200,
      comments: 90,
      videoPlays: 3000,
      playRate: 0.45,
      engagementRate: 0.18,
    },
  ];

  for (const p of posts) {
    await prisma.post.create({
      data: {
        instagramPostId: p.instagramPostId,
        accountId: account.id,
        caption: p.caption,
        mediaType: p.mediaType,
        postedAt: p.postedAt,
        impressions: p.impressions,
        reach: p.reach,
        likes: p.likes,
        comments: p.comments,
        shares: p.shares || null,
        saves: p.saves || null,
        videoPlays: p.videoPlays || null,
        playRate: p.playRate || null,
        engagementRate: p.engagementRate || null,
      },
    });
  }

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
