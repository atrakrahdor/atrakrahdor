# Atrak V60.2 — Navigation and Google Maps release package

This package preserves the existing Atrak school website and applies a focused reliability and publication-safety update.

## Included checks and changes
- Preserved the current site pages, styles, scripts, media, learning tools and integrations.
- Updated the Service Worker cache namespace to `atrak-static-v60.2` and consolidated offline caching and Web Push events in the same `sw.js` worker; removed the broken reference to a missing `service-worker.js`.
- Synchronized the runtime manifest byte sizes with the files shipped in this package.
- Reduced idle polling in the student chat: reply polling only runs while the chat is open and the page is visible.
- Replaced short legacy chat correlation IDs with 128-bit random identifiers. These IDs are not authentication credentials.
- Kept the existing question records but marked them as drafts pending direct textbook verification. Unverified questions are not shown in student exams.
- Hardened news-image URL handling and preserved text-safe news rendering.
- Updated exam SEO pages to avoid advertising unverified questions as published content.
- Removed local Python bytecode/cache artifacts from the release package.

## Deploy to GitHub Pages
1. Download and extract this ZIP.
2. Review the `README_FA.md`, `DEPLOYMENT.txt` and `SUPABASE-SECURITY-CHECKLIST_FA.md` files.
3. Upload the contents of the extracted folder to the repository's publishing branch/root, not the ZIP file itself.
4. Keep the current GitHub Pages canonical URL while `atrak-rahedor.ir` is still awaiting registration/DNS/HTTPS activation.
5. Do not create a `CNAME` file yet. Activate the custom domain only after registration, DNS verification and HTTPS availability; then use `tools/set-seo-domain.py` as described in `CUSTOM-DOMAIN-STATUS_FA.md`.
6. After publishing, verify the site on desktop and mobile, sign-in, admin save, LMS, Supabase operations, exam center and offline navigation.

## Important external dependency
The ZIP does not contain Supabase Edge Function source code or database RLS policies. Their security cannot be certified from the front-end package alone. Apply the checklist in `SUPABASE-SECURITY-CHECKLIST_FA.md` in the Supabase project before opening student features to the public.


## V60.2 navigation update
- Restored direct middle-school and high-school lesson routing into the unified subject library after the final navigation override.
- Added subject-library openers to the per-tab navigation history so Back/Forward can replay them reliably.
- Coordinated browser Back with the in-app history and allowed the browser to leave the site at the beginning of internal history.
- Standalone resource readers now return to the same-origin previous page when available, instead of always pointing to the home page.
- Added a no-GPS Google Maps directions link. GPS-based directions remain opt-in and use the selected travel mode.
- Bumped the Service Worker cache namespace to `atrak-static-v60.2` to prevent stale V60.1 assets after deployment.
