# Atrak School Website — GitHub-ready release

This repository contains the optimized, modular static website for Atrak School. It is built with HTML, CSS, and JavaScript and does not require an npm build step for deployment.

## Included

- The supplied website pages and existing interactive features.
- Separated HTML, CSS, JavaScript, images, and local font assets.
- On-demand loading for the exam bank and the 3D laboratory engine.
- The full exam bank in `data/atrak-exam-bank.json` plus a `file://` compatibility script at `data/atrak-exam-bank.js`.
- A GitHub Actions workflow for validation and automatic GitHub Pages deployment.

No existing feature was intentionally removed as part of this packaging step. See `PERFORMANCE-REPORT_FA.md` and `CONVERSION-REPORT_FA.md` for the transformation details and validation limits.

## Run locally

Use a local static server:

```bash
python -m http.server 8080
```

Open `http://localhost:8080` in your browser. Some cloud-backed features require the external services configured by the original project and will not work offline.

## Deploy to GitHub Pages

1. Create a GitHub repository and use `main` as its default branch.
2. Before the first push, open `Settings → Pages` and set `Build and deployment → Source` to `GitHub Actions`.
3. Upload the **contents** of this package to the repository root.
4. Commit and push to the `main` branch.
5. Review the `Deploy Atrak to GitHub Pages` workflow in the `Actions` tab.

The workflow validates local assets, JSON data, and JavaScript syntax, stages only the website runtime files, and deploys them. It runs on every push to `main` and can also be started manually.

## Validate locally

```bash
node tools/verify-release.js
```

Node.js is required only for this verification and for rebuilding the local exam-bank fallback.

## Update the exam bank

Edit `data/atrak-exam-bank.json`, then run:

```bash
node tools/build-exam-bank.js
node tools/verify-release.js
```

Commit both the JSON file and generated JavaScript fallback.

## External services

GitHub Pages is static hosting; it does not provide a database or server-side functions. Supabase, Google Maps, video providers, and other external dependencies used by the original site remain separate services and must be configured and secured independently.

## Security

Everything included in a public repository or client-side website is publicly readable. Never commit passwords, private tokens, service-role keys, or `.env` files. The browser-facing Supabase publishable key is not a substitute for database RLS policies or server-side authorization. Review `SECURITY.md` before publishing.

## License

No `LICENSE` file is included because the project owner has not selected a license. A public GitHub repository does not automatically grant reuse or redistribution rights.

## Documentation

- Persian README: `README.md`
- Original multi-file conversion guide: `README_FA.md`
- Performance report: `PERFORMANCE-REPORT_FA.md`
- Conversion report: `CONVERSION-REPORT_FA.md`
- Persian release checklist: `RELEASE_CHECKLIST_FA.md`
- Repository setup guide: `GITHUB-SETUP_FA.md`
- Validation report: `VALIDATION-REPORT_FA.md`
