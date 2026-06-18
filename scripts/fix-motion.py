from pathlib import Path

p = Path(r"c:\Users\adamh\Desktop\pst\src\components\pronote-connect.tsx")
s = p.read_text(encoding="utf-8")
close_tag = "</" + "div" + ">"
s = s.replace("</motionResult>", close_tag)
logo = (
    '<motionResult score={0} correct={0} total={0} deckId="" />'
)
logo_ok = (
    '<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1e4b8f] text-lg font-bold text-white">P</'
    + "div"
    + ">"
)
s = s.replace(logo, logo_ok)
if "Link2" not in s:
    s = s.replace("import { Lock", "import { Link2, Lock")
# title block after logo
old_header = (
    close_tag
    + "\n        "
    + close_tag
    + "\n      </CardHeader>"
)
new_header = (
    close_tag
    + "\n          <div>\n            <CardTitle className=\"text-2xl\">Connexion Pronote</CardTitle>\n            <CardDescription>\n              Bonjour {studentName} — connecte ton ENT pour importer devoirs et cours dans Octo Learn.\n            </CardDescription>\n          </"
    + "div"
    + ">\n        </"
    + "motionResult"
    + ">\n      </CardHeader>"
)
new_header = new_header.replace("</motionResult>", close_tag)
if "Connexion Pronote" not in s:
    s = s.replace(
        close_tag + "\n        " + close_tag + "\n      </CardHeader>",
        close_tag
        + "\n          <div>\n            <CardTitle className=\"text-2xl\">Connexion Pronote</CardTitle>\n            <CardDescription>\n              Bonjour {studentName} — connecte ton ENT pour importer devoirs et cours dans Octo Learn.\n            </CardDescription>\n          "
        + close_tag
        + "\n        "
        + close_tag
        + "\n      </CardHeader>",
        1,
    )
p.write_text(s, encoding="utf-8")
print("ok", "motionResult" in s)
