import json, pathlib
src = pathlib.Path(__file__).resolve().parent
out = src.parent
t = (src / 'template.html').read_text()
# pubs.json: publications. theses.json: BSc and MSc theses, exported from the Notion database Thesis Students.
for key, name in (('__PUBS__', 'pubs.json'), ('__THESES__', 'theses.json')):
    data = json.loads((src / name).read_text())
    assert t.count(key) == 1, key
    t = t.replace(key, json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
(out / 'index.html').write_text(t)

# Other pages reuse the home page's styles, header and footer.
def part(start, end):
    i = t.index(start)
    return t[i:t.index(end, i) + len(end)]
shared = {
    '__STYLE__': part('<style>', '</style>'),
    '__HEADER__': part('<header>', '</header>').replace('href="#', 'href="index.html#'),
    '__FOOTER__': part('<footer', '</footer>'),
}
# The icon sprite, for pages that use the icons.
optional = {'__ICONS__': part('<svg width="0" height="0"', '</defs></svg>')}
for name in ['blind-spots.html', '5g-testbed.html']:
    page = (src / name).read_text()
    for key, value in shared.items():
        assert page.count(key) == 1, (name, key)
        page = page.replace(key, value)
    for key, value in optional.items():
        assert page.count(key) <= 1, (name, key)
        page = page.replace(key, value)
    (out / name).write_text(page)
