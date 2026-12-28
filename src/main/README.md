# Q1 Solution: website and dashboard

Website for **Q1 Solution**, an AI and IT services company (AI agents, websites and redesign, mobile apps, automation, custom software and ERP, cloud and IT support), with an admin dashboard that controls all of its content.

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, React Router 7
- **Backend:** Node.js 22, Express 5
- **Storage:** JSON files (no database needed)

## Quick start (conda, recommended)

Node.js runs inside its own conda environment, `venv_qonesolution`, and npm packages go into `./node_modules`. Nothing is installed globally, so the rest of your system is not touched.

```bash
cd src/main
bash scripts/setup-conda.sh      # first time only: creates the env, runs npm ci, creates .env
conda activate venv_qonesolution
npm run dev
```

- Website: http://localhost:5173
- Dashboard: http://localhost:5173/admin (first sign-in: email `admin`, password from `ADMIN_PASSWORD` in `.env`)

Before going live, sign in and change the owner's email and password under **My account** (see [Team accounts](#team-accounts-and-access)).

To remove everything later: `conda env remove -n venv_qonesolution`, then delete `node_modules/`.

<details>
<summary>Without conda</summary>

Use any Node.js 20.19 or newer (for example with nvm):

```bash
cd src/main
npm ci
cp .env.example .env
npm run dev
```
</details>

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API on port 4000 and Vite dev server on port 5173, both with auto reload |
| `npm run build` | Builds the site into `dist/` (copies the demo websites in first) |
| `npm run demos` | Copies `../../demos` into `public/demos`; also runs automatically before `dev` and `build` |
| `npm start` | Production: serves the built site, the API and uploads on `PORT` (default 4000) |
| `npm run setup` | Same as `bash scripts/setup-conda.sh` |

## About film: voice-over, music and MP4

The About film is drawn in code (`src/site/brandfilm.jsx`): every chapter is an animation driven by one clock, so the site plays it without a heavy video file. Texts, chapters, countries and project recordings are edited in the dashboard under **Company → About film (video)**.

**Sound.** The English voice-over is made with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), a free, open-source text-to-speech (Apache 2.0) that runs offline. The narrator is `am_michael`; to try another, listen to the samples in `../../media/voice-samples/` and run the script with e.g. `FILM_VOICE=bm_george`. The background music (piano, strings, drums and builds that follow the chapters) is composed by the same script, so there is no copyrighted music. On the site the narration audio is the master clock, so picture and voice stay in sync, and the parts of the "What we build" and "Our products" chapters change exactly on the narrator's sentences.

Everything runs in the one conda env, `venv_qonesolution` (Node + Python + Kokoro). The voice model (~350 MB) lives outside the project in `../../media/voices/` (`kokoro-v1.0.onnx`, `voices-v1.0.bin` from the [kokoro-onnx releases](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)).

The founder chapter shows client visits from Dhaka on the map (no photos). The founder name for it is set in the dashboard.

```bash
# after changing a chapter's "Voice-over" text in the dashboard:
conda run -n venv_qonesolution python scripts/media/build-film-audio.py
#  → public/film/story-audio.m4a, narration.json (chapter timings + captions), story-captions.srt

# render the film to an MP4 with sound (dev server must be running, Chrome + ffmpeg needed, ~15 min):
conda run -n venv_qonesolution node scripts/media/export-film.mjs ../../media/q1-solution-story.mp4
```

`/dev/film` (development only) shows the film alone and exposes `window.__film.seek(seconds)` for the export. The rendered copy and its subtitles are in `../../media/` (`q1-solution-story.mp4`, `.srt`), ready for Facebook, YouTube or presentations.

To narrate with your own voice instead: record each chapter's voice-over text, replace `public/film/story-audio.m4a` with your recording, and keep the chapter timings in `narration.json` in step.

## Production

```bash
npm ci
npm run build
npm start
```

Or with Docker (optional, for a VPS or any Docker host):

```bash
cp .env.example .env    # set ADMIN_PASSWORD
docker compose up -d --build
```

The site runs on http://localhost:4000. Content, enquiries and uploads are kept in `server/data/` and `server/uploads/` on the host.

> Hosting: the site needs Node.js on the server. Check that your Hostinger plan supports Node.js apps before deploying there.

## Environment variables (`.env`)

| Name | Default | Meaning |
|---|---|---|
| `PORT` | `4000` | Port for the API and the production site |
| `OWNER_EMAIL`, `OWNER_NAME` | `admin`, `Owner` | First start only: the owner account's sign-in and name |
| `ADMIN_PASSWORD` | `admin123` | First start only: the owner's first password. **Change it** under My account |
| `AUTH_SECRET` | generated | Secret used to sign login tokens. Generated and saved in `server/data/.secret` if empty |
| `MAX_UPLOAD_MB` | `10` | Largest image upload in MB |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | empty | Optional. Lets the lead finder send emails from the dashboard. Use a mailbox on your own domain (Hostinger: `smtp.hostinger.com`, port `465`) |

## Project structure

```
src/main/
├── index.html              page shell (fonts, favicon, early dark-mode script)
├── public/
│   ├── brand/              logo.svg, logo.png, favicon, original logo files
│   ├── film/               About film: project screenshots and clips, narration audio, captions
│   └── team/               illustrated placeholder portraits (replace with real photos)
├── server/
│   ├── index.js            Express API, auth, uploads, production static server
│   ├── store.js            JSON file storage and daily backups
│   └── defaultContent.js   all demo/default website content
├── src/
│   ├── site/               public website (pages, sections, layout, mock screens)
│   ├── admin/              dashboard (editors, form fields, schemas)
│   └── lib/                API client, content context, icons, theme
├── scripts/
│   ├── setup-conda.sh      one-time conda setup
│   ├── copy-demos.mjs      copies ../../demos into public/demos
│   └── media/              About film: voice-over + music (build-film-audio.py), MP4 export (export-film.mjs)
├── environment.yml         conda environment (Node.js 22, Python 3.11 for the film audio)
└── Dockerfile, docker-compose.yml
```

## Pages

| URL | What it is |
|---|---|
| `/` | Home: hero, client logos, showreel (animated video), services, AI showcase, products, solution finder, work, live demo websites, case study preview, why us, process, testimonials, about, founder, tech stack, pricing, FAQ, contact |
| `/services`, `/services/:id` | All services, and a page for each (incl. Website Redesign) |
| `/products`, `/products/:id` | SaaS products: Q ERP and Q Baccarat, each with an animated "how it works" demo |
| `/portfolio`, `/portfolio/:id` | Live demo websites, then all projects with a category filter |
| `/case-studies`, `/case-study/:id` | Full case studies: redesign (before/after slider), speed (side-by-side load race and scores), platform builds |
| `/pricing` | Packages in tabs |
| `/about`, `/team`, `/careers` | Company pages (team of 27 in 6 groups). About has the brand film |
| `/hire-us` | Hire Us page with a quick hiring form |
| `/contact` | Email, phone/WhatsApp (Bangladesh and South Korea), Messenger, form, offices map |
| `/legal/:id` | Privacy policy, terms and other pages |
| `/demos/<site>/` | The seven static demo websites (see `../../demos/README.md`) |

The site has a light/dark toggle (sun/moon button). The dashboard always stays light.

## Dashboard (`/admin`)

| Page | What it controls |
|---|---|
| Overview | Counts, latest enquiries, and a "Before you launch" checklist of demo content still showing |
| Enquiries | Messages from all forms. Status, notes, reply on WhatsApp or by email, CSV export |
| Showreel video | Scenes, captions, stats and years of the animated showreel. Paste a YouTube/Vimeo/MP4 link to show a real video instead |
| Hero, Sections & order | Home page headline, tiles, section order and headings (wrap words in `*stars*` to colour them) |
| AI chat demo, Solution finder, Why us & process, Tech stack | Home page blocks |
| Case studies, Services, Products, Portfolio | Add, edit, hide, reorder, duplicate, delete. Each item gets its own page. Portfolio items can point to a live demo (URL `/demos/<site>/`, link text "Live demo") or to a real client website. See "Portfolio: demo sites and client websites" below. Items marked **Sample** are made-up examples and show in the launch checklist until replaced |
| Client logos, Testimonials, Pricing, FAQ | Same controls |
| About & founder, Team, Hire Us page, Careers, Legal pages | Company content |
| About film (video) | The documentary-style film on the About page: chapter texts and order, work screenshots (`public/film/`), client countries on the world map, numbers. Paste a real video link to replace it |
| Media library | Upload and delete images |
| Settings | Brand, logo, colours, email, phone numbers (each with a WhatsApp switch), Messenger, header buttons, offices, social links, SEO, **backup download** |
| Team accounts | Add accounts, pick a role and tick what each person can use, switch off or remove, recent activity (owner and managers) |
| My account | Your own name, sign-in email and password (everyone) |

## Team accounts and access

Every person who uses the dashboard has their own account (email + password) and sees only the parts they are allowed to use. The server checks every request, so hidden pages cannot be reached by calling the API directly either.

| Role | Can use | Accounts |
|---|---|---|
| **Owner** (one) | Everything, incl. Settings, backup and all accounts | Manages everyone. Nobody can change, switch off or remove the owner |
| **Manager** | Enquiries, lead finder, custom offers, home page, services & products, portfolio & case studies, pricing & FAQ, company pages, media | Adds, changes, switches off and removes Marketing, Support and Custom accounts, never the owner or another manager. Can only give access they have themselves |
| **Marketing** | Home page, services & products, portfolio & case studies, company pages, media | — |
| **Sales & support** | Enquiries, lead finder & outreach, custom offers | — |
| **Custom** | Only the boxes ticked for that person | — |

- The roles are starting points: the tick boxes on **Team accounts** decide what each person can use (areas are defined in `server/permissions.js`). Give a manager **Settings & backup** too if they should change phone numbers or download backups.
- New accounts get a random password to send to the person; they change it under **My account**.
- Switching an account off, changing its access or setting a new password signs that person out everywhere at once.
- **Team accounts → Recent activity** shows who signed in and what they saved (last 500 actions).
- First start: if there are no accounts yet, the owner is created from `OWNER_EMAIL` (default `admin`) and `ADMIN_PASSWORD`. After that the `.env` values are not used for signing in.
- Locked out as the owner: stop the server, delete `server/data/users.json` (this removes all accounts), set `ADMIN_PASSWORD` in `.env` and start again.

## Pricing, custom offers and lead finder

**Pricing (Dashboard → Pricing).** Every package has a Bangladesh price (৳) and an International price ($). Visitors switch with the “Bangladesh / International” buttons on `/pricing` and the home page; the first choice comes from their time zone (Bangladesh → ৳, everyone else → $) and `?region=bd` or `?region=intl` in a link forces one. “Show to” can hide a package in one region.

**Custom offers (Dashboard → Custom offers).** A personal price list for one client at a private link `/offer/<code>` (not in Google, no site menu). Add items from your packages or custom ones, change prices, give a discount (amount or %), set a validity date and terms. Share by WhatsApp, email or copy the link; the dashboard shows when the client opens it. When they accept, the offer is marked Accepted and appears in Enquiries as Won. The internal note is never shown to the client. “New link” stops the old link. Stored in `server/data/offers.json`.

**Lead finder (Dashboard → Lead finder).**

- **Find leads**: pick a country, city, business type and what you want to sell (new website, redesign, app, AI). It searches OpenStreetMap (free public data, via Nominatim and Overpass), skips businesses you already have, then checks each website in the background: https, mobile-friendly, speed, last copyright year, site builder, and emails / Facebook / Instagram / WhatsApp found on the site.
- **Score**: 0–100 and grade A/B/C = can we reach them (email, phone, WhatsApp, Facebook) + do they need it (e.g. no website, slow or old site) + does the business type fit. The reasons are shown with each lead.
- **Saved searches** run by themselves once a day, one city after the other, so each day brings new places.
- **CSV import** for lists from other tools (Google Maps exports, LinkedIn, directories, fairs). Columns are matched automatically; duplicates and do-not-contact entries are skipped. **Export CSV** downloads all leads.
- **Contact**: each lead shows a ready message from a template (with the business name, city, website problems and your starting price filled in). One click opens WhatsApp with the message, your email app, a phone call or their Facebook page, and the contact is recorded in the lead's history. With `SMTP_*` set, emails can also be sent from the dashboard, one by one with a pause, up to the daily limit (default 50). The rest wait in a queue for the next day.
- **Rules built in**: every email has an unsubscribe link (set the website address under Messages & email) and a “reply STOP” line; unsubscribes and “Do not contact” leads are never emailed or added again. WhatsApp messages are never sent automatically (that gets numbers banned); you press send yourself.
- **Honest limits**: Facebook and Google Maps are not scraped (against their terms; accounts and servers get blocked). OpenStreetMap is very good in the UK, Europe, the US, the Gulf and Korea; in Bangladesh many places have no phone number on the map, so results are smaller there (e.g. Dhaka, 10 km, companies: ~470 places, ~130 with contact details). Import your own lists for more.
- Stored in `server/data/prospects.json`, `prospect-searches.json`, `outreach.json` (templates, settings, send queue) and `suppression.json` (do-not-contact). Code: `server/prospects.js`, `server/prospectData.js` (countries, categories, scoring, templates).

## Data and Git

These are **not** committed (see `.gitignore`):

- `.env`: passwords and secrets
- `server/data/`: live content edited in the dashboard, enquiries (personal data), dashboard accounts (`users.json`, password hashes only), activity log, offers, lead finder data, daily backups, login secret
- `server/uploads/`: images uploaded in the dashboard
- `node_modules/`, `dist/`, `public/demos/` (copied from `../../demos` on every dev/build)
- The top-level `../../media/` folder (voice model, raw footage, rendered film, print PDFs), except the
  business-card and prospectus scripts. See the [main README](../../README.md#print-materials).

A fresh clone starts from `server/defaultContent.js`. After you start editing in the dashboard, back up `server/data/` and `server/uploads/` (or use **Settings → Download backup**) and copy them when you move servers. If you want an edited version to become the new default, update `server/defaultContent.js`.

## Security

- Every dashboard user has their own account; passwords are stored only as scrypt hashes. Login uses a signed token (7 days) that stops working at once when the account is switched off or its password or access changes. Login and forms are rate-limited.
- Access is checked on the server for every request (`server/permissions.js`), not only hidden in the menu.
- Uploads accept images only; uploaded SVGs are served with a strict Content-Security-Policy.
- Forms have a honeypot field against spam bots.
- CSV exports are protected against spreadsheet formula injection.

## Portfolio: demo sites and client websites

The portfolio holds two kinds of project, and both can show in the **Live websites** section.

- **Our demo sites** live in `demos/` and open at `/demos/<folder>/`. They show in the Live websites section automatically.
- **Client websites**: in the dashboard, go to **Portfolio → Add from website**. Type the domain (for example `client.com`) and press **Read website**.
  - The server opens the site and reads its name, description and share image. Only public addresses are allowed.
  - The share image is saved to the media library.
  - Check the details, press **Add to portfolio**, then **Save changes**.

Each project has these settings:

| Setting | Options |
|---|---|
| Project type | Client project, our demo website, or concept / sample (for your own filtering) |
| Picture in the frame | Automatic (cover image, or the illustration), cover image, automatic screenshot of the website, the live website itself scaled down, or the illustration |
| List in "Live websites" section | Automatic (demo links only), yes, or no |
| Eye icon | Shows or hides the project everywhere on the site |

Notes on the picture options:

- **Automatic screenshot** uses the free WordPress mShots service (`s0.wp.com/mshots`), which receives the website address. The first image can take about a minute to appear.
- **Live website** loads the real site in a frame. It only works for sites that allow being framed.
- For speed, a cover image is best for most projects.
