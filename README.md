# ICIP

Instagram Content Intelligence Platform scaffold.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Generate Prisma client:

   ```bash
   npm run prisma:generate
   ```

3. Create local database and apply migrations:

   ```bash
   npm run prisma:migrate
   ```

4. Start development server:

   ```bash
   npm run dev
   ```

## Notes

- This scaffold uses Next.js, TypeScript, Tailwind CSS, and Prisma.
- Implement the Meta Graph API OAuth flow and data ingestion logic in API routes.
- The Prisma schema defines core models: Workspace, User, InstagramAccount, and Post.
