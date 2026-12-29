> From: https://claude.ai/chat/3a71d643-8483-3a41-ad5f-dacb0d4af113

# you asked

message time: 2026-12-29 02:14:17

I need to build a web page called CIN Checker for Indian CAs, lawyers, and business owners. Users paste a list of CINs and LLPINs (one per line) and get back whether each one is valid (and if not, what exactly is wrong), whether it's a Company or LLP, listed/unlisted, state, year of incorporation, and company type.

Before writing any code, can you list all the exact validation rules for Indian CINs (21 chars) and LLPINs (like AAA-1234), including all valid MCA state codes and 3-letter company type codes? Also suggest a simple, clean file structure so I can host this easily on GitHub Pages or Vercel without any backend.

---

# claude response

Here are the rules, with one limit up front: **an LLPIN carries no state, year, listing status or type**. It is only a serial number, so the checker can show just "LLP" and valid or invalid. There is also no check digit, so "valid" means correctly formatted, not that the entity exists.

## CIN rules (21 characters)

Example: `L17110MH1973PLC019786`

| Position | Part | Rule |
|---|---|---|
| 1 | Listing | `L` (listed) or `U` (unlisted) |
| 2–6 | Industry (NIC) code | 5 digits |
| 7–8 | State / ROC | A code from the list below |
| 9–12 | Year | 4 digits, from 1850 (my suggested floor) to the current year |
| 13–15 | Company type | A code from the table below |
| 16–21 | Registration number | 6 digits; flag `000000` |

Don't check the industry code against a single NIC list, because older and newer CINs use different classifications.

## State and ROC codes

**States and UTs:** AN Andaman & Nicobar, AP Andhra Pradesh, AR Arunachal Pradesh, AS Assam, BR Bihar, CH Chandigarh, CT Chhattisgarh, DD Daman & Diu, DL Delhi, DN Dadra & Nagar Haveli, GA Goa, GJ Gujarat, HP Himachal Pradesh, HR Haryana, JH Jharkhand, JK Jammu & Kashmir, KA Karnataka, KL Kerala, LD Lakshadweep, LH Ladakh, MH Maharashtra, ML Meghalaya, MN Manipur, MP Madhya Pradesh, MZ Mizoram, NL Nagaland, PB Punjab, PY Puducherry, RJ Rajasthan, SK Sikkim, TN Tamil Nadu, TR Tripura, UP Uttar Pradesh, WB West Bengal

**Two spellings, accept both:** OR/OD (Odisha), UR/UT (Uttarakhand), TG/TS (Telangana)

**Regional ROCs:** PN (Pune), TZ (Coimbatore)

**New since 16 February 2026:** DC (Delhi-II), MR (Mumbai-II), ME (Nagpur), UW (Uttar Pradesh-II), WR (Kolkata-II)

Common mistakes deserve a hint: CG → CT, UK → UR/UT, LA → LH, OD is not OL.

## Company type codes

| Code | Meaning |
|---|---|
| PTC | Private limited |
| PLC | Public limited |
| OPC | One Person Company |
| NPL | Not-for-profit (Section 8) |
| FTC | Private subsidiary of a foreign company |
| FLC | Public subsidiary of a foreign company (disputed) |
| GOI | Central Government company |
| SGC | State Government company |
| GAP / GAT | General Association, public / private |
| ULL / ULT | Unlimited liability, public / private |

Sources disagree on FLC: some call it a financial lease company. I also haven't found a single official MCA list for these or the state codes. They come from third-party guides and open-source checkers, so test against CINs from your own files.

## LLPIN rules

- The format is 3 letters, a hyphen and 4 digits: `^[A-Z]{3}-\d{4}$`.
- Accept `AAA1234`, add the hyphen and say that you did.
- IDs starting with F followed by digits are foreign company or LLP numbers. Report them as "not supported" rather than just "invalid".

## Behaviour I'd suggest

- **Clean the input:** uppercase it and strip spaces, quotes, trailing commas and invisible characters from Excel pastes.
- **Give exact errors:** for example, "Position 10 should be a digit, found O. Did you mean 0?" Never silently correct it.
- **Use three results:** Valid, Warning and Invalid. `L` with PTC or OPC should be a warning, as should duplicates.
- **Don't cross-check state against year.** An older company can legitimately carry a newer code.

## File structure

```
cin-checker/
├── index.html
├── styles.css
├── js/
│   ├── codes.js       # state and type lists
│   ├── validator.js   # rules only, no page code
│   └── app.js         # input, results table, CSV export
├── tests/
│   └── validator.test.js
├── package.json       # just {"type": "module"}, for tests
└── README.md
```

Use plain HTML, CSS and JavaScript modules with relative paths and no build step. It will run on GitHub Pages or Vercel, and pasted lists never leave the browser. To preview locally, use `python -m http.server`, since modules don't load from a double-clicked file.

Shall I build it with these rules, including the Warning level and CSV export?

---

# you asked

message time: 2026-12-29 02:18:25

This plan looks really good, let's go ahead and build it with the Warning level, unit tests, and CSV export.

Two quick things before you write the code:

For regional and new 2026 ROC codes like PN, MR, ME, TZ, DC, UW, and WR, show the parent state name clearly in the State column (for example, "Maharashtra (ROC Pune)" or "Delhi (ROC Delhi-II)").
Design the page so a CA or business owner can use it immediately without instructions—clean typography, good spacing, and a light, trustworthy look similar to filesure.in. Make sure it works well on both laptop and phone (use stacked cards instead of a cramped table on small screens).

Also include a "Load sample" button with a mix of valid CINs, an LLPIN, a warning case, and a couple of broken ones, plus summary counts and filter tabs (All / Valid / Warnings / Invalid). Make sure it handles empty input and large pastes (500+ lines) smoothly.

---

# claude response

I'll build the checker as a ready-to-host project with the Warning level, unit tests and CSV export.

I've built CIN Checker with everything on your list, and all 7 unit tests pass, including a 5,000-line input. I haven't tried the page itself in a browser, so click through it on your laptop and phone before sharing it.

Unzip `cin-checker.zip`, run `python -m http.server` inside the folder and open `http://localhost:8000`. Double-clicking `index.html` won't work. The README has the GitHub Pages and Vercel steps.

- **ROC codes:** the State column shows entries such as "Maharashtra (ROC Pune)" and "Delhi (ROC Delhi-II)".
- **Large lists:** results appear 300 at a time with a "Show more" button. The counts always cover the whole list.
- **CSV export:** it downloads whichever tab you're viewing, including rows not yet shown.
- **Design:** it's a light layout with stacked cards below 900px. I didn't open filesure.in to compare the look.
- **Sample data:** it's there to demonstrate each result type, so don't treat those CINs as real companies to quote.

📦 **Files delivered** · 2026-12-29 02:19
- 📎 **cin-checker.zip** · ZIP · New

---

# you asked

message time: 2026-12-29 22:29:49

I tested the page locally with a mix of tricky inputs and found 4 things to fix:

Summary count math: When I checked 11 lines (including 1 short/unrecognized line), it says Checked 11: 7 company CINs, 3 LLPINs. — the numbers don't add up to 11. Please include the unrecognized count too, and fix singular/plural (e.g. 1 LLPIN instead of 1 LLPINs).
7-digit numbers treated as LLPINs: Pasting 1234567 turns it into 123-4567, labels Entity as LLP, and says Hyphen added even though it has no letters at all. Only treat 7–8 char inputs as LLPINs if they have letters in the first 3 positions (or don't auto-hyphenate pure numbers).
Too many error lines for garbage input: Pasting XXXXXXXXXXXXXXXXXXXXX prints 18 separate position-by-position error lines, which makes the table huge. Instead of listing every single character position when a whole section is wrong, can we group errors by section (like "Industry code (pos 2–6) must be 5 digits" or "Registration number (pos 16–21) must be 6 digits") while still giving exact single-character typo hints like O → 0 when only 1–2 characters are off?
Mobile card CSS: On narrow screens, td::before has grid-row: span 6, which breaks if a row has more than 6 error lines. Please fix the mobile card layout so any number of error messages stacks cleanly.

Also, add a small Ctrl+Enter to check hint near the buttons, add unit tests for 1234567 and grouped errors, and give me the updated zip.

---

# claude response

I'll make the four fixes, add the hint and tests, and repackage the zip.

All four are fixed in the updated `cin-checker.zip`, with the Ctrl+Enter hint added, and all 10 tests pass.

- **Summary:** it now reads like "Checked 3 lines: 1 company CIN, 1 LLPIN, 1 unrecognised."
- **Pure numbers:** `1234567` is no longer hyphenated or labelled LLP. A 7–8 character input needs at least one letter in its first 3 positions to be treated as an LLPIN.
- **Grouped errors:** 21 X's now give 6 lines, one per part of the CIN. One or two wrong characters in a section still get their own hints.
- **Phone cards:** each cell's content sits in a single wrapper and the `span 6` rule is gone, so any number of messages should stack.

A 21-character garbage string still counts as a company CIN (marked Invalid), because the count goes by length. If you'd rather count it as unrecognised, that's a small change.

I haven't checked the layout in a browser, so hard-refresh and try the narrow view again with a row that has several errors.

📦 **Files delivered** · 2026-12-29 22:30
- 📎 **cin-checker.zip** · ZIP · Version 2

---
Powered by [AI Exporter](https://saveai.net)