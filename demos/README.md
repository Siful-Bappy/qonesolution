# Q1 Solution demo websites

Nineteen complete demo websites for different industries. Each one shows prospects in that field what Q1 Solution can build for them. Every site carries a "Designed & developed by Q1 Solution" credit and a demo bar at the top. Checkout and forms show a "this is a demo" message and never send anything.

| Folder | Industry | What to try |
|---|---|---|
| `aurelle-beauty/` | Skincare & cosmetics | Skin quiz, shop by concern, AM/PM routine, cart |
| `luna-fashion/` | Fashion | Size quick-add, lookbook, size guide |
| `gadgethive/` | Electronics | Compare up to 3 products, EMI calculator, filters, deals countdown |
| `careplus-pharmacy/` | Online pharmacy | Search, prescription upload, live order tracking |
| `bazaro-marketplace/` | Multi-vendor marketplace | Flash sale, vouchers, category filter, seller signup |
| `globalpath-study/` | Study abroad | Course finder, destinations, eligibility checker, counselling booking |
| `sattva-yoga/` | Yoga & wellness | Weekly class schedule with booking, memberships, retreat, online classes |
| `medhabi-learning/` | Online learning (Bangla/English) | Language switch, program tabs, SSC/HSC lesson browser, testimonials slider |
| `dokkho-skills/` | Skills & career courses | Category filter, course rows, call booking with time slots, enrol cart |
| `pathokbari-books/` | Online bookstore (Bangla) | Hero slider, pre-orders, bestsellers, book page with “read a little” preview |
| `shajghor-fashion/` | Fashion & lifestyle marketplace | Flash sale countdown, wishlist, best sellers by tab, verified shops, follow |
| `suryo-solar/` | Solar & electronics | Story viewer, solar kits, load calculator that sizes a system, category blocks |
| `bhortihub-admission/` | University admission portal | Search, stream explorer, compare up to 3 universities, test status table, timed mock test |
| `shustho-pharmacy/` | Online pharmacy (BD) | Search by generic name, strip/box packs, prescription upload, cheaper generic finder |
| `hanbit-kbeauty-b2b/` | K-beauty B2B wholesale | MOQ & tier pricing, quote cart, currency switch, landed-cost shipping estimator, RFQ |
| `nordhem-furniture/` | Furniture (Stockholm) | EUR/SEK/GBP switch, room filters, shop-the-room hotspots, design-studio booking |
| `ember-oak/` | Restaurant (London) | Menu tabs, table booking with time slots, private dining enquiry, gift cards |
| `maple-stone-realty/` | Real estate (Toronto) | Buy/rent search, listing gallery & viewing request, saved homes, mortgage calculator |
| `costa-azul-resort/` | Resort hotel (Algarve) | Date & guest booking bar, seasonal prices, promo codes, room + extras cart, gallery |

All sites are plain HTML, CSS and JavaScript. They need no build step and no server code, so they run on any Hostinger plan.

## Shared kit

## Photos

Sites with real photos keep them in their own `img/` folder. Most come from Burst by Shopify (free to use); some come from Wikimedia Commons under CC BY or CC BY-SA, which needs attribution. Each of these sites has a `credits.html` page listing every photo and its source, and the kit adds a "Photo credits" link to the footer automatically when that file exists. Keep `credits.html` up to date when you change photos.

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
