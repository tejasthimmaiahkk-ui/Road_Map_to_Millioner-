#!/usr/bin/env python3
"""Builds index.html, style.css, js/data.js and the single-file version from src/ and parts/.

parts/NN-name.txt format:
  # id | Nav label | Part title | Glossary category | group (number engine routes skills future keep path)
  (paragraphs)                      intro, until the first ##
  ## topic-id | demo [wide|flip] | Heading
  text                              paragraph              - Label: text    label and idea rows
  | a | b |                         table row, first is the header
  !! Title                          a practice slip, followed by  1. step  lines
  ~ saying | what the numbers say   a common saying, checked    !w text     warning
  $ Title | words                   words to use, with a Copy button ( // for a new line)
  % strong|mixed|judgement|forecast | note     how good the evidence is
  >> text                           India as the worked example
  ^ id, id                          related topics
  {1000000}                         an amount in buying-power dollars, shown in the reader's currency
  @ name | url    @! name | url     source, @! marks a rule that can change
  ? question | answer               What if                = term | meaning glossary
"""
import glob, os, re, json, html, base64, collections
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
CHECKED = '30 Dec 2026'
rd = lambda p: open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def inl(s):
    s = html.escape(s, quote=False); s = re.sub(r'\{(\d+)\}', r'<span data-cash="\1">\1</span>', s)
    s = re.sub(r'\[([^\]]+)\]\((https?://[^)]+)\)', r'<a href="\2">\1</a>', s); s = re.sub(r'\[([^\]]+)\]\((#[\w-]+)\)', r'<a href="\2">\1</a>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s); return re.sub(r'__(.+?)__', r'<em>\1</em>', s)
GN = dict(number='The number', engine='The engine', routes='The routes', skills='The skills', future='The future', keep='Keeping it', path='The path')
GZ = dict(number='1', engine='10', routes='100', skills='1,000', future='10,000', keep='100,000', path='1,000,000')
EV = dict(strong=('Strong evidence', 4), mixed=('Mixed evidence', 2), judgement=('Judgement', 1), forecast=('Forecast', 1))
WI, GL, NAV, body, warn, PROC, SRC, LINKS = {}, [], [], [], [], [], collections.OrderedDict(), []
def blocks(L, tid=''):
    out, i, srcs = [], 0, []
    def run(p):
        nonlocal i; r = []
        while i < len(L) and re.match(p, L[i]): r.append(re.sub(p, '', L[i], count=1)); i += 1
        return r
    while i < len(L):
        l = L[i]
        if not l.strip(): i += 1
        elif l.startswith('- '): out.append('<div class="kv">' + ''.join(f'<div><b>{inl(a)}</b><p>{inl(b[:1].upper() + b[1:])}</p></div>' for a, _, b in (x.partition(': ') for x in run(r'- '))) + '</div>')
        elif l.startswith('|'):
            r = [[inl(c.strip()) for c in x.rstrip()[:-1].split('|')] for x in run(r'\|')]
            n = len(r[0]); [warn.append(f'{tid}: table row has {len(q)} cells, not {n}: {q[0]}') for q in r if len(q) != n]
            out.append('<div class="tbl"><table><thead><tr>' + ''.join(f'<th>{x}</th>' for x in r[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td data-h="{html.escape(re.sub("<[^>]+>", "", r[0][k]))}">{x}</td>' for k, x in enumerate(q)) + '</tr>' for q in r[1:]) + '</tbody></table></div>')
        elif l.startswith('!! '):
            i += 1; pid = f'p-{tid}-{len(PROC)}'; st = run(r'\d+\. '); PROC.append((pid, l[3:])); st or warn.append(f'{tid}: procedure without steps')
            out.append(f'<div class="proc" id="{pid}"><h4>{inl(l[3:])}</h4><ol>' + ''.join(f'<li><button type="button" class="tick" role="checkbox" aria-checked="false" aria-label="Step {k} done" data-k="{pid}.{k}"></button><span>{inl(x)}</span></li>' for k, x in enumerate(st, 1)) + '</ol></div>')
        elif l.startswith('~ '): a, _, b = l[2:].partition(' | '); b or warn.append(f'{tid}: saying without answer'); out.append(f'<div class="hear"><div class="no"><b>You will hear</b><p>{inl(a)}</p></div><div class="yes"><b>What holds up</b><p>{inl(b)}</p></div></div>'); i += 1
        elif l.startswith('!w '): out.append(f'<div class="warnbox"><b>Careful</b><p>{inl(l[3:])}</p></div>'); i += 1
        elif l.startswith('$ '): a, _, b = l[2:].partition(' | '); out.append(f'<div class="words"><div><b>{inl(a)}</b><button type="button" class="copy">Copy</button></div><p>' + inl(b).replace(' // ', chr(10)) + '</p></div>'); i += 1
        elif l.startswith('% '): a, _, b = l[2:].partition(' | '); n, k = EV[a.strip()]; out.append('<div class="evid"><svg viewBox="0 0 40 20" aria-hidden="true">' + ''.join(f'<rect x="{1 + q * 10}" y="{15 - q * 4}" width="7" height="{4 + q * 4}" fill="{"currentColor" if q < k else "none"}" stroke="currentColor"/>' for q in range(4)) + f'</svg><div><b>{n}.</b> {inl(b)}</div></div>'); i += 1
        elif l.startswith('>> '): out.append(f'<div class="else"><b>Worked example: India</b><p>{inl(l[3:])}</p></div>'); i += 1
        elif l.startswith('^ '): ids = [x.strip() for x in l[2:].split(',')]; LINKS.extend((tid, x) for x in ids); out.append('<p class="goes"><span>Goes with</span>' + ''.join(f'<a href="#{x}">§{x}§</a>' for x in ids) + '</p>'); i += 1
        elif l.startswith('@'):
            ch = l.startswith('@!'); a, _, u = l[2:].strip().partition(' | '); srcs.append((a.strip(), u.strip(), ch)); u or warn.append(f'{tid}: source without link: {a}'); SRC.setdefault(u.strip(), a.strip()); i += 1
        else: out.append(f'<p>{inl(l)}</p>'); i += 1
    if srcs:
        out.append(f'<p class="srcs">Checked {CHECKED}: ' + ', '.join(f'<a href="{html.escape(u)}">{inl(a)}</a>' for a, u, _ in srcs) + '.' + (' <b class="chg">These rules change. Look again before you act.</b>' if any(c for *_, c in srcs) else '') + '</p>')
    return '\n'.join(out)
files = sorted(glob.glob('parts/*.txt')); seen = {}; demos = collections.Counter(); TOP = []
for num, p in enumerate(files, 1):
    L = rd(p).split('\n'); pid, nav, title, cat, grp = [x.strip() for x in L[0][2:].split('|')]; intro, spec, T, cur = [], [], [], None
    for l in L[1:]:
        if l.startswith('## '): a, d, t = [x.strip() for x in l[3:].split('|')]; cur = dict(id=a, demo=d, h=t, l=[]); T.append(cur)
        elif l.startswith('? '):
            q, _, a = l[2:].partition(' | '); WI.setdefault(cur['id'], []).append([q.strip(), a.strip()]); a or warn.append(f'{p}: no answer: {q}')
        elif l.startswith('= '):
            t, _, m = l[2:].partition(' | '); GL.append([t.strip(), m.strip(), cat]); m or warn.append(f'{p}: no meaning: {t}')
        else: (cur['l'] if cur else intro).append(l)
    NAV.append((pid, nav, grp, len(T)))
    o = [f'\n<section class="part g-{grp}" id="{pid}" data-nav="{html.escape(nav)}" data-group="{grp}"><div class="phead"><div class="band"><div class="demo" data-demo="band" data-part="{pid}"></div></div><div class="wrap part-head"><h2>{inl(title)}</h2><div>{blocks(intro, pid)}</div></div>'
         + ('<div class="wrap"><dl class="plate">' + ''.join(f'<div><dt>{inl(a)}</dt><dd>{inl(b)}</dd></div>' for a, b in spec) + '</dl></div>' if spec else '') + '</div><div class="wrap">']
    for t in T:
        if t['id'] in seen: warn.append('topic twice: ' + t['id'])
        seen[t['id']] = t['h']; d, *fl = t['demo'].split(' '); demos[d] += 1; TOP.append((t['h'], t['id'], nav))
        head, dm, tx = f'<h3>{inl(t["h"])}</h3>', f'<div class="demo" data-demo="{d}"></div>', blocks(t["l"], t["id"])
        o.append(f'<div class="concept {" ".join(fl)}" id="{t["id"]}" data-topic="{t["id"]}">' + (f'{head}{dm}<div class="txt">{tx}</div></div>' if 'wide' in fl else f'<div class="txt">{head}\n{tx}</div>{dm}</div>'))
        if t['id'] not in WI: warn.append('no what-ifs: ' + t['id'])
    o.append('</div></section>'); body.append('\n'.join(o))
short = lambda h: re.split(r'[:,]', h)[0]
def bl(m):
    k = m[1]
    if k not in seen: warn.append('link to nowhere: ' + k); return k
    return short(seen[k])
body = [re.sub(r'§([\w-]+)§', bl, b) for b in body]
allids = set(seen) | {n[0] for n in NAV} | {x[0] for x in PROC} | {'glossary', 'index', 'top'}
for b in body:
    for x in re.findall(r'href="#([\w-]+)"', b):
        if x not in allids: warn.append('link to nowhere: #' + x)
g = {}
for t in GL:
    k = t[0].lower()
    if k in g: warn.append(f'glossary twice: {t[0]} ({g[k][2]} / {t[2]})')
    else: g[k] = t
GL = list(g.values())
idx = '<section class="part" id="index" data-nav="Index" data-group="path"><div class="wrap"><h2 class="plainh">Index</h2><p>Every practice and every topic, in alphabetical order. For a single word, use Search at the top.</p><div class="idx"><div><h3>Practices</h3><ul>' + ''.join(f'<li><a href="#{a}">{inl(b)}</a></li>' for a, b in sorted(PROC, key=lambda x: x[1].lower())) + '</ul></div><div><h3>Topics</h3><ul>' + ''.join(f'<li><a href="#{b}">{inl(a)}</a> <span>{inl(c)}</span></li>' for a, b, c in sorted(TOP, key=lambda x: x[0].lower())) + '</ul></div></div></div></section>'
body += [rd('src/glossary.html'), idx]
for f in files:
    for n, l in enumerate(rd(f).split('\n'), 1):
        if '\u2014' in l or '\u2013' in l or ' - ' in l: warn.append(f'long dash in {f}:{n}')
reg = set(re.findall(r"reg\('([\w-]+)'", ''.join(rd(f) for f in glob.glob('js/*.js')))); [warn.append('demo missing: ' + d) for d in sorted(set(demos) - reg)]; [warn.append('demo unused: ' + d) for d in sorted(reg - set(demos) - {'hero', 'band'})]; [warn.append(f'demo used {n} times: {d}') for d, n in demos.items() if n > 1]
wr('js/data.js', '// generated by tools/build.py from parts/*.txt\nM.WHATIF = ' + json.dumps(WI, ensure_ascii=False, indent=0) + ';\nM.GLOSSARY = ' + json.dumps(GL, ensure_ascii=False, indent=0) + ';\n')
JS = ['js/core.js', 'js/kit.js', 'js/gui.js', 'js/money.js', 'js/bands.js'] + sorted(glob.glob('js/d-*.js')) + ['js/data.js', 'js/main.js']
css = rd('src/style.css'); wr('style.css', css)
for _k, _n in collections.Counter(re.findall(r"reg\('(\w+)'", ''.join(rd(f) for f in sorted(glob.glob('js/*.js'))))).items():
    if _n > 1: warn.append('demo name used twice: ' + _k)
nav, last = '', ''
for k, (i, l, gr, n) in enumerate(NAV, 1):
    if gr != last: nav += ('</div>' if last else '') + f'<div class="ng g-{gr}"><b>{GN[gr]}<s>{GZ[gr]}</s></b>'; last = gr
    nav += f'<a href="#{i}" data-n="{n}"><span>{k}</span>{l}<i></i></a>'
nav += '<a href="#glossary"><span></span>Glossary<i></i></a><a href="#index"><span></span>Index<i></i></a></div>'
srcl = ''.join(f'<li><a href="{html.escape(u)}">{inl(a)}</a></li>' for u, a in sorted(SRC.items(), key=lambda x: x[1].lower()))
page = rd('src/head.html') + rd('src/hero.html').replace('<!--NAV-->', nav) + ''.join(body) + rd('src/foot.html').replace('<!--SOURCES-->', srcl).replace('<!--CHECKED-->', CHECKED)
wr('index.html', page.replace('<!--SCRIPTS-->', '\n'.join(f'<script src="./{f}"></script>' for f in JS)))
one = re.sub(r'url\(\./(fonts/[\w-]+\.woff2)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(m[1], 'rb').read()).decode() + ')', css)
s = page.replace('<link rel="stylesheet" href="./style.css">', '<style>\n' + one + '\n</style>').replace('<!--SCRIPTS-->', '\n'.join('<script>\n' + rd(f).replace('</script', '<\\/script') + '\n</script>' for f in JS))
wr('how-a-million-gets-made-one-file.html', s)
words = sum(len(re.sub(r'<[^>]+>', ' ', b).split()) for b in body)
print(f'{len(files)} parts, {len(seen)} topics, {sum(demos.values())} demos plus {len(files)} live headers, {sum(map(len, WI.values()))} what-ifs, {len(GL)} terms, {len(PROC)} practices, {len(SRC)} sources, {words} words, one file {len(s) // 1024} KB')
for w in warn: print('WARN', w)
