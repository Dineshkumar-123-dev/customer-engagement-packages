# Customer Engagement — workspace root

The pnpm workspace that ties the two application repos together:

```
customer engagement/
├── package.json               # workspace root — scripts, Prettier, pnpm version
├── pnpm-workspace.yaml
├── tsconfig.base.json         # every package/app extends this
├── packages/
│   ├── shared-types/          # @customer-engagement/shared-types — API wire contract (types only)
│   └── validation/            # @customer-engagement/validation  — Zod schemas + inferred input types
├── customer-engagement-backend/    # its own git repo
└── customer-engagement-frontend/   # its own git repo
```

The backend and frontend are **separate git repos, versioned and deployed independently**. This
root is not one of them — it is the local development shell that makes `workspace:*` resolve.

## Setup

Always install from **this directory**, never from inside an app:

```bash
pnpm install
```

`postinstall` builds the two shared packages to `dist/`. Both apps resolve them through their
`exports` map, so the packages must be built before either app will typecheck or run. If you
ever see `Cannot find module '@customer-engagement/shared-types'`, run `pnpm build:packages`.

Running `pnpm install` from inside `customer-engagement-backend/` or `customer-engagement-frontend/`
fails with `ERR_PNPM_WORKSPACE_PKG_NOT_FOUND` — that's expected, not a broken lockfile.

## Scripts

| Script | What it does |
|---|---|
| `pnpm build:packages` | Rebuild the two shared packages (needed after editing either) |
| `pnpm dev:api` / `pnpm dev:worker` | Backend API and background worker — **both** are needed locally |
| `pnpm dev:web` | Next.js frontend |
| `pnpm -r typecheck` / `pnpm -r lint` / `pnpm -r build` | Across every workspace project |
| `pnpm format` / `pnpm format:check` | Prettier, using the single shared config here |

Per-app details (environment variables, architecture notes, what's still open) are in
`customer-engagement-backend/README.md`.

## The two shared packages

`shared-types` is the **API wire contract** — the response shapes both sides agree on. Types only,
no runtime code, no dependencies. Every date crossing the boundary is an ISO-8601 string, never a
`Date`, because `JSON.parse` never revives one.

`validation` is the **request contract** — one Zod schema per request shape, with the input types
inferred from them (`CustomerInput = z.infer<typeof customerInputSchema>`). The backend parses
`req.body`/`req.query` with these and types its controllers and services off the same inference, so
tightening a schema surfaces as a compile error at every call site. The bulk importer runs the same
`customerInputSchema` per spreadsheet row, which is what makes a manually created customer and an
imported one provably the same record. Depends on `zod` only.

The split is deliberate: a browser bundle should be able to import the response types without
pulling Zod in with them.

> ### These two packages were reconstructed — read this before trusting the details
>
> The original workspace root was lost (it was never committed to either app repo). Both packages
> were rebuilt from how the backend and frontend actually consume them: every one of the 63 exports
> is pinned by a real call site, and backend + frontend both typecheck and lint clean against them.
>
> What the call sites pinned exactly — field names, nullability, enum members, which fields are
> `.optional()` rather than `.nullable()` — is faithful. What they could **not** pin is the
> rule *inside* a schema, since no caller observes it. These are judgement calls, flagged so they
> can be corrected against the original intent rather than silently inherited:
>
> - **Password policy** (`passwordSchema`): ≥8 characters with an upper, a lower, and a digit.
>   No symbol requirement, no maximum age, no reuse history.
> - **String length caps** (name 200, subject 200, body 10 000, notes 2000, and so on).
> - **`yearOfJoin` range**: 1900–2100.
> - **Blank-is-absent**: `null`, `undefined`, and whitespace-only strings are stripped before
>   parsing. This is what lets the importer accept empty spreadsheet cells and a client send
>   `?status=&tags=`. Its cost: there is no clear-this-field gesture — sending `""` in a PATCH
>   leaves the field unchanged rather than blanking it.
> - **Subject/channel rule**: required for `email`, rejected for `sms`, on both templates and
>   campaigns. The backend already enforced the SMS half on template update; this makes it uniform.
> - **Page size cap**: 100, default 20.
>
> Also gone with the original root, and **not** reconstructed — they are prose, not code, and
> nothing in either app imports them: `Phase1_MVP_Core_Plan.md`,
> `Phase1_Backend_Development_Plan_MVP.md`, and `Phase1_Backend_Development_Plan.md` (superseded).
> The backend README references all three by relative path.
