# Essentials Salon — website

A static site (plain HTML, CSS and JavaScript; no build step). Open `index.html` in a browser, or deploy this folder to any static host (Vercel: set the project root to `essentials-salon`).

## Before going live

1. **Contact details** — fill in the `SALON` block at the top of `app.js` (WhatsApp number, phone, address, hours, Instagram). Empty fields are hidden. Bookings open WhatsApp with a pre-filled message to the number in `whatsapp`.
2. **Photos** — drop these into `images/` (any missing photo keeps its styled placeholder):

   | File | Where | Shape |
   | --- | --- | --- |
   | `hero-1.jpg`, `hero-2.jpg`, `hero-3.jpg` | Hero slides (main, hair, bridal) | Portrait, ~900×1200 |
   | `svc-hair.jpg`, `svc-colour.jpg`, `svc-keratin.jpg`, `svc-skin.jpg`, `svc-nails.jpg`, `svc-massage.jpg` | Service cards | Landscape, ~800×600 |
   | `deepti.jpg` | Signature section | Portrait, ~800×1000 |

3. **Prices** — `menu-data.js` is generated from `salon_details.xlsx` (132 priced entries). The sheet's verification notes flag several hair, skin and package rates to confirm, and whether prices include GST.
