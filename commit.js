#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

# Start from a clean index so each group below owns its commit. The working
# tree is untouched.
git restore --staged .

commit_group() {
  local message="$1"
  shift
  for path in "$@"; do
    git add -A -- "$path" 2>/dev/null || true
  done
  if git diff --cached --quiet; then
    printf 'skip (nothing staged): %s\n' "$message"
    return 0
  fi
  git commit -m "$message"
  printf 'committed: %s\n' "$message"
}

commit_group "build: add zod for admin input validation" \
  package.json \
  package-lock.json

commit_group "feat: add scroll reveal and parallax motion" \
  src/ui/shared/motion \
  src/ui/shared/styles/motion.css \
  src/ui/v1/styles/theme.css \
  src/ui/v2/styles/theme.css \
  src/ui/v3/styles/theme.css

commit_group "feat: group storefront routes under a shared shell" \
  src/app/account \
  src/app/auth \
  src/app/cart \
  src/app/category \
  src/app/checkout \
  src/app/orders \
  src/app/page.tsx \
  src/app/products \
  src/app/search \
  src/app/wishlist \
  "src/app/(store)" \
  src/app/layout.tsx

commit_group "feat: move catalog access behind JSON data helpers" \
  src/lib/data \
  src/lib/catalog.ts \
  src/lib/types.ts \
  src/lib/orders.ts \
  src/lib/use-products.ts \
  src/app/api/products/route.ts \
  src/ui/shared/components/ProductCard.tsx \
  src/ui/shared/pages/cart.tsx \
  src/ui/shared/pages/checkout.tsx \
  src/ui/shared/pages/wishlist.tsx

commit_group "feat: add admin authentication and login" \
  .env.example \
  src/lib/admin/auth.ts \
  "src/app/(admin)/layout.tsx" \
  "src/app/(admin)/admin.css" \
  "src/app/(admin)/admin/login" \
  "src/app/(admin)/admin/session-actions.ts" \
  src/components/admin/LoginForm.tsx \
  src/components/admin/SubmitButton.tsx

commit_group "feat: add admin catalog management" \
  src/lib/admin/schemas.ts \
  src/lib/admin/store.ts \
  "src/app/(admin)/admin/actions.ts" \
  "src/app/(admin)/admin/(protected)" \
  src/components/admin/AdminPageHeader.tsx \
  src/components/admin/AdminRail.tsx \
  src/components/admin/AdminTopbar.tsx \
  src/components/admin/AnnouncementCreateForm.tsx \
  src/components/admin/CategoryForm.tsx \
  src/components/admin/DeleteButton.tsx \
  src/components/admin/ProductForm.tsx \
  src/components/admin/StatusNotice.tsx \
  src/data/announcements.json \
  src/ui/v3/home.tsx

commit_group "feat: add storefront admin entry link" \
  src/components/admin/AdminLockLink.tsx \
  src/ui/shared/styles/components.css \
  src/ui/v1/site-footer.tsx \
  src/ui/v2/footer.tsx \
  src/ui/v3/footer.tsx \
  src/ui/v3/styles/shell.css

commit_group "docs: document admin dashboard and motion" \
  README.md \
  docs/admin.md \
  docs/changelog.md \
  docs/decisions.md \
  docs/ui-themes.md

commit_group "chore: rewrite multi-commit helper" \
  commit.js

if [ -n "$(git status --porcelain)" ]; then
  printf '\nerror: changes remain uncommitted:\n' >&2
  git status --short >&2
  exit 1
fi

printf '\nDone. Recent commits:\n'
git log --oneline -n 10
