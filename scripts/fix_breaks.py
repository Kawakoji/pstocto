from pathlib import Path

p = Path(__file__).parent / "rapport_content.html"
t = p.read_text(encoding="utf-8")
t = t.replace('<div class="chapter-start"></div>', "")

breaks_before = [
    '<h1 class="chapter">Table des matières</h1>',
    '<h1 class="chapter">1. Introduction et continuité avec le rapport S3</h1>',
    '<h1 class="chapter">4. Architecture et stack technique</h1>',
    '<h1 class="chapter">10. Résultats et démonstration</h1>',
    '<h1 class="chapter">12. Références bibliographiques</h1>',
]
for marker in breaks_before:
    t = t.replace(marker, f'<motion.div class="page-break"></div>\n{marker}', 1)
t = t.replace('<motion.div class="page-break"></div>', '<div class="page-break"></div>')

p.write_text(t, encoding="utf-8")
print("ok")
