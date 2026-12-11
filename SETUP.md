# Pocket Ledger

Personal monthly costs + bike/car fuel and service log.
Your data lives in **your own Google Sheet**. The app is a free website on **GitHub Pages** that you can install on your phone.

```
Phone / PC  ──►  GitHub Pages (this app, no data)  ──►  Google Apps Script (checks password)  ──►  Your Google Sheet
```

---

## Setup (about 15 minutes, one time)

### Step 1 — Make the Google Sheet
1. Open <https://sheets.new> (signed in to your Google account).
2. Name it **Pocket Ledger**.

### Step 2 — Add the server code
1. In the sheet: **Extensions › Apps Script**.
2. Delete everything in `Code.gs`, then paste the whole file **`backend/Code.gs`** from this folder. Press **Save** (disk icon).
3. In the function dropdown at the top choose **`initialSetup`** and press **Run**.
4. Google asks for permission → **Review permissions** → pick your account → **Advanced** → **Go to … (unsafe)** → **Allow**.
   (It says "unsafe" only because it is your own private script, not a published app.)
5. The **Execution log** at the bottom says **Ready. Sign in with username "rony"**.
   Your sheet now has the tabs Expenses, Fuel, Service, Vehicles, Categories, Settings and Summary.

> Your first sign-in is set at the top of `Code.gs`: `INITIAL_USERNAME = 'rony'`, `INITIAL_PASSWORD = 'Rony123@'`.
> That file stays private inside your Google account. **Never upload `backend/Code.gs` to GitHub.**

### Step 3 — Publish the server
1. Top right: **Deploy › New deployment**.
2. Gear icon › **Web app**.
3. **Execute as: Me**, **Who has access: Anyone**. (Anyone can *reach* it; nobody can read anything without your password.)
4. **Deploy** → copy the **Web app URL** (it ends with `/exec`).

### Step 4 — Put the URL into the app
Open **`config.js`** and paste the URL between the quotes:
```js
window.PL_CONFIG = {
  apiUrl: 'https://script.google.com/macros/s/AKfy.../exec'
};
```
This is the only file you ever edit. The URL is not a secret.

### Step 5 — Put the app on GitHub Pages
1. On <https://github.com/new> create a repository, e.g. **`pocket-ledger`**, **Public**, then **Create repository**.
2. Click **uploading an existing file**. Drag in only these:
   `index.html`, `app.js`, `app.css`, `config.js`, `sw.js`, `manifest.webmanifest` and the `icons` folder.
   **Do not upload `backend` or `tests`** (`backend/Code.gs` contains your first password).
   → **Commit changes**.
3. Repository **Settings › Pages** → Source: **Deploy from a branch** → Branch **main**, folder **/ (root)** → **Save**.
4. After 1–2 minutes your app is at **`https://<your-username>.github.io/pocket-ledger/`**.

### Step 6 — Open it on your phone (S24+)
1. Open the link in **Chrome**.
2. Sign in: username **rony**, password **Rony123@**. Tick *Keep me signed in for 1 week*.
3. Recommended: **Settings › Change password** to something only you know (the server then forgets Rony123@).
4. Let Chrome **save the password**. Next time Chrome fills it with your **fingerprint**.
5. Chrome menu **⋮ › Add to Home screen › Install**. Now it opens like a normal app, full screen.

Done. On your PC just open the link and sign in.

---

## Daily use
| To do | How |
|---|---|
| Add a cost | Big **+** button → amount → category → Save (date is today; tap to change) |
| Add many | **Save & add another** |
| Fuel / service | **Bike** tab → **Add fuel** or **Add service** |
| Edit / delete | Tap any entry |
| Mileage | Tick **Filled to full tank** when you fill up. Mileage = km since last full fill ÷ litres (partial fills are added in) |
| Fuel row | Shows litres · km since the previous fill · total paid, with the mileage badge on the right |
| Distance | Bike tab › **Distance**: your usual km per month, this month so far, and a forecast for the month end (with the fuel it will need) |
| Service due date | Bike tab › **Set date** (or the optional *Next service date* when you add a service, or in the vehicle settings). The card counts down the days and turns red when overdue. Tap it to change or turn it off |
| Add a car | Settings › Vehicles › **Add bike or car**. The Bike tab becomes **Vehicles** with a switcher |
| Offline | Keep adding; it syncs by itself when you are back online |

## Typing rows straight into the Google Sheet
You can add or fix entries in the sheet itself. Rules:
- **Leave ID, CreatedAt and UpdatedAt empty**: they are filled in when the app next opens.
- **Date**: a normal date (e.g. 11/12/2026 or 2026-12-11). **Amount / Litres / Odometer**: plain numbers, no ৳ sign.
- **Expenses › Category**: type a category name. Letter case doesn't matter. A new name is added to Categories by itself.
- **Fuel / Service › Vehicle**: type the vehicle name, e.g. `My bike`. Leave it empty to use your first vehicle.
- **Fuel › FullTank**: empty or TRUE = full tank, FALSE = partial fill.
- **Vehicles › NextServiceDate** (last column): the target date for the next service. Empty = no service reminder.
- Rows without a date or amount are ignored until you finish them.
- Deleting a row in the sheet deletes it in the app.

The app notices sheet edits by itself (a trigger made by `initialSetup`) and shows them the next time it opens or refreshes.

## Changing things later
> **Update to 1.1 (service due date + distance forecast):** upload the new `app.js`, `app.css` and `sw.js` to GitHub, and paste the new `Code.gs` → run **`initialSetup`** → **New version** deploy (steps below). `initialSetup` adds the *NextServiceDate* column to Vehicles; your data does not move.

- **Web app files** (`app.js`, `app.css`, …): upload the new file to GitHub again. Phones get it automatically the next time the app is opened.
- **Server code** (`Code.gs`): paste the new code (keep your own `INITIAL_PASSWORD` line), **Save**, run **`initialSetup`** once more (safe, keeps data and password), then **Deploy › Manage deployments › pencil icon › Version: New version › Deploy**. The URL stays the same.
- **Forgot password**: in Apps Script run **`resetPassword`**. Sign-in goes back to `INITIAL_USERNAME` / `INITIAL_PASSWORD` at the top of `Code.gs` (rony / Rony123@ unless you edit them first). All data is kept; all devices are signed out.

## Security, in short
- The GitHub code contains **no data, no password, no keys**. Only the server URL, which is useless without your username and password.
- Your password is stored only as a salted hash in the script's private settings (not in the sheet). After you change it in the app, the first password in `Code.gs` no longer works.
- Each device gets its own session key (1 week, or 12 hours if not ticked). **Settings › Sign out on all devices** cancels all of them.
- 5 wrong passwords lock sign-in for 15 minutes. Devices that are already signed in keep working.
- The server checks every value again and writes all text as plain text (no formulas can be injected into your sheet).
- The page only runs its own scripts and only talks to Google (Content-Security-Policy). No ads, trackers or outside libraries.
- **Lock app** removes the key and the saved copy of your data from that device.
- Your Google account protects the sheet itself, so keep 2-step verification on.

## Speed
- The app opens instantly from a copy saved on the phone, then refreshes quietly.
- Saving is instant on screen; it is sent to Google in the background (Google takes ~1–2 s per request).
- When nothing changed, a refresh doesn't even open the sheet.

## Troubleshooting
| Problem | Fix |
|---|---|
| "The server did not answer properly" | Deployment must be **Execute as: Me** and **Anyone**. After changing code, deploy a **New version**. |
| "Almost ready: put your Apps Script…" | `config.js` still has an empty `apiUrl`. |
| "Too many wrong tries" | Wait 15 minutes. |
| "Not set up yet" on the sign-in page | Run `initialSetup` in Apps Script (Step 2). |
| Changes not showing on phone | Close and reopen the app twice (first open downloads the new version). |
| Summary tab shows an error | It's only a bonus view; the app doesn't use it. |

## For developers
`tests/` holds automatic tests that run the server code on a simulated Google Sheet and drive Chrome like a phone. See `tests/HOW_TO_RUN.txt`. Not needed for normal use.
