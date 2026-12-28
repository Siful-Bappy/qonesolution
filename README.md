# Q1 Solution

Company website and admin dashboard for **Q1 Solution**: AI agents, websites and redesign, mobile apps, custom software and IT services.

The app lives in [`src/main`](src/main). Full setup and documentation: [src/main/README.md](src/main/README.md).

```bash
cd src/main
bash scripts/setup-conda.sh        # first time: conda env "venv_qonesolution" + npm packages
conda activate venv_qonesolution
npm run dev                        # http://localhost:5173  (dashboard: /admin)
```

First sign-in to the dashboard: email `admin` and the `ADMIN_PASSWORD` from `src/main/.env`. Then change both under **My account**,
and give each team member their own account under **Team accounts** (see [src/main/README.md](src/main/README.md#team-accounts-and-access)).

Sales tools in the dashboard: two-region pricing (৳ / $), private custom offers for one client (`/offer/<code>`),
and a lead finder with website checks, lead scores and email / WhatsApp outreach
(see [src/main/README.md](src/main/README.md#pricing-custom-offers-and-lead-finder)).

## What is in this repository

| Folder | What it is |
|---|---|
| [`src/main`](src/main) | The website and the admin dashboard (React + Node.js) |
| [`demos`](demos) | Fifteen static demo websites, served by the site at `/demos/<site>/` |
| `media/business-card` | Scripts that make the print-ready business cards (PDF + images) |
| `media/prospectus` | Script that makes the 12-page company prospectus (PDF) |

Everything else in `media/` stays on this computer and is not in Git: the voice model, raw photos and
footage, the rendered brand film and the generated PDFs and images. They are large or private, and the
PDFs can be rebuilt from the scripts at any time.

## Print materials

Both run in the same conda env as the site and need Google Chrome (`CHROME=/path/to/chrome` if it is elsewhere).

**Business cards** (89 × 51 mm, 3 mm bleed): the main design is a midnight-blue front with the silver logo and a white back.

```bash
cd media/business-card
conda run -n venv_qonesolution python make-qr.py        # QR code that saves the contact on a phone
conda run -n venv_qonesolution node build-card.mjs      # → q1-card-print.pdf, front/back PNG (600 dpi), preview
```

- Details for the founder's card are in `card.json`; other people have a file in `people/`. For one of them:
  `export CARD=people/sajidul-islam.json OUT=versions/employee-sajidul-islam`, then run the two commands above.
- `build-card-sky.mjs` makes the alternative sky-blue front with the three offices.
- Saved versions are kept in `media/business-card/versions/` (on this computer only).

**Prospectus** (A4, 12 pages):

```bash
cd media/prospectus
conda run -n venv_qonesolution node build-prospectus.mjs
# → q1-prospectus-print.pdf (3 mm bleed, for the printer), q1-prospectus.pdf (to email), pages/*.jpg
```

The prospectus text is in `build-prospectus.mjs`; keep it in line with the website when services, numbers or contacts change.
The pictures of our work come from `src/main/public/film/`.
