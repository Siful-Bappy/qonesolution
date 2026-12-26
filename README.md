# Q1 Solution

Company website and admin dashboard for **Q1 Solution**: AI agents, websites and redesign, mobile apps, custom software and IT services.

The app lives in [`src/main`](src/main). Full setup and documentation: [src/main/README.md](src/main/README.md).

```bash
cd src/main
bash scripts/setup-conda.sh        # first time: conda env "venv-qonesolution" + npm packages
conda activate venv-qonesolution
npm run dev                        # http://localhost:5173  (dashboard: /admin)
```

Set a strong `ADMIN_PASSWORD` in `src/main/.env` before going live.
