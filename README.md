# CIN Checker

A client-side bulk validator and decoder for Indian **Corporate Identity Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

**Live Demo:** https://bhaskarasp.github.io/cin-checker/

## What it does
- Validates 21-character CINs and LLPINs (`AAA-1234`) in bulk, directly in the browser.
- Decodes **Entity type**, **Listing status**, **State / ROC** (including the Feb 2026 ROC codes), **Year of incorporation**, and **Company type**.
- Flags specific formatting errors (e.g., typo hints like `O` → `0`, wrong state codes, grouped section errors) and warnings (e.g., duplicates, `L` with `PTC`/`OPC`).
- Supports large pastes (300 rows at a time), filter tabs, mobile-friendly stacked cards, and formula-safe **CSV export**.

## Project structure
- `index.html`, `styles.css` — UI and responsive layout (table on desktop, cards on mobile)
- `js/codes.js` — MCA state/ROC codes and company type mappings
- `js/validator.js` — Pure validation, decoding, and CSV export logic
- `js/app.js` — UI state, pagination, and event handling
- `tests/validator.test.js` — 10 unit tests covering edge cases and 5,000-line inputs
- `ai-chats/` — Unedited AI conversation logs used to build this project

## Run locally & test
- **Preview:** `python -m http.server` → open `http://localhost:8000` (ES modules require a local server)
- **Tests:** `node --test`

*Note: This tool checks format and decodes structure only; it does not query the live MCA register. LLPINs do not encode state, year, listing status, or company type.*
