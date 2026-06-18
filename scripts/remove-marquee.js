const fs = require("fs");
const p = "c:/Users/adamh/Desktop/pst/src/components/home-hero.tsx";
let s = fs.readFileSync(p, "utf8");
const marker = '        <motionResult score={0} correct={0} total={0} deckId="" />';
const marker2 = '        <div className="border-t border-foreground/10 bg-background/40 py-6 backdrop-blur">';
let idx = s.indexOf(marker2);
if (idx < 0) {
  console.log("not found");
  process.exit(1);
}
const endMarker = "      </section>";
const end = s.indexOf(endMarker, idx);
const before = s.slice(0, idx);
const after = s.slice(end);
s = before + after;
fs.writeFileSync(p, s);
console.log("ok");
