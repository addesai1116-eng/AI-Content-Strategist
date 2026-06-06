import { prisma } from '../../src/lib/prisma';

export default async function DashboardPage() {
  const workspace = await prisma.workspace.findFirst({
    include: {
      users: true,
      accounts: { include: { posts: true } },
      socialAccounts: true,
    },
  });

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/40">
          <p className="text-sm uppercase tracking-[0.25em] text-sky-400">Workspace</p>
          <h1 className="mt-4 text-4xl font-semibold">{workspace?.name ?? 'Content Analytics Dashboard'}</h1>
          <p className="mt-3 text-slate-400">
            {workspace
              ? `Workspace has ${workspace.users.length} user(s) and ${workspace.accounts.length} account(s).`
              : 'Overview cards, content mix, and AI recommendations will appear here once accounts are connected.'}
          </p>
          <div className="mt-4 flex gap-3">
            <a
              href="/api/auth/tiktok"
              className="inline-flex items-center rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400"
            >
              Connect TikTok
            </a>
            <a
              href="/api/auth/instagram"
              className="inline-flex items-center rounded-md border border-slate-700 bg-transparent px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-900/60"
            >
              Connect Instagram
            </a>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-3">
          <article className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="text-lg font-medium">Accounts</h2>
            <div className="mt-4 space-y-3">
              {workspace?.accounts.length || workspace?.socialAccounts.length ? (
                [
                  ...workspace.accounts.map((acct) => ({ type: 'instagram', acct })),
                  ...workspace.socialAccounts.map((acct) => ({ type: 'social', acct })),
                ].map(({ type, acct }) => (
                  <div key={acct.id} className="rounded-md border border-slate-800 p-3 bg-slate-950/40">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">{acct.name}</div>
                        <div className="text-sm text-slate-400">{acct.username ? `@${acct.username}` : acct.provider ?? 'Account'}</div>
                      </div>
                      <div className="text-sm text-slate-400">{type === 'instagram' ? `${acct.posts.length} posts` : 'connected'}</div>
                    </div>
                    {type === 'instagram' && acct.posts.length > 0 && (
                      <ul className="mt-3 text-sm text-slate-300">
                        {acct.posts.slice(0, 3).map((p) => (
                          <li key={p.id} className="mt-1">
                            <div className="font-medium">{p.caption ?? p.instagramPostId}</div>
                            <div className="text-xs text-slate-500">Posted: {new Date(p.postedAt).toLocaleDateString()}</div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-400">No accounts connected.</div>
              )}
            </div>
          </article>

          <article className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="text-lg font-medium">Users</h2>
            <div className="mt-4 space-y-2 text-sm text-slate-300">
              {workspace?.users.length ? (
                workspace.users.map((u) => (
                  <div key={u.id} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{u.name ?? u.email}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </div>
                    <div className="text-xs text-slate-400">{u.role}</div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-400">No users in this workspace.</div>
              )}
            </div>
          </article>

          <article className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="text-lg font-medium">Recent Posts</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              {workspace?.accounts.flatMap((a) => a.posts).length ? (
                workspace.accounts
                  .flatMap((a) => a.posts)
                  .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
                  .slice(0, 6)
                  .map((p) => (
                    <div key={p.id} className="rounded-md border border-slate-800 p-3 bg-slate-950/40">
                      <div className="font-medium">{p.caption ?? p.instagramPostId}</div>
                      <div className="text-xs text-slate-500">{p.mediaType} • {new Date(p.postedAt).toLocaleString()}</div>
                      <div className="text-xs text-slate-400 mt-1">Likes: {p.likes ?? 0} • Comments: {p.comments ?? 0}</div>
                    </div>
                  ))
              ) : (
                <div className="text-sm text-slate-400">No recent posts.</div>
              )}
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}
