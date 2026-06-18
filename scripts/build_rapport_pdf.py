"""Build a professional PDF report for Octo Learn PST."""
import base64
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = Path(__file__).parent
LOGO_PATH = SCRIPTS / "assets" / "esiea-logo.png"
CSS_PATH = SCRIPTS / "rapport-styles.css"
CONTENT_PATH = SCRIPTS / "rapport_content.html"
HTML_PATH = ROOT / "RAPPORT_PST_Octo_Learn.html"
PDF_PATH = ROOT / "RAPPORT_PST_Octo_Learn.pdf"
DOWNLOADS_PDF = Path.home() / "Downloads" / "Equipe_24H_Rapport_final_PST2A_Octo_Learn.pdf"

COVER = """<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8"/>
  <title>Rapport PST — Octo Learn</title>
  <style>__INJECT_CSS__</style>
</head>
<body>
<img class="page-logo" src="__LOGO_SRC__" alt="ESIEA" width="320" height="80"/>
<div class="page-footer" aria-hidden="true">OCTO LEARN — Équipe 24H</div>

<section class="cover">
  <div class="cover-top-bar"></div>
  <div class="cover-body">
    <p class="cover-school">ESIEA — Projet de Spécialité Technologique 2A</p>
    <span class="cover-badge">Rapport final · Fin S3 · 2025-2026</span>
    <div class="cover-main">
      <h1 class="cover-title"><span>Octo</span> Learn</h1>
      <p class="cover-subtitle">Écosystème éducatif souverain : plateforme de révision intelligente pour le lycée (fiches IA, flashcards, Pronote, répétition espacée)</p>
    </div>
    <dl class="cover-meta-grid">
      <dt>Élève</dt><dd>HAMADI Adam</dd>
      <dt>Équipe</dt><dd>24H — Classe 24</dd>
      <dt>Mentor</dt><dd>DAOUDI Abdelrhani</dd>
      <dt>Période</dt><dd>Septembre 2025 — Mai 2026</dd>
      <dt>Réf. S3</dt><dd>Rapport intermédiaire PST2A (déc. 2025)</dd>
    </dl>
  </div>
</section>
"""


def sanitize_html(html: str) -> str:
    return html.replace("<motion.div", "<div").replace("</motion.div>", "</div>")


def logo_data_uri() -> str:
    if not LOGO_PATH.is_file():
        raise FileNotFoundError(f"Logo ESIEA introuvable : {LOGO_PATH}")
    encoded = base64.b64encode(LOGO_PATH.read_bytes()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def build_html() -> str:
    css = CSS_PATH.read_text(encoding="utf-8")
    logo = logo_data_uri()
    body = sanitize_html(CONTENT_PATH.read_text(encoding="utf-8"))
    cover = sanitize_html(
        COVER.replace("__INJECT_CSS__", css).replace("__LOGO_SRC__", logo)
    )
    return cover + body + "\n</body>\n</html>"


def pdf_via_playwright(html_path: Path, pdf_path: Path) -> None:
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(html_path.as_uri(), wait_until="networkidle")
        page.pdf(
            path=str(pdf_path),
            format="A4",
            print_background=True,
            margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
            prefer_css_page_size=True,
            display_header_footer=False,
        )
        browser.close()


def main():
    html = build_html()
    HTML_PATH.write_text(html, encoding="utf-8")
    print(f"HTML: {HTML_PATH}")

    pdf_via_playwright(HTML_PATH, PDF_PATH)

    import shutil

    shutil.copy2(PDF_PATH, DOWNLOADS_PDF)
    print(f"PDF: {PDF_PATH}")
    print(f"Copy: {DOWNLOADS_PDF}")
    print(f"Size: {PDF_PATH.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
