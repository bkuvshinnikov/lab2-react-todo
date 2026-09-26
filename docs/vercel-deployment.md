# Vercel deployment

Vercel detects this repository as a Next.js application; no `vercel.json` is required.

1. Push the project to GitHub.
2. Open [vercel.com/new](https://vercel.com/new), choose GitHub, and import the repository.
3. Select the branch to deploy (the current development branch is `fullstack-development`), use the `Next.js` preset, and keep the root directory `/` and output directory empty.
4. Add these variables for Production, Preview, and Development:

   ```text
   MONGODB_URI=<Atlas connection string>
   MONGODB_DB=task_manager
   ```

5. Deploy and test registration, login, logout, tasks, categories, and two-user isolation.

Atlas must allow connections from Vercel under **Security → Database & Network Access → Network Access**. For a small educational deployment, `0.0.0.0/0` can be used because Vercel serverless instances do not provide one fixed free-tier IP. Use a dedicated database user with the smallest required permissions and never publish the connection string.

Every push to the configured production branch creates a new deployment. Preview deployments use the variables configured for Preview.
