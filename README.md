# Jubilee Club — Greater Philadelphia Web App

Frontend web application for **Jubilee Club** (`jubileeclub.org`), a 501(c)(7) Bengali social and cultural non-profit organization serving the Greater Philadelphia area.

No build step or framework is required — open `index.html` directly in a browser or serve the folder with any static web server / GitHub Pages.

## Features

- **Home (`#home`)** — Hero banner with an artistic moving 35mm community photo reel (`assets/reel/`), signature annual event cards, membership overview, and quick-access tiles.
- **About Us (`#about`)** — Vision, mission, 501(c)(7) charter, membership benefits, FAQ accordion, and email contact form.
- **Committee (`#committee`)** — Filterable directory with portraits for the Board, Committee Members, and Pujo Sub-Committee.
- **Upcoming Events (`#events`)** — Filterable calendar with detail modals and direct RSVP routing into the payment center (featuring Saraswati Pujo 2027, Poila Baisakh, Annual Club Picnic, Kali Pujo & Diwali, Camping & Glamping, and Pocono Winter Sports Trip).
- **Helpful Links (`#links`)** — Searchable, category-filtered directory of Bengali cultural, language, Greater Philadelphia, and community resources.
- **Donate / Join (`#payments`)** — Interactive dues/RSVP/contribution builder with:
  - **Zelle (Active · 0% Fee):** `JubileeClubPhila@gmail.com` with one-click copy and auto-generated memo notes.
  - **Stripe Checkout / PayPal / Venmo:** Drop-in configuration slots in `config.js`.
  - Printable and emailable payment confirmation summaries.

## Project Structure

```text
.
├── index.html          # Main SPA layout and modals
├── styles.css          # Heritage design system, animations, and responsive rules
├── app.js              # Tab routing, filters, lightbox, and payment logic
├── config.js           # Central config for events, committee, links, and payments
└── assets/
    ├── *.jpg           # Hero and event artwork
    ├── committee/      # Committee member portraits
    └── reel/           # Home page moving movie reel photos
```

## Updating Content & Live Payments

- **Committee roster & photos:** Edit [`data/committee.csv`](data/committee.csv) (`name,role,group,initials,photo,accent,focus`). Whoever is listed in the CSV is rendered automatically on the **Committee** tab.
- **FAQs:** Edit [`data/faq.txt`](data/faq.txt) using simple `Q:` / `A:` blocks separated by blank lines.
- **Event dates, venues & pricing:** Edit `JUBILEE_CONFIG.events` in `config.js`.
- **Home movie reel:** Edit `JUBILEE_CONFIG.reelPhotos` in `config.js`.
- **Live payment links:** Paste real Stripe Payment Links, PayPal.me URL, Venmo handle, or bank-exported Zelle QR image path into `JUBILEE_CONFIG.payments` in `config.js`.

> **Note:** Never commit private API keys, Stripe secret keys, or banking credentials to this repository. Static frontend code should only hold public payment links (such as `https://buy.stripe.com/...`).

## Local Preview & Collaboration

1. Clone the repository and open `index.html` in a browser (or use the VS Code *Live Server* extension).
2. Create a feature branch for changes (`git checkout -b feature/my-update`), commit, push, and open a Pull Request.
3. To invite collaborators: **Settings → Collaborators → Add people** on GitHub.
4. To publish live for free: **Settings → Pages → Deploy from a branch (`main` / root)**.
