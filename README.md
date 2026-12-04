# SP Jain Admissions CRM

Live link: [SP Jain Admissions CRM](https://sp-jain-crm-admin.vercel.app/)

## Scripts

```bash
npm run dev        # Start Vite dev server (also prints the live Vercel URL)
npm run build      # Build production bundle to dist/
npm run preview    # Preview built dist/ bundle
npm run typecheck  # Run TypeScript checks (tsc --noEmit)
npm run test       # Run Vitest + React Testing Library suite
npm run format     # Format with oxfmt
```

## Project Structure

- `src/styles/tokens.css` — Theme variables (`--bg`, colors, shadows) for `Previous` and `New` UI modes
- `src/styles/` — Modular stylesheets (`layout.css`, `components.css`, `pages.css`) imported via `src/index.css`
- `src/components/` — Reusable UI primitives (`Drawer`, `Modal`, `PaginationFooter`, `FilterToolbar`, `Icon`, `Badge`, `Button`) and shell layout (`Header`, `Navbar`, `SidebarNav`, `PageHeader`)
- `src/features/` — Domain pages (`dashboard`, `applications`, `payments`, `config`, `workspace`, `admin`)
- `src/hooks/` & `src/data/` — Session state stores and seed datasets
