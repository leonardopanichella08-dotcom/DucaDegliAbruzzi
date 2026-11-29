"""Genera il sito statico bilingue (IT/EN) in site/ a partire da src/.

src/pages/it/*.html e src/pages/en/*.html: una pagina per file, con in cima
    <!--meta {"path": "/camere/", "alt": "/en/rooms/", "title": "...", "description": "...", ...} -->
"alt" è l'indirizzo della stessa pagina nell'altra lingua (serve per hreflang e per il selettore IT | EN).
src/layout.html è unico: i testi fissi sono {{t:chiave}} e vengono da STRINGS.
src/partials/<lingua>/ contiene i blocchi comuni tradotti.

Le pagine finiscono allo stesso indirizzo del sito attuale (es. /camere/ e /en/rooms/).

Uso:  python build.py
"""
from __future__ import annotations

import json
import re
import shutil
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "site"
DOMAIN = "https://www.hotelducadegliabruzzi.it"
IMG = "https://www.hotelducadegliabruzzi.it/inc/scripts/source/www.hotelducadegliabruzzi.it/"
VER = "?v=1784541811.jpg"
HOTEL_ID = DOMAIN + "/#hotel"
CUR_PAGE = ' aria-current="page"'   # fuori dalle f-string: compatibile anche con Python < 3.12
CUR_TRUE = ' aria-current="true"'
LANGS = ("it", "en")

# Albero di navigazione per lingua: stessi URL del sito attuale.
# "Il soggiorno" / "Your stay" raggruppa solo visivamente le sei pagine dell'esperienza.
NAV = {
    "it": [
        ("Home", "/"),
        ("Offerte", "/offerte/"),
        ("Il soggiorno", [
            ("All Inclusive – Tutto compreso", "/all-inclusive/", "Pasti, Open Bar e servizi inclusi"),
            ("Family Hotel", "/family-hotel/", "Sala Dudù, Baby Menù, club"),
            ("Spiaggia & Open Bar", "/open-bar-in-spiaggia/", "Spiaggia privata e bar Il Duchetto"),
            ("Piscina Panoramica", "/piscina-panoramica/", "Al terzo piano, vista mare"),
            ("Animazione", "/animazione/", "Mini, Junior e Big Club"),
            ("Game Experience", "/virtual-room/", "Sala Dudù e Virtual Playroom 3D"),
        ]),
        ("Camere", "/camere/"),
        ("Ristorante", "/ristorante/"),
        ("Gallery", "/gallery/"),
        ("Dove siamo", "/dove-siamo/"),
        ("Contatti", "/contatti/"),
    ],
    "en": [
        ("Home", "/en/"),
        ("Offers", "/en/offers/"),
        ("Your stay", [
            ("All Inclusive", "/en/all-inclusive/", "Meals, Open Bar and services included"),
            ("Family Hotel", "/en/family-hotel/", "Sala Dudù, Baby Menu, kids' clubs"),
            ("Beach & Open Bar", "/en/open-bar-on-the-beach/", "Private beach and Il Duchetto bar"),
            ("Panoramic Pool", "/en/panoramic-pool/", "On the third floor, sea view"),
            ("Entertainment", "/en/entertainment/", "Mini, Junior and Big Club"),
            ("Game Experience", "/en/virtual-room/", "Sala Dudù and 3D Virtual Playroom"),
        ]),
        ("Rooms", "/en/rooms/"),
        ("Restaurant", "/en/restaurant/"),
        ("Gallery", "/en/gallery/"),
        ("Our location", "/en/our-location/"),
        ("Contacts", "/en/contacts/"),
    ],
}

# Testi fissi del layout
STRINGS = {
    "it": {
        "skip": "Vai al contenuto",
        "quick_contacts": "Contatti rapidi",
        "where": "/dove-siamo/",
        "lang_label": "Lingua",
        "home_label": "Hotel Duca degli Abruzzi — Home",
        "nav_label": "Navigazione principale",
        "cta": "Richiedi Preventivo",
        "menu_open": "Apri menu",
        "quick_actions": "Azioni rapide",
        "call": "Chiama 085 4450700",
        "quote": "Preventivo",
        "contact_page": "/contatti/",
        "locale": "it_IT",
        "crumb_home": "Home",
        "crumb_label": "Percorso",
    },
    "en": {
        "skip": "Skip to content",
        "quick_contacts": "Quick contacts",
        "where": "/en/our-location/",
        "lang_label": "Language",
        "home_label": "Hotel Duca degli Abruzzi — Home",
        "nav_label": "Main navigation",
        "cta": "Request a Quote",
        "menu_open": "Open menu",
        "quick_actions": "Quick actions",
        "call": "Call +39 085 4450700",
        "quote": "Quote",
        "contact_page": "/en/contacts/",
        "locale": "en_GB",
        "crumb_home": "Home",
        "crumb_label": "Breadcrumb",
    },
}


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8")


def partial(lang: str, name: str) -> str:
    return read(SRC / "partials" / lang / f"{name}.html")


def nav_html(lang: str, path: str) -> str:
    out = []
    for label, target in NAV[lang]:
        if isinstance(target, list):
            active = any(path == t[1] for t in target)
            items = "".join(
                f'<li><a href="{u}"{CUR_PAGE if u == path else ""}>'
                f'<span>{l}</span><small>{d}</small></a></li>'
                for l, u, d in target
            )
            out.append(
                f'<li class="nav__group{" is-active" if active else ""}">'
                f'<button class="nav__toggle" type="button" aria-expanded="false">{label}'
                f'<svg viewBox="0 0 12 8" width="10" height="7" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>'
                f'<ul class="nav__sub">{items}</ul></li>'
            )
        else:
            cur = ' aria-current="page"' if target == path else ""
            out.append(f'<li><a href="{target}"{cur}>{label}</a></li>')
    return "\n".join(out)


def home_path(lang: str) -> str:
    return "/" if lang == "it" else "/en/"


def crumbs(lang: str, meta: dict) -> tuple[str, dict | None]:
    if meta["path"] == home_path(lang):
        return "", None
    t = STRINGS[lang]
    name = meta.get("crumb") or meta["title"].split("·")[0].strip()
    html = (
        f'<nav class="crumbs" aria-label="{t["crumb_label"]}">'
        f'<a href="{home_path(lang)}">{t["crumb_home"]}</a><span aria-hidden="true">/</span>'
        f'<span aria-current="page">{name}</span></nav>'
    )
    ld = {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": t["crumb_home"], "item": DOMAIN + home_path(lang)},
            {"@type": "ListItem", "position": 2, "name": name, "item": DOMAIN + meta["path"]},
        ],
    }
    return html, ld


def jsonld(lang: str, meta: dict, crumb_ld: dict | None, page_ld: list) -> str:
    graph: list = []
    inlang = "it-IT" if lang == "it" else "en-GB"
    if meta["path"] == home_path(lang):
        hotel = json.loads(read(SRC / "partials" / "hotel.json"))
        if lang == "en":  # stessa entità (@id), testi in inglese
            hotel.update(json.loads(read(SRC / "partials" / "hotel.en.json")))
        graph.append(hotel)
        graph.append({
            "@type": "WebSite", "@id": DOMAIN + "/#website", "url": DOMAIN + "/",
            "name": "Hotel Duca degli Abruzzi", "inLanguage": ["it-IT", "en-GB"],
            "publisher": {"@id": HOTEL_ID},
        })
    graph.append({
        "@type": meta.get("schema", "WebPage"),
        "@id": DOMAIN + meta["path"] + "#webpage",
        "url": DOMAIN + meta["path"],
        "name": meta["title"],
        "description": meta["description"],
        "inLanguage": inlang,
        "isPartOf": {"@id": DOMAIN + "/#website"},
        "about": {"@id": HOTEL_ID},
        **({"primaryImageOfPage": meta["image"]} if meta.get("image") else {}),
    })
    if crumb_ld:
        graph.append(crumb_ld)
    graph.extend(page_ld)
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=2)


def faq_ld(html: str) -> list:
    """FAQPage costruito dal markup visibile: le domande restano sempre identiche alla pagina."""
    items = re.findall(r'<details class="faq__item"[^>]*>\s*<summary><h3>(.*?)</h3></summary>\s*<div class="faq__answer">(.*?)</div>\s*</details>', html, re.S)
    if not items:
        return []

    def text(s: str) -> str:
        s = re.sub(r"<p><a[^>]*>.*?</a></p>", "", s, flags=re.S)
        s = re.sub(r"<[^>]+>", " ", s)
        return re.sub(r"\s+", " ", s).replace("&amp;", "&").strip()

    return [{
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": text(q), "acceptedAnswer": {"@type": "Answer", "text": text(a)}}
            for q, a in items
        ],
    }]


def expand(html: str) -> str:
    """{{img:nome-file.jpg}} → URL completo della foto reale."""
    return re.sub(r"\{\{img:([^}]+)\}\}", lambda m: IMG + m.group(1) + VER, html)


def load_pages() -> list[tuple[str, dict, str]]:
    pages = []
    for lang in LANGS:
        for page in sorted((SRC / "pages" / lang).glob("*.html")):
            raw = read(page)
            m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", raw, re.S)
            if not m:
                raise SystemExit(f"Metadati mancanti in {lang}/{page.name}")
            pages.append((lang, json.loads(m.group(1)), raw[m.end():]))
    return pages


def build() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(ROOT / "assets", OUT / "assets")

    layout = read(SRC / "layout.html")
    # versione automatica di CSS e JS: a ogni modifica il browser scarica il file nuovo
    import hashlib
    for asset in ("css/style.css", "js/main.js"):
        h = hashlib.sha1((ROOT / "assets" / asset).read_bytes()).hexdigest()[:8]
        layout = layout.replace(f"/assets/{asset}\"", f"/assets/{asset}?v={h}\"")
    pages = load_pages()
    paths = {(lang, meta["path"]) for lang, meta, _ in pages}
    # controllo: ogni "alt" deve puntare a una pagina che esiste nell'altra lingua
    for lang, meta, _ in pages:
        other = "en" if lang == "it" else "it"
        if meta.get("alt") and (other, meta["alt"]) not in paths:
            raise SystemExit(f"{meta['path']}: alt {meta['alt']} non esiste in {other}")

    urls = []
    for lang, meta, body in pages:
        t = STRINGS[lang]
        other = "en" if lang == "it" else "it"
        blocks = meta.get("blocks", ["offerte", "preventivo", "recensioni"])
        tail = "\n".join(partial(lang, b) for b in blocks)
        faq = ""
        if "<!--faq-->" in body:  # la FAQ va dopo i blocchi comuni, come in homepage
            body, faq = body.split("<!--faq-->", 1)
        main = expand(body + tail + faq)
        crumb_html, crumb_ld = crumbs(lang, meta)
        main = main.replace("{{crumbs}}", crumb_html)

        image = expand(meta.get("image", "{{img:crp1920x790-spiaggia-home.jpg}}"))
        meta["image"] = image
        alt = meta.get("alt") or home_path(other)
        href = {lang: meta["path"], other: alt}
        hreflang = "\n  ".join(
            f'<link rel="alternate" hreflang="{l}" href="{DOMAIN}{href[l]}">' for l in LANGS
        ) + f'\n  <link rel="alternate" hreflang="x-default" href="{DOMAIN}{href["it"]}">'
        lang_switch = "\n        ".join(
            f'<a href="{href[l]}" lang="{l}" hreflang="{l}"{CUR_TRUE if l == lang else ""}>{l.upper()}</a>'
            for l in LANGS
        )

        html = layout
        for k, v in t.items():
            html = html.replace("{{t:" + k + "}}", v)
        html = (html
                .replace("{{lang}}", lang)
                .replace("{{title}}", meta["title"])
                .replace("{{description}}", meta["description"])
                .replace("{{canonical}}", DOMAIN + meta["path"])
                .replace("{{hreflang}}", hreflang)
                .replace("{{lang_switch}}", lang_switch)
                .replace("{{home}}", home_path(lang))
                .replace("{{og_image}}", image)
                .replace("{{preload}}", expand(meta.get("preload", "")))
                .replace("{{nav}}", nav_html(lang, meta["path"]))
                .replace("{{body_class}}", meta.get("bodyClass", "page"))
                .replace("{{newsletter}}", partial(lang, "newsletter"))
                .replace("{{footer}}", partial(lang, "footer"))
                .replace("{{jsonld}}", jsonld(lang, meta, crumb_ld, faq_ld(main)))
                .replace("{{main}}", main)
                .replace("{{year}}", str(date.today().year)))
        if meta.get("noindex"):
            html = html.replace('content="index, follow, max-image-preview:large"', 'content="noindex, follow"')
        if "preventivo" not in blocks:  # le pagine senza modulo mandano al modulo dei contatti
            html = html.replace('href="#preventivo"', f'href="{t["contact_page"]}#preventivo"')
        if "{{" in html:
            raise SystemExit(f"Segnaposto non sostituito in {meta['path']}: " + re.search(r"\{\{[^}]*\}\}", html).group(0))
        dest = OUT / meta["path"].strip("/") / "index.html" if meta["path"] != "/" else OUT / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(html, encoding="utf-8")
        if meta.get("sitemap", True):
            urls.append((meta["path"], href, meta.get("priority", "0.7")))

    # 404, sitemap (con le alternative di lingua), robots
    nf = OUT / "404" / "index.html"
    if nf.exists():
        shutil.copy(nf, OUT / "404.html")
    today = date.today().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for path, href, prio in urls:
        sm.append(f"  <url>\n    <loc>{DOMAIN}{path}</loc>\n    <lastmod>{today}</lastmod>\n    <priority>{prio}</priority>")
        for l in LANGS:
            sm.append(f'    <xhtml:link rel="alternate" hreflang="{l}" href="{DOMAIN}{href[l]}"/>')
        sm.append("  </url>")
    sm.append("</urlset>")
    (OUT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {DOMAIN}/sitemap.xml\n", encoding="utf-8")
    counts = {l: sum(1 for p in pages if p[0] == l) for l in LANGS}
    print(f"OK: {counts['it']} pagine IT + {counts['en']} pagine EN in {OUT}")


if __name__ == "__main__":
    build()
