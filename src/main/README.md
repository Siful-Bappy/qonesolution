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
- Dashboard: http://localhost:5173/admin (password from `ADMIN_PASSWORD` in `.env`)

Before going live, open `.env` and set a strong `ADMIN_PASSWORD`.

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
| `ADMIN_PASSWORD` | `admin123` | Dashboard password. **Change it.** |
| `AUTH_SECRET` | generated | Secret used to sign login tokens. Generated and saved in `server/data/.secret` if empty |
| `MAX_UPLOAD_MB` | `10` | Largest image upload in MB |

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
| Case studies, Services, Products, Portfolio | Add, edit, hide, reorder, duplicate, delete. Each item gets its own page. Portfolio items can point to a live demo (URL `/demos/<site>/`, link text "Live demo"). Items marked **Sample** are made-up examples and show in the launch checklist until replaced |
| Client logos, Testimonials, Pricing, FAQ | Same controls |
| About & founder, Team, Hire Us page, Careers, Legal pages | Company content |
| About film (video) | The documentary-style film on the About page: chapter texts and order, work screenshots (`public/film/`), client countries on the world map, numbers. Paste a real video link to replace it |
| Media library | Upload and delete images |
| Settings | Brand, logo, colours, email, phone numbers (each with a WhatsApp switch), Messenger, header buttons, offices, social links, SEO, **backup download** |

## Data and Git

These are **not** committed (see `.gitignore`):

- `.env`: passwords and secrets
- `server/data/`: live content edited in the dashboard, enquiries (personal data), daily backups, login secret
- `server/uploads/`: images uploaded in the dashboard
- `node_modules/`, `dist/`, `public/demos/` (copied from `../../demos` on every dev/build)
- The top-level `../../media/` folder (voice model, raw footage, rendered film, print PDFs), except the
  business-card and prospectus scripts. See the [main README](../../README.md#print-materials).

A fresh clone starts from `server/defaultContent.js`. After you start editing in the dashboard, back up `server/data/` and `server/uploads/` (or use **Settings → Download backup**) and copy them when you move servers. If you want an edited version to become the new default, update `server/defaultContent.js`.

## Security

- Dashboard login uses a signed token (7 days). Login and forms are rate-limited.
- Uploads accept images only; uploaded SVGs are served with a strict Content-Security-Policy.
- Forms have a honeypot field against spam bots.
- CSV exports are protected against spreadsheet formula injection.
