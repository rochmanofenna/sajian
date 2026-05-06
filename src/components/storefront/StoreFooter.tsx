// Slim storefront footer. Public-facing — every visitor sees this on
// every tenant page. Used to include a "Kelola toko" link for owners
// to jump into /admin, but that bled owner-nav into the customer
// view (Kamarasan failure 2026-05-03). Removed: owners reach /admin
// via sajian.app/admin or via /setup, both canonical paths. The
// footer now carries only attribution.

import type { PublicTenant } from '@/lib/tenant';

export function StoreFooter({ tenant }: { tenant: PublicTenant }) {
  return (
    <footer
      className="mt-auto px-4 py-6 border-t text-xs"
      style={{
        borderColor: `${tenant.colors.primary}12`,
        color: tenant.colors.dark,
      }}
    >
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-3 opacity-70 text-center">
        <span>
          {tenant.name} · <span className="opacity-70">dibuat dengan Sajian</span>
        </span>
      </div>
    </footer>
  );
}
