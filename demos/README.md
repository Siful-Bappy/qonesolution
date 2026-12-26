# Q1 Solution demo websites

Seven complete demo websites, one per industry. Each one shows prospects in that field what Q1 Solution can build for them. Every site carries a "Designed & developed by Q1 Solution" credit and a demo bar at the top. Checkout and forms show a "this is a demo" message and never send anything.

| Folder | Industry | What to try |
|---|---|---|
| `aurelle-beauty/` | Skincare & cosmetics | Skin quiz, shop by concern, AM/PM routine, cart |
| `luna-fashion/` | Fashion | Size quick-add, lookbook, size guide |
| `gadgethive/` | Electronics | Compare up to 3 products, EMI calculator, filters, deals countdown |
| `careplus-pharmacy/` | Online pharmacy | Search, prescription upload, live order tracking |
| `bazaro-marketplace/` | Multi-vendor marketplace | Flash sale, vouchers, category filter, seller signup |
| `globalpath-study/` | Study abroad | Course finder, destinations, eligibility checker, counselling booking |
| `sattva-yoga/` | Yoga & wellness | Weekly class schedule with booking, memberships, retreat, online classes |

All sites are plain HTML, CSS and JavaScript. They need no build step and no server code, so they run on any Hostinger plan.

## Shared kit

`_kit/` holds the parts every site shares: the demo bar, the credit, the cart drawer, pop-ups and the product drawings.

- Edit files in `_kit/`, then run `./sync-kit.sh`. It copies the kit into each site's `kit/` folder.
- Each site folder is then complete on its own and can be uploaded as-is.
- **Agency link:** `AGENCY_URL` at the top of `_kit/q1-kit.js` is set to `https://qonesolution.com`. If the agency site lives at another address, change that one line and run `./sync-kit.sh`.

## Preview locally

```bash
cd demos
python3 -m http.server 8090
# open http://localhost:8090/aurelle-beauty/
```

## How they appear on the main website

The main site serves the demos itself at `/demos/<folder>/`. `npm run dev` and `npm run build` in `src/main` copy this folder into `src/main/public/demos` automatically (script: `src/main/scripts/copy-demos.mjs`).

- In the dashboard, each portfolio project that has a demo carries a URL such as `/demos/aurelle-beauty/` and the link text "Live demo".
- Those projects appear in the "Live demo websites" section on the Home and Portfolio pages.

## Put a demo on its own subdomain (Hostinger)

Do this if you want addresses like `beauty.qonesolution.com`.

1. In hPanel, go to **Domains → Subdomains** and create the subdomain (for example `beauty`). Hostinger creates a folder for it, such as `public_html/beauty`.
2. Run `./sync-kit.sh`.
3. Upload the **contents** of the site folder (for example everything inside `aurelle-beauty/`, including `kit/`) into that subdomain folder, using File Manager or FTP.
4. Turn on SSL for the subdomain in hPanel.
5. In the dashboard (Portfolio → the project), change the URL from `/demos/aurelle-beauty/` to `https://beauty.qonesolution.com`. Keep the link text "Live demo".

## Notes

- Brands, products, prices, people and figures in the demos are invented for demonstration. Real client names or logos should only be added with permission.
- Fonts load from Google Fonts. Everything else, including the product images (drawn as SVG by the kit), is inside each folder.
