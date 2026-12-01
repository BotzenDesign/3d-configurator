# Botzen — FDM / SLA Build Volume integration

**Current status:** source changes and logic tests complete; NOT deployed to Shopify, Supabase, Railway, or the public website. Production QA and full app builds have not been run because the live accounts, `.env` values, and installed dependencies are not available here.

## Implementation (this phase only)

- One active X/Y/Z envelope **per technology** (FDM, SLA) in millimetres; update these three values when switching to a different printer. Multiple saved printer profiles are **not included**.
- Shopify embedded Admin > Global Settings: new **Printer Build Volume** section with three inputs and Save for each technology. New route `shopify-app/app/routes/api.build-volume.jsx` calls `authenticate.admin()` and writes to the existing Supabase `app_settings` table. It does NOT use the existing insecure shared admin-secret endpoint.
- Standalone Botzen site Admin > Global Settings: same editable values; website and Shopify use the same global settings keys.
- Standalone customer configurator and Shopify storefront widget: read the settings, display the active limits, and use configured values for print-bed visuals and fit warnings. Preserve Botzen standalone oversized-part manual-review flow. Shopify widget adds a warning but does not silently change checkout behavior.
- Supabase Edge Function `/functions/v1/quote`: compare selected material's printing technology with the configured build volume to produce a printability advisory; original pricing formula is unchanged.
- Existing historical defaults used before values are saved: FDM 330×240×300 mm; SLA 200×125×210 mm.
- Source includes `add_build_volume_settings.sql` which seeds these defaults without overwriting existing values.

**Important:** existing `app_settings` is SHARED across shops. This patch is deliberately designed for the current Botzen store. Merchant-specific database isolation and Shopify App Store compliance remain a separate, unapproved project.

## Files / how to apply

The ZIP is the full source repository with changes already integrated. Prefer to commit only the changed files or use the accompanying unified diff rather than uploading over live files. Back up code and database first.

1. On the VPS, create a working development branch. Apply the files/patch to the repository. Do not overwrite any `.env` files or server credentials.
2. Verify you are using the correct Supabase project. **Only after client approval and backup**, run `add_build_volume_settings.sql` in Supabase SQL Editor (idempotent, does not modify existing values).
3. Install dependencies per project's setup: `npm ci` at repository root and `npm ci` in `shopify-app/`. Confirm the current app can build before deploying.
4. Run `node --test shopify-app/tests/build-volume.test.mjs` and `npm run build` at repository root. Run `npm run build` and `npm run widget:build` in `shopify-app/`. Existing dependency/configuration problems may require separate attention.
5. Test Shopify Admin Global Settings > Build Volume: Save, reload, verify settings persist; do the same on standalone Admin.
6. Test the storefronts using sample STL/OBJ/3MF within and outside the selected printer's dimensions. Confirm Shopify widget build bed changes and standalone manual-review flow is unchanged. Check quote response printability warnings.
7. Deploy only with client approval, then verify a live merchant flow. Clear relevant app/widget caches if necessary.

## QA checklist / remaining blockers

- [ ] Access to the correct client Supabase project and read/write settings (do not share passwords or secrets here)
- [ ] Railway and storefront deployment permission
- [ ] Confirm whether saved multiple printer profiles are needed later (not included here)
- [ ] Confirm mm is the desired measurement unit (currently implemented as mm)
- [ ] Confirm two technology-specific active envelopes are sufficient
- [ ] Verify default and custom dimensions persist after reload and remain valid for both FDM and SLA
- [ ] Verify real 3D files and printing quotes after deployment, and tests on mobile
- [ ] Check Shopify public-app merchant isolation separately before an App Store submission

**Tests run in this environment:** 4/4 Node core logic tests passed; TypeScript files were syntax-transpiled and new shared helpers type-checked independently. Full Vite/Remix builds and connected Supabase tests not run due unavailable dependencies/credentials.
