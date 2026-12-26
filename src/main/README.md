# Q1 Solution: website and dashboard

Website for **Q1 Solution**, an AI and IT services company (AI agents, websites and redesign, mobile apps, automation, custom software and ERP, cloud and IT support), with an admin dashboard that controls all of its content.

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, React Router 7
- **Backend:** Node.js 22, Express 5
- **Storage:** JSON files (no database needed)

## Quick start (conda, recommended)

Node.js runs inside its own conda environment, `venv-qonesolution`, and npm packages go into `./node_modules`. Nothing is installed globally, so the rest of your system is not touched.

```bash
cd src/main
bash scripts/setup-conda.sh      # first time only: creates the env, runs npm ci, creates .env
conda activate venv-qonesolution
npm run dev
```

- Website: http://localhost:5173
- Dashboard: http://localhost:5173/admin (password from `ADMIN_PASSWORD` in `.env`)

Before going live, open `.env` and set a strong `ADMIN_PASSWORD`.

To remove everything later: `conda env remove -n venv-qonesolution`, then delete `node_modules/`.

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
| `npm run build` | Builds the site into `dist/` |
| `npm start` | Production: serves the built site, the API and uploads on `PORT` (default 4000) |
| `npm run setup` | Same as `bash scripts/setup-conda.sh` |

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
│   └── team/               illustrated placeholder portraits (replace with real photos)
├── server/
│   ├── index.js            Express API, auth, uploads, production static server
│   ├── store.js            JSON file storage and daily backups
│   └── defaultContent.js   all demo/default website content
├── src/
│   ├── site/               public website (pages, sections, layout, mock screens)
│   ├── admin/              dashboard (editors, form fields, schemas)
│   └── lib/                API client, content context, icons, theme
├── scripts/setup-conda.sh  one-time conda setup
├── environment.yml         conda environment (Node.js 22)
└── Dockerfile, docker-compose.yml
```

## Pages

| URL | What it is |
|---|---|
| `/` | Home: hero, client logos, services, AI showcase, products, solution finder, work, case study preview, why us, process, testimonials, about, founder, tech stack, pricing, FAQ, contact |
| `/services`, `/services/:id` | All services, and a page for each (incl. Website Redesign) |
| `/products`, `/products/:id` | SaaS products: Q ERP and Q Baccarat |
| `/portfolio`, `/portfolio/:id` | Projects with a category filter |
| `/case-studies`, `/case-study/:id` | Full case studies with before/after sliders and results |
| `/pricing` | Packages in tabs |
| `/about`, `/team`, `/careers` | Company pages (team of 24 in 5 groups) |
| `/hire-us` | Hire Us page with a quick hiring form |
| `/contact` | Email, phone/WhatsApp (Bangladesh and South Korea), Messenger, form, offices map |
| `/legal/:id` | Privacy policy, terms and other pages |

The site has a light/dark toggle (sun/moon button). The dashboard always stays light.

## Dashboard (`/admin`)

| Page | What it controls |
|---|---|
| Overview | Counts, latest enquiries, and a "Before you launch" checklist of demo content still showing |
| Enquiries | Messages from all forms. Status, notes, reply on WhatsApp or by email, CSV export |
| Hero, Sections & order | Home page headline, tiles, section order and headings (wrap words in `*stars*` to colour them) |
| AI chat demo, Solution finder, Why us & process, Tech stack | Home page blocks |
| Case studies, Services, Products, Portfolio | Add, edit, hide, reorder, duplicate, delete. Each item gets its own page |
| Client logos, Testimonials, Pricing, FAQ | Same controls |
| About & founder, Team, Hire Us page, Careers, Legal pages | Company content |
| Media library | Upload and delete images |
| Settings | Brand, logo, colours, email, phone numbers (each with a WhatsApp switch), Messenger, header buttons, offices, social links, SEO, **backup download** |

## Data and Git

These are **not** committed (see `.gitignore`):

- `.env`: passwords and secrets
- `server/data/`: live content edited in the dashboard, enquiries (personal data), daily backups, login secret
- `server/uploads/`: images uploaded in the dashboard
- `node_modules/`, `dist/`

A fresh clone starts from `server/defaultContent.js`. After you start editing in the dashboard, back up `server/data/` and `server/uploads/` (or use **Settings → Download backup**) and copy them when you move servers. If you want an edited version to become the new default, update `server/defaultContent.js`.

## Security

- Dashboard login uses a signed token (7 days). Login and forms are rate-limited.
- Uploads accept images only; uploaded SVGs are served with a strict Content-Security-Policy.
- Forms have a honeypot field against spam bots.
- CSV exports are protected against spreadsheet formula injection.
