# MATHER.DEV

Personal portfolio of Muhammad Mather Tahir. HTML, Tailwind CSS, vanilla JavaScript, GSAP and ScrollTrigger.

## Run it

Open `index.html` in a browser. Everything it needs is in this folder, so it works offline and without a server.

To use a local server instead: `npx serve .` or the VS Code Live Server extension.

## Change it

The compiled stylesheet is already in `css/style.css`. You need Node.js only if you add or change Tailwind classes.

```bash
npm install
npm run dev      # rebuilds css/style.css as you save
npm run build    # minified build, run before you deploy
```

Do not edit `css/style.css` by hand. Edit `src/tailwind.css` (theme colours, custom effects) or the classes in `index.html`.

This project does not use the Tailwind CDN script. That script compiles styles in the visitor's browser and is meant for prototypes only.

## Files

```
index.html              all content, SEO tags, icon sprite
css/style.css           compiled Tailwind (generated)
css/fonts/              Funnel Display, Funnel Sans, Geist Mono (Google Fonts, self-hosted)
src/tailwind.css        theme tokens and custom CSS
tailwind.config.js      colours, fonts, breakpoints
js/theme.js             dark and light themes
js/main.js              navigation, timeline, tabs, project dialog
js/animations.js        all GSAP motion
js/contact.js           form validation and delivery
js/vendor/              GSAP and ScrollTrigger
assets/resume/          Mather-Resume.pdf (replace the file, keep the name)
assets/images/          portrait and social preview image
```

## Turn on the contact form

The form validates, but it does not send until you connect a service. Until then it tells visitors that nothing was sent and offers their own email app.

Option A, Gmail through Google Apps Script:

1. Paste `google-apps-script/Code.gs` into a new project at script.google.com.
2. Run `testEmail` once and approve the permission.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
4. Paste the web app URL (it ends in `/exec`) into `FORM_ENDPOINT` in `js/contact.js`.

Option B: create a form at a service such as Formspree, or use your own API route, and paste its URL into `FORM_ENDPOINT`.

The endpoint receives a JSON POST with `name`, `email`, `subject` and `message`.

## Add project links

Project cards have no GitHub or live links because no URLs were supplied. To add one, put this next to a card's "View details" button in `index.html`:

```html
<a class="btn btn-line" href="https://..." target="_blank" rel="noopener">Live demo</a>
```

## Deploy

Upload the folder, without `node_modules`, to any static host (GitHub Pages, Netlify, Vercel, S3). Then, in the `<head>` of `index.html`, change `og:image` to a full URL and add `og:url` and a canonical link.
