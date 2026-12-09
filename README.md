# inspire.edu.gr

Static website of the INSPIRE group (FORTH-ICS and University of Crete), served by GitHub Pages.

- `index.html` and `blind-spots.html` are generated: edit the sources, not these files.
- Sources are in `src/`: `template.html` (home page), `pubs.json` (publications) and `blind-spots.html` (a page that reuses the home page's styles, header and footer). Run `python3 src/build.py` to regenerate both pages.
- Images are in `img/`: the line-of-sight maps, the ARTEMIS screenshot and the logo.
- Custom domain: once `www.inspire.edu.gr` has a CNAME record pointing to `forth-ics-inspire.github.io`, add the domain under Settings → Pages. To move hosts, copy the two HTML files and the `img/` folder to any static web server.
