"""Convert RAPPORT_PST_Octo_Learn.md to PDF."""
from pathlib import Path
import markdown
from xhtml2pdf import pisa
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT = Path(__file__).resolve().parents[1]
MD_PATH = ROOT / "RAPPORT_PST_Octo_Learn.md"
PDF_PATH = ROOT / "RAPPORT_PST_Octo_Learn.pdf"

# Windows system font with good French support
FONT_PATH = Path(r"C:\Windows\Fonts\arial.ttf")
FONT_NAME = "ArialUnicode"
if FONT_PATH.exists():
    pdfmetrics.registerFont(TTFont(FONT_NAME, str(FONT_PATH)))

CSS = f"""
@page {{
  size: A4;
  margin: 2cm 2.2cm;
}}
body {{
  font-family: {FONT_NAME if FONT_PATH.exists() else "Helvetica"}, Arial, sans-serif;
  font-size: 11pt;
  line-height: 1.5;
  color: #1a1a1a;
}}
h1 {{
  font-size: 20pt;
  color: #1e3a8a;
  margin-top: 22pt;
  margin-bottom: 10pt;
  page-break-after: avoid;
}}
h2 {{
  font-size: 15pt;
  color: #312e81;
  margin-top: 16pt;
  margin-bottom: 8pt;
  page-break-after: avoid;
}}
h3 {{
  font-size: 12pt;
  color: #4338ca;
  margin-top: 12pt;
  margin-bottom: 6pt;
  page-break-after: avoid;
}}
p {{ margin: 0 0 8pt 0; text-align: justify; }}
ul, ol {{ margin: 0 0 10pt 0; padding-left: 20pt; }}
li {{ margin-bottom: 4pt; }}
table {{
  width: 100%;
  border-collapse: collapse;
  margin: 10pt 0 14pt 0;
  font-size: 9.5pt;
}}
th, td {{
  border: 1px solid #94a3b8;
  padding: 5pt 7pt;
  vertical-align: top;
}}
th {{
  background-color: #e0e7ff;
  font-weight: bold;
}}
hr {{
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 14pt 0;
}}
strong {{ color: #0f172a; }}
code {{
  font-family: Courier, monospace;
  font-size: 9pt;
  background: #f1f5f9;
}}
pre {{
  font-size: 9pt;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 8pt;
  white-space: pre-wrap;
}}
"""


def main():
    md_text = MD_PATH.read_text(encoding="utf-8")
    body_html = markdown.markdown(
        md_text,
        extensions=["tables", "fenced_code", "nl2br", "sane_lists"],
    )

    full_html = f"""<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8"/>
  <title>Rapport PST — Octo Learn</title>
  <style>{CSS}</style>
</head>
<body>
{body_html}
</body>
</html>"""

    with PDF_PATH.open("wb") as pdf_file:
        status = pisa.CreatePDF(
            full_html.encode("utf-8"),
            dest=pdf_file,
            encoding="utf-8",
            default_css=CSS,
        )

    if status.err:
        raise SystemExit(f"PDF generation failed ({status.err} errors)")

    from pypdf import PdfReader

    pages = len(PdfReader(str(PDF_PATH)).pages)
    print(f"PDF created: {PDF_PATH}")
    print(f"Pages: {pages}")
    print(f"Size: {PDF_PATH.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
