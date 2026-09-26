# MongoDB Atlas setup

The root `.env.local` file is ignored by Git. For a new clone, copy `.env.example` to `.env.local`.

1. In Atlas open your cluster and choose **Connect → Drivers → Node.js**.
2. Put the connection string in `MONGODB_URI`.
3. Replace `<db_password>` with the database user's password. URL-encode special characters in the username or password (`@` becomes `%40`, `$` becomes `%24`). Do not encode the entire URI.
4. Keep `MONGODB_DB=task_manager`. MongoDB creates the database on the first write.
5. Add the required addresses under **Security → Database & Network Access → Network Access** and verify that the database user can read and write the database.
6. Restart `npm run dev` after changing environment variables.

Never commit `.env.local`, publish the URI, or prefix secrets with `NEXT_PUBLIC_`.

The server-only `lib/mongodb.ts` module creates a shared MongoClient pool lazily. It is intended for the Node.js runtime and must not be imported by Client Components or Edge handlers.

```ts
import { getDatabase } from '@/lib/mongodb'

const db = await getDatabase()
await db.command({ ping: 1 })
```
