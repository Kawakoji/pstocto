# -*- coding: utf-8 -*-
from pathlib import Path

p = Path(__file__).parent / "build_rapport_pdf.py"
t = p.read_text(encoding="utf-8")
t = t.replace(
    "édition complète  <div class=\"feature-item\"><strong>OCTO Cards</strong>",
    "édition complète</div>\n  <div class=\"feature-item\"><strong>OCTO Cards</strong>",
)
t = t.replace(
    "graph 7 j  <div class=\"feature-item\"><strong>Exports</strong>",
    "graph 7 j</div>\n  <motion.div class=\"feature-item\"><strong>Exports</strong>",
)
t = t.replace(
    "graph 7 j</div>\n  <motion.div class=\"feature-item\"><strong>Exports</strong>",
    "graph 7 j</div>\n  <div class=\"feature-item\"><strong>Exports</strong>",
)
p.write_text(t, encoding="utf-8")
print("ok")
