# Minicera Enterprise

A one-page website for China-to-India shipping and logistics from Foshan, China to Morbi, Gujarat, India. It uses static HTML, CSS and vanilla JavaScript. Node.js runs the development server and packages the site for hosting.

## Run locally

With Node.js 18 or newer, run:

```sh
npm install
npm run dev
```

Open the local address printed in the terminal. The server tries port 4173 first, then 4174, then an available port assigned by the operating system. To publish on a static host, run `npm run build` and upload the contents of `dist/`. The site has no npm dependencies.

## Page and source

| Page sections | Existing content replaced |
| --- | --- |
| Hero and Foshan-to-Morbi route | Previous introduction, preloader, and ocean scene |
| About and warehouse consolidation | Previous container yard |
| Eight services and the single-charge banner | Previous freight carousel and ticker |
| Why Minicera and the shipping process | Previous reliability and reasons sections |
| Charging options, documents, and supplier payment support | Previous testimonials, partner logos, insights, and FAQ |
| Quick Quotation, contact, and footer | Previous quote form and contact details |

The port hero, container yard, freight gallery and ocean crossing use scroll-driven motion in `scenes.js`. The service gallery accepts touch, keyboard and button controls. The pause button and the device's reduced-motion setting switch pinned scenes to regular sections.

## Replace the placeholders

- Replace `logo.svg` with the official wordmark. Replace `favicon.svg` with its small square version.
- Replace the illustrative `port-hero.webp`, `cargo-yard.webp`, `open-sea.webp` and `local-trucking.webp` with licensed Minicera photos. The service gallery reuses these assets. Update their dimensions and any applicable alternative text in `index.html`. The small `ocean-ship.svg` and `container-port.svg` illustrations are CSS fallbacks for the full-width scenes.
- The quote form validates the fields and prepares a draft for WhatsApp or email. The visitor sends the draft from their chosen app. To receive submissions directly, replace the draft handoff marked TODO in `minicera.js` with your quote API or email service. Validate submitted fields on the server and show a confirmation after the service accepts the request.
