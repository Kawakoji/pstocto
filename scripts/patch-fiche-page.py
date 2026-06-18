from pathlib import Path

p = Path(r"c:\Users\adamh\Desktop\pst\src\app\fiche\page.tsx")
s = p.read_text(encoding="utf-8")
start = s.index("                return (\n                  <article")
end = s.index("                );\n              })}", start) + len("                );")
replacement = """                return (
                  <RevisionSheetCard
                    key={sheet.id}
                    sheet={{
                      id: sheet.id,
                      title: sheet.title,
                      topic: sheet.topic,
                      content: sheet.content,
                      subject: sheet.subject,
                      level: sheet.level,
                      chapter: sheet.chapter,
                      createdAt: sheet.createdAt,
                    }}
                    readingMinutes={meta.readingMinutes}
                    headingCount={meta.headingCount}
                  />
                );"""
s = s[:start] + replacement + s[end:]
p.write_text(s, encoding="utf-8")
print("patched")
