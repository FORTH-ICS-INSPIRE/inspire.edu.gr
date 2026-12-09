import json, pathlib
src = pathlib.Path(__file__).resolve().parent
out = src.parent
pubs = json.loads((src / 'pubs.json').read_text())
t = (src / 'template.html').read_text()
assert t.count('__PUBS__') == 1
(out / 'index.html').write_text(t.replace('__PUBS__', json.dumps(pubs, ensure_ascii=False).replace('</', '<\\/')))

# Other pages reuse the home page's styles, header and footer.
def part(start, end):
    i = t.index(start)
    return t[i:t.index(end, i) + len(end)]
shared = {
    '__STYLE__': part('<style>', '</style>'),
    '__HEADER__': part('<header>', '</header>').replace('href="#', 'href="index.html#'),
    '__FOOTER__': part('<footer', '</footer>'),
}
for name in ['blind-spots.html']:
    page = (src / name).read_text()
    for key, value in shared.items():
        assert page.count(key) == 1, (name, key)
        page = page.replace(key, value)
    (out / name).write_text(page)
