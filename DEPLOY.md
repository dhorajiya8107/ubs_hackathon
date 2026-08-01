# Deploying to Vercel

Next.js 16 needs no special configuration — Vercel detects it. The only two
things that need attention are **environment variables** and **Firestore rules**.

---

## 1. Environment variables

`.env.local` is gitignored and is **not** uploaded. Without these set in Vercel
the app still runs, but it silently falls back to `localStorage` and the badge in
the header reads *Local storage* instead of *Firestore*.

Add each of these in **Vercel → Project → Settings → Environment Variables**,
for **Production, Preview and Development**:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIzaSyCQm5XA1qYmF1WgPlcr0w5_X4VGQ_PcZWw` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `formgroup-f3822.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | `https://formgroup-f3822-default-rtdb.firebaseio.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `formgroup-f3822` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `formgroup-f3822.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `181896960095` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:181896960095:web:5dce764a4cda05d453a3ea` |

`NEXT_PUBLIC_*` values are compiled into the client bundle, so they are public by
design. That is normal for Firebase web apps — the key identifies the project, it
does not authorise anything. **What actually protects the data is the security
rules below.**

Environment variables are read at **build** time. After adding them, redeploy.

---

## 2. Firestore rules — read this before sharing the URL

A deployed URL is public. If the project is still in **test mode**, anyone who
opens it can read and write every collection, and test mode expires after 30 days
and then denies everything — which looks exactly like the app breaking.

Set rules deliberately in **Firebase Console → Firestore → Rules**.

### For the hackathon demo (open, but time-boxed and explicit)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Demo only. Anyone with the URL can read and write.
    // Set the date past the event, not months out.
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2026, 8, 31);
    }
  }
}
```

### Read-only public demo (safer if you are sharing the link widely)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /importTemplates/{doc} { allow read: if true; allow write: if false; }
    match /masterData/{doc}      { allow read: if true; allow write: if false; }
    match /{document=**}         { allow read: if true; allow write: if false; }
  }
}
```

Writes will fail, the app falls back to `localStorage`, and the header badge says
so. The demo still works end to end — nothing is silently lost.

> Whichever you choose, remember the app **degrades rather than breaks**: if
> Firestore rejects a write it stores locally and shows the reason. That is
> deliberate, but it means a rules problem is easy to miss unless you watch the
> badge.

---

## 3. Deploy

### Option A — Vercel CLI (fastest, no GitHub needed)

```bash
cd D:\hackathon
npx vercel login      # opens a browser
npx vercel            # preview deployment, answer the prompts
npx vercel --prod     # production
```

Add the environment variables when prompted, or afterwards in the dashboard and
redeploy.

### Option B — GitHub + Vercel dashboard

```bash
cd D:\hackathon
git add -A
git commit -m "Data Migration & Mapper"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Then **vercel.com → Add New → Project → Import** the repo. Framework is detected
as Next.js; leave the build settings alone. Add the environment variables before
the first deploy.

---

## 4. After deploying — check these four things

1. Header badge reads **Firestore · formgroup-f3822**, not *Local storage*.
2. Step 1 shows **schema driven by Firestore** and the counts 64 / 25 / 11.
3. **Download .xlsx** produces a file whose header row is frozen and whose
   Gender cell has a dropdown.
4. Run one import end to end and confirm it appears under **Import history**.

If (1) fails, the environment variables are missing or the build predates them.
If (1) passes but writes do not appear, it is the Firestore rules.

---

## Build

Verified locally:

```
✓ Compiled successfully
Route (app)
┌ ○ /              ├ ○ /employees   ├ ○ /history
├ ○ /implementation├ ○ /master-data └ ○ /profiles
○  (Static)  prerendered as static content
```

Every route is static — no server runtime, so the free tier is sufficient and
there are no cold starts.
