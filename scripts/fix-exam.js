const fs = require("fs");
const path = "c:/Users/adamh/Desktop/pst/src/components/exam-session.tsx";

const bad =
  "      <motionResult score={0} correct={0} total={0} deckId={deckId} />";

const good = [
  '      <div className="flex items-center justify-between text-sm text-muted-foreground">',
  '        <span className="flex items-center gap-2">',
  '          <Timer className="h-4 w-4" />',
  "          {secondsLeft}s restantes",
  "        </span>",
  "        <span>Question {index + 1} / {total}</span>",
  "      </div>",
  "      <Progress value={((index + (revealed ? 1 : 0)) / total) * 100} />",
  '      <Card className="min-h-[280px] cursor-pointer" onClick={() => !revealed && setRevealed(true)}>',
  '        <CardContent className="flex min-h-[280px] flex-col items-center justify-center p-8 text-center">',
  "          {!revealed ? (",
  "            <>",
  '              <p className="mb-2 text-xs uppercase tracking-wider text-[#00f5ff]">Question</p>',
  '              <div className="prose prose-invert max-w-none text-xl">',
  "                <ReactMarkdown>{current.front}</ReactMarkdown>",
  "              </div>",
  "            </>",
  "          ) : (",
  "            <>",
  '              <p className="mb-2 text-xs uppercase tracking-wider text-[#c77dff]">Réponse</p>',
  '              <div className="prose prose-invert max-w-none text-xl">',
  "                <ReactMarkdown>{current.back}</ReactMarkdown>",
  "              </div>",
  "            </>",
  "          )}",
  "        </CardContent>",
  "      </Card>",
  "      {revealed && (",
  '        <div className="grid grid-cols-2 gap-3">',
  '          <Button variant="outline" onClick={() => advance(false)}>Incorrect</Button>',
  '          <Button onClick={() => advance(true)}>Correct</Button>',
  "        </div>",
  "      )}",
  '      <p className="text-center text-xs text-muted-foreground">Mode examen : pas de retour arrière, chrono 90 s.</p>',
].join("\n");

let content = fs.readFileSync(path, "utf8");
if (!content.includes(bad)) {
  console.error("bad marker not found");
  process.exit(1);
}
content = content.replace(bad, good);
fs.writeFileSync(path, content);
console.log("fixed");
