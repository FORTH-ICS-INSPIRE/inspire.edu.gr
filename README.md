# inspire.edu.gr

Static website of the INSPIRE group (FORTH-ICS and University of Crete), served by GitHub Pages.

- `index.html`, `blind-spots.html` and `5g-testbed.html` are generated: edit the sources, not these files.
- Sources are in `src/`: `template.html` (home page), `pubs.json` (publications), `theses.json` (BSc and MSc theses) `blind-spots.html` and `5g-testbed.html` (pages that reuse the home page's styles, header, footer and icons). Run `python3 src/build.py` to regenerate all three pages.
- `theses.json` is exported from the Notion database Thesis Students, which is the source of truth for theses: completed BSc and MSc rows, as `[name, degree, year, title]`. Update Notion first, then the file.
- Images are in `img/`: the line-of-sight maps, the 5G testbed drawing, the ARTEMIS screenshot and the logo.
- Custom domain: `www.inspire.edu.gr`, set in the `CNAME` file and under Settings → Pages. Its DNS record is a CNAME pointing to `forth-ics-inspire.github.io`, managed by FORTH IT. To move hosts, copy the HTML files and the `img/` folder to any static web server.
