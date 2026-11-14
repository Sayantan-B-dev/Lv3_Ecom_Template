# Admin dashboard

The admin dashboard is a local catalog desk at `/admin`. It edits the JSON
files under `src/data/`; there is no database or external auth provider yet.

## Access

Set these values in `.env.local`:

```dotenv
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-me
ADMIN_SESSION_SECRET=replace-with-a-long-random-string
```

All three are required. The login form reports that the dashboard is not
configured when any value is empty.

A successful sign-in writes the `meridian_admin` cookie: HTTP-only,
`SameSite=Lax`, `Secure` when the request arrives over HTTPS, and valid for
eight hours. The value is a base64url payload plus an HMAC-SHA256 signature
made with `ADMIN_SESSION_SECRET`. The storefront footer lock link points at
`/admin`; signed-out visitors are redirected to `/admin/login`.

## Routes

| Route | Purpose |
| --- | --- |
| `/admin/login` | Sign in |
| `/admin` | Overview counts and recent catalog activity |
| `/admin/products` | Searchable product list |
| `/admin/products/new` | Create a product |
| `/admin/products/[slug]` | Edit, feature, or delete a product |
| `/admin/categories` | Category list |
| `/admin/categories/new` | Create a category |
| `/admin/categories/[slug]` | Edit or delete a category |
| `/admin/announcements` | Create, toggle, or delete ticker messages |

## Data flow

- `src/lib/admin/store.ts` is the only writer. It uses
  `src/lib/data/json-file.ts`, which reads through an mtime cache and writes
  atomically through a temporary file and rename.
- `src/lib/admin/schemas.ts` validates every form with Zod before writing.
- Server actions in `src/app/(admin)/admin/actions.ts` call `requireAdmin()`,
  mutate the JSON file, call `revalidatePath("/", "layout")`, and redirect with
  a status flag.
- The storefront layout is dynamic, so catalog edits appear on the next
  request. Client components fetch product summaries from `/api/products`
  instead of importing the filesystem catalog.
- Deleting a category that still owns products is blocked and reports the
  number of products in use. Renaming a category slug moves its products to the
  new slug.
- Announcements appear in the Nocturne home ticker only while `active` is true.

## Security notes

- There is one shared username and password; there are no admin accounts,
  roles, audit logs, or password reset flow.
- The cookie is signed but not encrypted. Do not store sensitive data in it.
- Use HTTPS in production so `Secure` cookies are enforced, and replace the
  example credentials and secret.
- JSON writes are suitable for a single local process. A multi-instance
  deployment needs a database and a real auth provider before using this
  dashboard.
- The dashboard is intentionally not linked from primary navigation; it is
  reachable from the footer lock.
