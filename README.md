# Data Migration & Mapper — automated employee data import

**Superworks Hackathon 2026 · Topic 02 — Implementation & Support**

Next.js 16 + React 19 + Tailwind 4, with Firebase Firestore as the backend.

---

## The problem

Client employee data arrives as an export from whatever system they used before, or as a
hand-maintained spreadsheet, and its columns match nothing in the Superworks schema. Someone
reshapes it by hand, discovers the errors only on import, and repeats the cycle.

## What this does

Detects the source system, maps its columns to the Superworks employee schema by header **and
value-shape** inference, scores every mapping with a confidence level, flags every unmappable row
with the exact reason, and lets the user correct inline — **before anything is committed**.

---

## Run it

```bash
cd D:\hackathon
npm install          # first time only
npm run dev          # → http://localhost:3000
```

**Test credentials:** none — the app opens straight into the import flow.

**Backend:** Firestore, project `formgroup-f3822`, configured in `.env.local` (gitignored).
The header shows which store is live. If Firestore is ever unreachable — rules, quota, network —
every call falls back to `localStorage` automatically and the badge flips to *Local storage* with
the reason. **The demo cannot die on a backend misconfiguration.**

---

## Demo path (~3 min)

1. **Source file.** Load a sample export, or drop in a real `.xlsx` / `.xls` / `.csv` / HTML table.
   Format is detected from the file's **leading bytes**, not its extension — legacy systems emit an
   HTML `<table>` saved as `.xls` and Excel opens it happily.

2. **Review mapping.** The source is fingerprinted against stored profiles.
   - **Known source** → columns mapped from a curated profile, deterministically, at 100%.
   - **Unknown source** → header similarity + value-shape inference, each scored.
   - Rows are sorted **riskiest first**, so you read until you hit the safe ones and stop.
   - Every mapping is overridable from the dropdown. *Save this mapping as a profile* makes the next
     file of the same shape map itself.

3. **Validate.** Errors are grouped **by reason, never by row** — "2 rows · *Sales & Mktg* is not in
   the department list" is one decision, not two. Bulk fixes per group, plus inline cell editing in
   the data preview.

4. **Import.** Split into per-type payloads and dispatched in **dependency order** — employee before
   compensation, bank and statutory, because the dependents key on an employee that must exist.
   Committed rows carry an `_externalRef` back to the source system, so a re-import matches exactly.

5. **Import history.** Every run is an audit trail: file, source, match rate, columns, rows, dropped,
   types, elapsed, and the full column mapping that was used.

### Try the hand-maintained sheet

It is the most interesting one. The header row is row 4 under a title banner, there is a `Total`
row at the bottom that must not import, no profile matches — and the column labelled **Location**
actually contains **department** names. Enum overlap against the org's own master data catches it;
the header never would.

---

## What's real

- **Format sniffing** by magic bytes: ZIP → `.xlsx`, OLE → `.xls`, `<table` → HTML-as-xls, else CSV
- **Header-row detection** — scores rows on distinctness, fill and length; skips banners and spacers
- **Junk-row stripping** — blank rows, `Page n of m`, `Total` summary rows
- **Source fingerprinting** with curated profiles, and **drift detection**: if columns appear that
  the profile can't place, it says the export format may have changed rather than silently mapping
  less
- **Inference** — alias dictionary + token overlap for headers; enum overlap, regex shape (PAN,
  Aadhaar, UAN, IFSC), uniqueness ratio and null rate for values. Weighted 45/55 in favour of
  **values**, because headers lie
- **Bipartite assignment** — greedy by confidence with mutual exclusion, so two columns can't claim
  the same target
- **Transforms** — HTML entity decoding before enum matching, per-column date-format resolution
  (`31-Feb` correctly rejected), Excel serial dates, Indian lakh grouping (`₹ 12,50,000`), phone
  normalisation, one-to-many name splitting
- **Validation** — required, enum against live master data, uniqueness, type, email format
- **Dependency-ordered dispatch** via topological sort
- **Firestore persistence** for runs, employees and saved profiles

## What's simulated

- Per-type dispatch has a fixed delay for visibility; only the employee type actually writes rows
- Org master data (departments, job titles, locations) is seeded rather than read from a live org
- No auth — the app is open, since there is no tenant to scope to
- The Superworks type codes and template names mirror the real importers but call nothing real

---

## Architecture

```
src/
  app/
    page.jsx              wizard orchestration
    history/page.jsx      import runs + audit trail
    globals.css           Superworks tokens + product-accurate components
  components/
    Shell.jsx             top bar, side nav, content header (mirrors the product import screen)
    StepSource / StepMapping / StepValidate / StepImport
    ui.jsx                Button, Tag, Card, Alert, Stat, Spinner
  lib/
    parse.jsx             sniffing, header detection, junk stripping
    profiles.jsx          fingerprints, curated profiles, drift, learn-from-mapping
    infer.jsx             header + value-shape scoring, assignment
    transform.jsx         entity decode, dates, numbers, enums, name split
    validate.jsx          record building, validation, group-by-reason, split-by-type
    mapping.jsx           profile-first / inference-second orchestration
    schema.jsx            Superworks target schema + type registry + topo sort
    db.jsx                Firestore with localStorage fallback
    fixtures.jsx          demo data
```

The `lib/` modules are pure and UI-free — the pipeline can be tested without rendering anything.

---

## Design

Colours, type and component metrics are transcribed from the real product stylesheets, not eyeballed:

| Token | Value | Source |
|---|---|---|
| Primary | `#007aff` | `framework/scss/_variable.scss` |
| Title / body | `#1e2538` / `#73788b` | same |
| Surface / header / row | `#fff` / `#fafafb` / `#f8f9ff` | same |
| Table header | 45px, weight 600, `#fafafb` | `hrms/src/styles/components/_table.scss` |
| Table cell | 14px/16px, weight 500, padding `5px 20px` | same |
| Content header | 61px, padding `10px 20px` | `hrms/src/styles/common/_company-onboard-layout.scss` |
| Sidebar | 270px | `hrms/src/styles/app/settings/_settings.scss` |
| Font | Mulish, body weight 500 | `_mixins.scss` / `_typography.scss` |

> The product sets `html { font-size: 62.5% }` so `1rem = 10px`. This app keeps the browser default
> so Tailwind's scale stays correct, and expresses the product's values in **px**. Copying the rem
> numbers across without converting renders everything at 1.6× — worth knowing before you edit.

---

## Data

All fixtures are dummy data authored for this prototype. **No production or real customer data**,
and no third-party product is named anywhere in the app.

## Tools declared

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Styling | Tailwind CSS 4 with Superworks design tokens |
| Spreadsheet parsing | `xlsx` (SheetJS) |
| Backend | Firebase Firestore |
| Fonts | Mulish (`next/font`) |
| AI assistance | Claude (Claude Code) — problem discovery, codebase verification, implementation |
