# inspire.edu.gr

Static website of the INSPIRE group (FORTH-ICS and University of Crete), served by GitHub Pages.

- `index.html` and `blind-spots.html` are generated: edit the sources, not these files.
- Sources are in `src/`: `template.html` (home page), `pubs.json` (publications), `theses.json` (BSc and MSc theses) and `blind-spots.html` (a page that reuses the home page's styles, header and footer). Run `python3 src/build.py` to regenerate both pages.
- `theses.json` is exported from the Notion database Thesis Students, which is the source of truth for theses: completed BSc and MSc rows, as `[name, degree, year, title]`. Update Notion first, then the file.
- Images are in `img/`: the line-of-sight maps, the ARTEMIS screenshot and the logo.
- Custom domain: once `www.inspire.edu.gr` has a CNAME record pointing to `forth-ics-inspire.github.io`, add the domain under Settings → Pages. To move hosts, copy the two HTML files and the `img/` folder to any static web server.
