# CIN Checker

Bulk format check and decoder for Indian CINs and LLPINs. Static files, no backend, no build step.

- Preview: `python -m http.server`, then open http://localhost:8000 (double-clicking index.html will not work)
- Test: `node --test`
- GitHub Pages: push the contents of this folder to a repository, then Settings > Pages > Deploy from a branch > main / root
- Vercel: import the repository, framework preset "Other", no build command

Codes live in `js/codes.js`. They were compiled from third-party sources, so verify them against known CINs.
Format checks only; this does not look up the MCA register.
