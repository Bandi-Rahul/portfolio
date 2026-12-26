# Portfolio

Source for [rahulbandi.com](https://rahulbandi.com). A static site with no build step: plain HTML, CSS and a small script.

## Run it locally

```sh
python -m http.server 4173
```

Then open <http://localhost:4173>. Any static file server works.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | All the content and the SEO/social metadata |
| `style.css` | Colour tokens at the top, then one block per section, breakpoints and print |
| `script.js` | The "Which line broke this build?" exercise, including both logs |
| `assets/fonts/` | Self-hosted Archivo and Martian Mono (latin subset, woff2) and their licences |
| `assets/certificates/` | Certificates. The page links the R&D award and the two CanSat ones |
| `assets/cansat*.webp` | CanSat drawing, wide and phone versions |
| `assets/og.png` | 1200x630 social preview image |
| `Rahul_Bandi_Resume.pdf` | Resume linked from the hero and contact sections |
| `robots.txt`, `sitemap.xml` | Crawler files. Update `lastmod` in the sitemap when the content changes |

## Editing

- **Colours and fonts** are at the top of `style.css`. There is one light theme.
- **Logs** are in `script.js`. The first one is also written into `index.html` for visitors without JavaScript, so change both.
- **Numbers on the page** (builds triaged, eval score and so on) are plain text in `index.html`. Search for the number to update it.
- **Resume**: replace `Rahul_Bandi_Resume.pdf` in place. Keep the file name, since the page links to it.
- **Photo**: replace `assets/rahul.webp` with a 4:5 portrait (about 480x600, WebP). Keep the width and height attributes in `index.html` in step with the file.

## Deploy

The site is served by GitHub Pages from the `main` branch root, with the custom domain in `CNAME`. Merging to `main` publishes it.

## Checks

GitHub Actions runs two jobs on every push to `main` and every pull request (`.github/workflows/checks.yml`):

- **Validate HTML** with `html-validate` (config in `.htmlvalidate.json`).
- **Lighthouse budget** with `@lhci/cli` (thresholds in `lighthouserc.json`: performance and best practices 90+, accessibility and SEO 95+, layout shift under 0.1).

Run the same checks locally:

```sh
npx html-validate index.html 404.html
npx @lhci/cli autorun
```

Also worth a look before merging: both logs by keyboard and with JavaScript off, print preview, and no horizontal scroll at 360px wide.

## Notes

- A `Content-Security-Policy` meta tag restricts the page to its own files, so there are no inline scripts or styles. Keep it that way, or update the policy in `index.html` and `404.html`.
- With JavaScript off, the first log shows already answered.
- The diagram and the 250 test-case squares are inline SVG. The diagram text is in `index.html`.
- `404.html` is served by GitHub Pages for unknown URLs.
