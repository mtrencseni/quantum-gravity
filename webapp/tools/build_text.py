#!/usr/bin/env python3
"""Convert the tutorial's LaTeX source to one HTML page.

    python3 webapp/tools/build_text.py

Reads  tutorial/{tutorial,part1,part2,part3,refs}.tex
Writes webapp/site/index.html, webapp/site/fig/figN.svg, webapp/site/tutorial.pdf

The converter handles only the constructs these files use.  Any backslash command
that is left over outside math is reported as a warning.  Math is passed to MathJax
unchanged.  Each tikzpicture is compiled on its own with pdflatex and converted with
dvisvgm; the intermediate files go to build/webfig (override with $WEBFIG_DIR).
"""
import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
TEX = os.path.join(ROOT, "tutorial")
SITE = os.path.join(ROOT, "webapp", "site")
FIGBUILD = os.environ.get("WEBFIG_DIR", os.path.join(ROOT, "build", "webfig"))
TEXTWIDTH_PT = 17.0 / 2.54 * 72.27  # \textwidth of the PDF: 21 cm paper, 2 cm margins

warnings = []


def read(name):
    with open(os.path.join(TEX, name), encoding="utf-8") as f:
        return f.read()


def strip_comments(t):
    return re.sub(r"(?<!\\)%.*", "", t)


def group(s, i):
    """s[i] is '{'.  Return (content, index after the matching '}')."""
    assert s[i] == "{", s[i:i + 40]
    depth, j = 0, i
    while j < len(s):
        c = s[j]
        if c == "\\":
            j += 2
            continue
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return s[i + 1:j], j + 1
        j += 1
    raise ValueError("unbalanced brace at: " + s[i:i + 60])


# ---------------------------------------------------------------- placeholders
store = []


def hold(htmltext, block=False):
    store.append(htmltext)
    return "\x00%s%d\x00" % ("B" if block else "I", len(store) - 1)


PH = re.compile("\x00([BI])(\\d+)\x00")


def restore(t):
    while True:
        t2 = PH.sub(lambda m: store[int(m.group(2))], t)
        if t2 == t:
            return t
        t = t2


# ---------------------------------------------------------------- preamble
main = strip_comments(read("tutorial.tex"))
preamble = main.split("\\begin{document}")[0]

macros = {}
for m in re.finditer(r"\\newcommand\{\\(\w+)\}(?:\[(\d)\])?", preamble):
    body, _ = group(preamble, m.end())
    macros[m.group(1)] = [body, int(m.group(2))] if m.group(2) else body

m = re.search(r"\\title", preamble)
title_tex, _ = group(preamble, m.end())
m = re.search(r"\\author", preamble)
author_tex, _ = group(preamble, m.end())

body = "\n\n".join(strip_comments(read(n)) for n in ("part1.tex", "part2.tex", "part3.tex", "refs.tex"))

# ---------------------------------------------------------------- figures (TikZ -> SVG)
FIG_PREAMBLE = "\\documentclass[11pt,tikz,border=2pt]{standalone}\n" + "\n".join(
    line for line in preamble.splitlines()
    if re.match(r"\\(usepackage(\[T1\])?\{(amsmath|lmodern|fontenc|xcolor)|usetikzlibrary|definecolor|newcommand)", line)
) + "\n\\usepackage{graphicx}\n\\graphicspath{{%s/}}\n\\begin{document}\n" % os.path.join(ROOT, "tutorial")


def build_figure(n, tikz, cairo=False):
    """Compile one tikzpicture; return (file name, width in pt).  With cairo=True the PDF is converted with
    pdftocairo, which keeps shadings (used for the Atlas); dvisvgm drops them."""
    os.makedirs(FIGBUILD, exist_ok=True)
    os.makedirs(os.path.join(SITE, "fig"), exist_ok=True)
    src = FIG_PREAMBLE + tikz + "\n\\end{document}\n"
    h = hashlib.sha1(src.encode()).hexdigest()[:16]
    svg = os.path.join(FIGBUILD, h + ("c" if cairo else "") + ".svg")
    if not os.path.exists(svg):
        tex = os.path.join(FIGBUILD, h + ".tex")
        with open(tex, "w", encoding="utf-8") as f:
            f.write(src)
        r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", h + ".tex"],
                           cwd=FIGBUILD, capture_output=True, text=True)
        if r.returncode != 0:
            sys.exit("pdflatex failed for figure %s:\n%s" % (n, r.stdout[-2000:]))
        r = subprocess.run(["pdftocairo", "-svg", h + ".pdf", h + "c.svg"] if cairo else
                           ["dvisvgm", "--pdf", "--no-fonts", "-o", h + ".svg", h + ".pdf"],
                           cwd=FIGBUILD, capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(svg):
            sys.exit("dvisvgm failed for figure %s:\n%s" % (n, r.stderr[-2000:]))
    name = "fig%s.svg" % n
    with open(svg, encoding="utf-8") as f:
        data = f.read()
    # dvisvgm places an embedded image with <use> on a <symbol> and gives the <use> no size;
    # a browser then sizes it to the whole picture. Give it the size of the symbol's viewBox.
    for sm in re.finditer(r"<symbol id='(img[^']+)' viewBox='0 0 ([\d.]+) ([\d.]+)'>", data):
        data = re.sub(r"(<use x='0' y='0') (xlink:href='#%s')" % re.escape(sm.group(1)),
                      r"\1 width='%s' height='%s' \2" % (sm.group(2), sm.group(3)), data)
    with open(os.path.join(SITE, "fig", name), "w", encoding="utf-8") as f:
        f.write(data)
    with open(svg, encoding="utf-8") as f:
        head = f.read(600)
    w = re.search(r"width='([\d.]+)pt'", head) or re.search(r'width="([\d.]+)pt"', head)
    return name, float(w.group(1)) if w else TEXTWIDTH_PT


# ---------------------------------------------------------------- math
def hold_math(t):
    def disp(m):
        return hold('<span class="dmath">\\[' + html.escape(m.group(1), quote=False) + "\\]</span>")

    def inl(m):
        return hold("\\(" + html.escape(m.group(1), quote=False) + "\\)")

    t = re.sub(r"\\\[(.*?)\\\]", disp, t, flags=re.S)
    t = re.sub(r"(?<!\\)\$(.*?)(?<!\\)\$", inl, t, flags=re.S)
    return t


# ---------------------------------------------------------------- inline text
ACCENTS = {"'": "\u0301", "`": "\u0300", '"': "\u0308", "^": "\u0302", "~": "\u0303", "v": "\u030c", "c": "\u0327"}
labels = {}   # label -> (kind, number, anchor id)
bibnum = {}   # cite key -> number


def accent(m):
    import unicodedata
    return unicodedata.normalize("NFC", (m.group(2) or m.group(3)) + ACCENTS[m.group(1)])


def simple_cmd(t, name, fn):
    """Replace every \\name{...} (balanced braces) by fn(content)."""
    pat = re.compile(r"\\" + name + r"(?![A-Za-z])\s*(?=\{)")
    while True:
        m = pat.search(t)
        if not m:
            return t
        content, end = group(t, m.end())
        t = t[:m.start()] + fn(content) + t[end:]


def ref_html(key):
    if key not in labels:
        warnings.append("undefined label: " + key)
        return "??"
    kind, num, anchor = labels[key]
    return hold('<a class="ref" href="#%s">%s</a>' % (anchor, num))


def cite_html(keys):
    out = []
    for k in keys.split(","):
        k = k.strip()
        if k not in bibnum:
            warnings.append("undefined citation: " + k)
            out.append("?")
        else:
            out.append('<a class="cite" href="#bib-%s">%d</a>' % (k, bibnum[k]))
    return hold("[" + ", ".join(out) + "]")


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\\url\{([^{}]*)\}", lambda m: hold('<a class="ext" href="%s">%s</a>' % (m.group(1), re.sub(r"^https?://", "", m.group(1)))), t)
    t = re.sub(r"\\href\{([^{}]*)\}\{\\texttt\{([^{}]*)\}\}", lambda m: hold('<a class="ext" href="%s"><code>%s</code></a>' % (m.group(1), m.group(2))), t)
    t = re.sub(r"\\href\{([^{}]*)\}\{([^{}]*)\}", lambda m: hold('<a class="ext" href="%s">%s</a>' % (m.group(1), m.group(2))), t)
    t = t.replace("\\%", "%").replace("\\&amp;", "&amp;").replace("\\,", "\u2009")
    t = t.replace("\\\\", hold("<br>"))
    t = re.sub(r"\\([`'\"^~])(?:\{(\w)\}|(\w))", accent, t)
    t = re.sub(r"\\([vc])(?:\{(\w)\}| (\w))", accent, t)
    t = re.sub(r"\\o(?![A-Za-z])\s?", "\u00f8", t)
    t = t.replace("\\ ", " ")
    t = t.replace("{}", "")
    t = t.replace("{,}", ",")
    t = simple_cmd(t, "cite", cite_html)
    t = simple_cmd(t, "ref", ref_html)
    t = simple_cmd(t, "emph", lambda c: "<em>" + c + "</em>")
    t = simple_cmd(t, "footnote", lambda c: ' <span class="fn">(Note: ' + c.strip() + ')</span>')
    t = simple_cmd(t, "textbf", lambda c: "<strong>" + c + "</strong>")
    t = simple_cmd(t, "texttt", lambda c: "<code>" + c + "</code>")
    t = t.replace("``", "\u201c").replace("''", "\u201d")
    t = t.replace("---", "\u2014").replace("--", "\u2013").replace("~", hold('<span class="nb"> </span>'))
    t = re.sub(r"(?<=\w)'(?=\w)|'", "\u2019", t)
    t = re.sub(r"`", "\u2018", t)
    return t


def blocks(t):
    """Paragraphs separated by blank lines; block placeholders stand alone."""
    t = re.sub("(\x00B\\d+\x00)", r"\n\n\1\n\n", t)
    out = []
    for para in re.split(r"\n\s*\n", t):
        para = para.strip()
        if not para:
            continue
        if re.fullmatch("\x00B\\d+\x00", para):
            out.append(para)
        else:
            out.append("<p>" + inline(para) + "</p>")
    return "\n".join(out)


# ---------------------------------------------------------------- bibliography numbers first
for i, m in enumerate(re.finditer(r"\\bibitem\{([^}]*)\}", body)):
    bibnum[m.group(1)] = i + 1

# ---------------------------------------------------------------- numbering pass
# Sections, figures and tables are numbered in source order, and each \label is
# assigned to the object it follows.
sec = sub = fig = tab = 0
cur = None
env = None
toc = []
for m in re.finditer(r"\\(section\*?|subsection|begin\{figure\}|begin\{table\}|end\{figure\}|end\{table\}|label)(?![A-Za-z])", body):
    k = m.group(1)
    if k == "section":
        sec += 1
        sub = 0
        cur = ("Section", str(sec), "sec-%d" % sec)
    elif k == "section*":
        cur = None
    elif k == "subsection":
        sub += 1
        cur = ("Section", "%d.%d" % (sec, sub), "sec-%d-%d" % (sec, sub))
    elif k == "begin{figure}":
        fig += 1
        env = ("Figure", str(fig), "fig-%d" % fig)
    elif k == "begin{table}":
        tab += 1
        env = ("Table", str(tab), "tab-%d" % tab)
    elif k.startswith("end{"):
        env = None
    elif k == "label":
        key, _ = group(body, m.end())
        target = env or cur
        if target is None:
            warnings.append("label without a target: " + key)
        else:
            labels[key] = target

# a row ending with extra space, "\\\\[5pt]", is not the start of a displayed equation
body = re.sub(r"\\\\\[[^\]\n]*\]", lambda m: "\\\\", body)
body = hold_math(body)

# ---------------------------------------------------------------- figures
fig = 0


def take_caption(t):
    m = re.search(r"\\caption(?=\{)", t)
    cap, end = group(t, m.end())
    return cap, t[:m.start()] + t[end:]


def figure_env(m):
    global fig
    fig += 1
    inner = m.group(1)
    cap, inner = take_caption(inner)
    # a figure can hold several pictures, one below the other
    imgs = []
    for k, tm in enumerate(re.finditer(r"\\begin\{tikzpicture\}.*?\\end\{tikzpicture\}", inner, flags=re.S)):
        tikz = restore_math_tex(tm.group(0))
        name, w = build_figure("%d%s" % (fig, "" if k == 0 else chr(ord("a") + k)), tikz)
        pct = min(100.0, 100.0 * w / TEXTWIDTH_PT)
        imgs.append('<img src="fig/%s" style="width:%.1f%%" alt="Figure %d">' % (name, pct, fig))
    return hold('<figure id="fig-%d">%s<figcaption><strong>Figure %d:</strong> %s</figcaption></figure>'
                % (fig, "<br>".join(imgs), fig, inline(cap)), block=True)


def restore_math_tex(t):
    """Undo hold_math inside TikZ source (the node texts contain math)."""
    def back(m):
        s = store[int(m.group(2))]
        s = html.unescape(s)
        if s.startswith('<span class="dmath">'):
            return s[len('<span class="dmath">'):-len("</span>")]
        if s.startswith("\\("):
            return "$" + s[2:-2] + "$"
        return s
    return PH.sub(back, t)


body = re.sub(r"\\begin\{figure\}(?:\[\w+\])?(.*?)\\end\{figure\}", figure_env, body, flags=re.S)

# ---------------------------------------------------------------- tables
tab = 0


def table_env(m):
    global tab
    tab += 1
    inner = m.group(1)
    cap, inner = take_caption(inner)
    small = "\\small" in inner
    tm = re.search(r"\\begin\{tabular\}", inner)
    spec, start = group(inner, tm.end())
    rows_src = inner[start:inner.index("\\end{tabular}")]
    widths = [float(x) for x in re.findall(r"p\{([\d.]+)cm\}", spec)]
    total = sum(widths) or 1.0
    cols = "".join('<col style="width:%.1f%%">' % (100 * w / total) for w in widths)
    head, bodyrows, in_head = [], [], True
    rows_src = rows_src.replace("\\toprule", "").replace("\\bottomrule", "")
    ruled = "\\specialrule" in rows_src
    rows_src = re.sub(r"\\specialrule\{[^}]*\}\{[^}]*\}\{[^}]*\}", "", rows_src)
    parts = rows_src.split("\\midrule")
    for pi, part in enumerate(parts):
        for row in part.split("\\\\"):
            if not row.strip():
                continue
            tag = "th" if (pi == 0 and len(parts) > 1) else "td"
            cells = []
            for c in row.split("&"):
                c = c.strip()
                mc = re.match(r"\\multicolumn\{(\d+)\}\{(?:@\{\})?\w+(?:@\{\})?\}\{(.*)\}$", c, flags=re.S)
                if mc:
                    cells.append('<%s colspan="%s">%s</%s>' % (tag, mc.group(1), inline(mc.group(2).strip()), tag))
                else:
                    cells.append("<%s>%s</%s>" % (tag, inline(c), tag))
            html_row = "<tr>" + "".join(cells) + "</tr>"
            (head if tag == "th" else bodyrows).append(html_row)
    return hold('<figure class="table%s" id="tab-%d"><div class="tablewrap"><table><colgroup>%s</colgroup><thead>%s</thead><tbody>%s</tbody></table></div>'
                '<figcaption><strong>Table %d:</strong> %s</figcaption></figure>'
                % ((" small" if small else "") + (" ruled" if ruled else ""), tab, cols, "".join(head), "".join(bodyrows), tab, inline(cap)), block=True)


body = re.sub(r"\\begin\{table\}(?:\[\w+\])?(.*?)\\end\{table\}", table_env, body, flags=re.S)

# ---------------------------------------------------------------- bibliography
def bib_env(m):
    inner = re.sub(r"^\{\d+\}", "", m.group(1).strip())
    inner = re.sub(r"\\setlength\{\\\w+\}\{[^}]*\}|\\small|\\fontsize\{[^}]*\}\{[^}]*\}\\selectfont", "", inner)
    items = re.split(r"\\bibitem\{([^}]*)\}", inner)[1:]
    out = []
    for key, text in zip(items[0::2], items[1::2]):
        text = inline(text.strip())
        text = re.sub(r"arXiv:(\d{4}\.\d{4,5})", r'<a class="ext" href="https://arxiv.org/abs/\1">arXiv:\1</a>', text)
        out.append('<li id="bib-%s"><span class="bibnum">[%d]</span> %s</li>' % (key, bibnum[key], text))
    return hold('<ul class="bib">' + "\n".join(out) + "</ul>", block=True)


body = re.sub(r"\\begin\{thebibliography\}(.*?)\\end\{thebibliography\}", bib_env, body, flags=re.S)

# ---------------------------------------------------------------- lists and quotes
LIST = re.compile(r"\\begin\{(itemize|enumerate|description|quote)\}((?:(?!\\begin\{(?:itemize|enumerate|description|quote)\}).)*?)\\end\{\1\}", re.S)


def list_env(m):
    kind, inner = m.group(1), m.group(2)
    inner = re.sub(r"\\setlength\{\\\w+\}\{[^}]*\}", "", inner)
    if kind == "quote":
        return hold("<blockquote>" + blocks(inner) + "</blockquote>", block=True)
    items = re.split(r"\\item(?![A-Za-z])", inner)[1:]
    out = []
    for it in items:
        it = it.strip()
        if kind == "description":
            lm = re.match(r"\[([^\]]*)\]", it)
            out.append("<dt>" + inline(lm.group(1)) + "</dt><dd>" + blocks(it[lm.end():]) + "</dd>")
        else:
            out.append("<li>" + blocks(it) + "</li>")
    tag = {"itemize": "ul", "enumerate": "ol", "description": "dl"}[kind]
    # \renewcommand{\labelenumi}{\alph{enumi})} before the first item: a lettered list
    cls = ' class="alpha"' if kind == "enumerate" and "\\alph{enumi}" in inner.split("\\item")[0] else ""
    return hold("<%s%s>%s</%s>" % (tag, cls, "\n".join(out), tag), block=True)


while LIST.search(body):
    body = LIST.sub(list_env, body)

# ---------------------------------------------------------------- headings
body = re.sub(r"\\(phantomsection|addcontentsline\{toc\}\{section\}\{[^}]*\})", "", body)
body = re.sub(r"\\label\{[^}]*\}", "", body)
sec = sub = 0


def heading(m):
    global sec, sub
    kind = m.group(1)
    title, end = group(m.string, m.end() - 1)
    heading.end = end
    t = inline(title)
    if kind == "section*":
        hid = "sec-" + re.sub(r"\W+", "-", title.lower()).strip("-")
        toc.append({"id": hid, "num": "", "title": restore(t), "level": 1})
        return hold('<h2 id="%s">%s</h2>' % (hid, t), block=True)
    if kind == "section":
        sec += 1
        sub = 0
        num, hid, tag, level = str(sec), "sec-%d" % sec, "h2", 1
    else:
        sub += 1
        num, hid, tag, level = "%d.%d" % (sec, sub), "sec-%d-%d" % (sec, sub), "h3", 2
    toc.append({"id": hid, "num": num, "title": restore(t), "level": level})
    return hold('<%s id="%s"><span class="secnum">%s</span>%s</%s>' % (tag, hid, num, t, tag), block=True)


# bold run-in titles at the start of a paragraph
body = re.sub(r"\\topic\{((?:[^{}]|\{[^{}]*\})*)\}\n?", lambda m: hold('<strong class="topic">%s.</strong> ' % inline(m.group(1))), body)

out, pos = [], 0
for m in re.finditer(r"\\(section\*|section|subsection)(?=\{)\{", body):
    if m.start() < pos:
        continue
    out.append(body[pos:m.start()])
    out.append(heading(m))
    pos = heading.end
out.append(body[pos:])
body = "".join(out)

# the References heading: the bibliography has no \section in the source
bibpos = body.find(next(("\x00B%d\x00" % i for i, s in enumerate(store) if s.startswith('<ul class="bib">'))))
toc.append({"id": "sec-references", "num": "", "title": "References", "level": 1})
body = body[:bibpos] + hold('<h2 id="sec-references">References</h2>', block=True) + body[bibpos:]

content = restore(blocks(body))

# ---------------------------------------------------------------- toy models: cards at the end of their subsections
# The list of models and their subsections is the APPS array of site/shell.js.
with open(os.path.join(SITE, "shell.js"), encoding="utf-8") as f:
    TOYS = [{"id": m.group(1), "title": m.group(2), "href": m.group(3), "sec": re.findall(r'"([^"]+)"', m.group(4))}
            for m in re.finditer(r'\{ id: "(\w+)", title: "([^"]*)", href: "([^"]*)", sec: \[([^\]]*)\] \}', f.read())]
if not TOYS:
    warnings.append("no toy models found in site/shell.js")


def thumb(ty):
    """The light and the dark snapshot of a model (site/thumbs, made by tools/thumbs.mjs); CSS shows the one for the theme."""
    for th in ("light", "dark"):
        if not os.path.exists(os.path.join(SITE, "thumbs", "%s-%s.webp" % (ty["id"], th))):
            warnings.append("no snapshot thumbs/%s-%s.webp; run node tools/thumbs.mjs" % (ty["id"], th))
    return ('<img class="thumb th-light" src="thumbs/%s-light.webp" alt="" loading="lazy">'
            '<img class="thumb th-dark" src="thumbs/%s-dark.webp" alt="" loading="lazy">') % (ty["id"], ty["id"])


def toys_of(num):
    return [ty for ty in TOYS if num in ty["sec"]]


heads = list(re.finditer(r'<h([23]) id="(sec-[^"]*)">', content))
out, pos = [], 0
for i, m in enumerate(heads):
    num = m.group(2)[4:].replace("-", ".")
    tys = toys_of(num) if m.group(1) == "3" else []
    if not tys:
        continue
    end = heads[i + 1].start() if i + 1 < len(heads) else len(content)
    cards = "".join('<a class="toycard" href="%s">%s<span class="tc-text"><span class="tc-label">Interactive model</span>'
                    '<span class="tc-title">%s</span><span class="tc-open">Open the model &rarr;</span></span></a>'
                    % (ty["href"], thumb(ty), html.escape(ty["title"])) for ty in tys)
    out.append(content[pos:end])
    out.append('<div class="toycards n%d">%s</div>' % (min(len(tys), 3), cards))
    pos = end
out.append(content[pos:])
content = "".join(out)
for ty in TOYS:
    for s in ty["sec"]:
        if not any(h.group(2) == "sec-" + s.replace(".", "-") for h in heads):
            warnings.append("toy model %s: no subsection %s" % (ty["id"], s))

# ---------------------------------------------------------------- atlas (a map of the text; tutorial/tools/make_atlas.py writes its sources)
atlas_tex = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tutorial", "atlas_web.tex")
if os.path.exists(atlas_tex):
    import json as _json
    with open(atlas_tex, encoding="utf-8") as f:
        aname, _w = build_figure(0, f.read(), cairo=True)
    with open(atlas_tex[:-4] + ".json", encoding="utf-8") as f:
        areas = _json.load(f)["areas"]
    links = "".join('<a href="%s" title="%s" style="left:%.3f%%;top:%.3f%%;width:%.3f%%;height:%.3f%%"></a>'
                    % (a["href"], html.escape(a["title"], quote=True), a["left"], a["top"], a["width"], a["height"]) for a in areas)
    content = ('<h2 id="sec-atlas">Atlas</h2>'
               '<div class="atlas"><img src="fig/%s" alt="Atlas of the tutorial">%s</div>' % (aname, links)) + content
    toc.insert(0, {"id": "sec-atlas", "num": "", "title": "Atlas", "level": 1})

# ---------------------------------------------------------------- contents, in the text as in the PDF
def toc_row(e):
    """A row of the contents list. A subsection with toy models has a line from its title to their snapshots."""
    link = '<a class="l%d" href="#%s"><span class="num">%s</span><span>%s</span></a>' % (e["level"], e["id"], e["num"], e["title"])
    tys = toys_of(e["num"]) if e["num"] else []
    if not tys:
        return link
    chips = "".join('<a class="pl-toy%s" href="%s" title="Interactive model: %s">%s<span>%s</span></a>'
                    % ("" if len(tys) == 1 else " only", ty["href"], html.escape(ty["title"], quote=True), thumb(ty), html.escape(ty["title"]))
                    for ty in tys)
    return '<div class="withtoy n%d">%s<span class="pl-lead"></span>%s</div>' % (min(len(tys), 3), link, chips)


rows = "".join(toc_row(e) for e in toc)
content = '<h2 id="sec-contents">Contents</h2><nav class="contents">%s</nav>' % rows + content
toc.insert(0, {"id": "sec-contents", "num": "", "title": "Contents", "level": 1})

# ---------------------------------------------------------------- leftover commands
text_only = re.sub(r"\\\[.*?\\\]|\\\(.*?\\\)", "", content, flags=re.S)
text_only = re.sub(r"<[^>]*>", "", text_only)
left = sorted(set(re.findall(r"\\[A-Za-z@]+\*?|\\.", text_only)))
if left:
    warnings.append("leftover commands outside math: " + " ".join(left))
if re.search(r"[{}]", text_only):
    ctx = [text_only[max(0, m.start() - 30):m.start() + 30].replace("\n", " ") for m in re.finditer(r"[{}]", text_only)]
    warnings.append("leftover braces outside math, e.g.: " + " | ".join(ctx[:5]))

# ---------------------------------------------------------------- page
tparts = [inline(p.strip()) for p in title_tex.split("\\\\")]
title_html = restore("<br>".join(tparts))
am = re.match(r"(.*?)\s*\(\\texttt\{([^}]*)\}\)", author_tex)
author_html = restore(inline(am.group(1))) + ' (<a class="mail" href="mailto:%s">%s</a>)' % (am.group(2), am.group(2))

mj = {
    "tex": {"inlineMath": [["\\(", "\\)"]], "displayMath": [["\\[", "\\]"]], "macros": macros, "tags": "ams", "packages": {"[+]": ["color"]}},
    "chtml": {"fontURL": "vendor/mathjax-fonts", "scale": 0.94},
    "options": {"skipHtmlTags": ["script", "noscript", "style", "textarea", "pre", "code"]},
}

page = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quantizing Gravity</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="favicon.ico">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="shell.css">
<link rel="stylesheet" href="text.css">
<script src="shell.js"></script>
<script>window.MathJax = %(mj)s;</script>
<script defer src="vendor/tex-chtml-full.js"></script>
</head>
<body>
<main id="page" class="panel">
<div class="scroll" id="scroll">
<article class="paper">
<header class="titleblock">
<h1>%(title)s</h1>
<p class="author">%(author)s</p>
</header>
%(content)s
</article>
</div>
</main>
<script>
Shell.init({root: "", active: "text", title: "Quantizing Gravity",
  subtitle: "from Newton, Einstein and Feynman to Modern Approaches", toc: %(toc)s});
Shell.trackToc(document.getElementById("scroll"));

// text size: stored per browser, applied through a CSS variable
(function () {
  const steps = [0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6];
  let z = 1;
  try { const s = parseFloat(localStorage.getItem("text-zoom")); if (steps.includes(s)) z = s; } catch (e) {}
  const box = document.getElementById("topbar-extra");
  box.className = "zoomctl";
  box.innerHTML = '<button class="iconbtn" id="zoom-out" title="Smaller text">A\u2212</button><span class="val" id="zoom-val"></span><button class="iconbtn" id="zoom-in" title="Larger text">A+</button>';
  // a displayed formula that is wider than the column is scaled down to the column width
  function fitMath() {
    for (const el of document.querySelectorAll(".dmath")) {
      el.style.zoom = "";
      if (el.scrollWidth > el.clientWidth + 1) el.style.zoom = Math.max(0.4, el.clientWidth / el.scrollWidth);
    }
  }
  function apply() {
    document.documentElement.style.setProperty("--text-zoom", z);
    document.getElementById("zoom-val").textContent = Math.round(z * 100) + "%%";
    try { localStorage.setItem("text-zoom", z); } catch (e) {}
    requestAnimationFrame(fitMath);
  }
  const step = (d) => { const i = steps.indexOf(z) + d; if (i >= 0 && i < steps.length) { z = steps[i]; apply(); } };
  document.getElementById("zoom-out").addEventListener("click", () => step(-1));
  document.getElementById("zoom-in").addEventListener("click", () => step(1));
  apply();
  const ready = () => (window.MathJax && MathJax.startup && MathJax.startup.promise ? MathJax.startup.promise.then(fitMath) : setTimeout(ready, 100));
  ready();
  new ResizeObserver(() => requestAnimationFrame(fitMath)).observe(document.querySelector(".paper"));
  window.__fitMath = fitMath;
})();
</script>
</body>
</html>
""" % {"mj": json.dumps(mj), "title": title_html, "author": author_html, "content": content,
       "toc": json.dumps(toc, ensure_ascii=False)}

# the contents list, for the sidebar of the toy model pages
with open(os.path.join(SITE, "toc.js"), "w", encoding="utf-8") as f:
    f.write("window.SITE_TOC = %s;\n" % json.dumps(toc, ensure_ascii=False))

with open(os.path.join(SITE, "index.html"), "w", encoding="utf-8") as f:
    f.write(page)
pdf = os.path.join(TEX, "tutorial.pdf")
if os.path.exists(pdf):
    shutil.copyfile(pdf, os.path.join(SITE, "tutorial.pdf"))
else:
    warnings.append("tutorial/tutorial.pdf not found; run `make tutorial` first")

print("wrote index.html: %d sections, %d figures, %d tables, %d references, %d bytes"
      % (len(toc), fig, tab, len(bibnum), len(page)))
for w in warnings:
    print("WARNING:", w)
