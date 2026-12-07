const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { lookupPronunciation, readDecisions, readDictionary, validateIPA } = require("./pronunciation.cjs");

const data = path.join(__dirname, "../data");
const file = path.join(data, "words.json");
const existing = JSON.parse(fs.readFileSync(file, "utf8")).slice(0, 600);
assert.equal(existing.length, 600);
const words = new Set(existing.map((item) => item.word.toLowerCase()));
const result = [...existing];
const check = process.argv[2] === "--check";
assert.ok(process.argv.length === 2 || (check && process.argv.length === 3), "Usage: node scripts/build-vocabulary.cjs [--check]");
const dictionaryFile = process.env.ENGLISHFLOW_CMUDICT;
assert.ok(dictionaryFile, "Release blocked: supply ENGLISHFLOW_CMUDICT and ENGLISHFLOW_CMUDICT_SHA256");
const source = JSON.parse(fs.readFileSync(path.join(data, "source/pronunciation-source.json"), "utf8"));
assert.equal(process.env.ENGLISHFLOW_CMUDICT_SHA256?.toLowerCase(), source.sha256, "Release blocked: source digest differs from the pinned revision");
const dictionary = readDictionary(dictionaryFile, source.sha256);
const decisions = readDecisions(path.join(data, "source/pronunciation-decisions.txt"));
const pending = [];
const usage = new Map(fs.readFileSync(path.join(data, "source/usage.txt"), "utf8")
  .trim().split("\n").map((line) => {
    const [word, example] = line.split(" | ");
    assert.ok(word && example, line);
    return [word, example];
  }));

for (const [stage, count] of [[3, 400], [4, 500]]) {
  const lines = fs.readFileSync(path.join(data, `source/stage${stage}.txt`), "utf8")
    .split("\n").filter((line) => line && !line.startsWith("#"));
  let index = 0;
  for (const line of lines) {
    const [theme, entries] = line.split(" | ");
    assert.ok(theme && entries, line);
    for (const entry of entries.split("; ")) {
      const [word, translation] = entry.split("=");
      assert.ok(/^[A-Za-z][A-Za-z' -]*$/.test(word) && translation, entry);
      assert.ok(!words.has(word.toLowerCase()), `Duplicate: ${word}`);
      words.add(word.toLowerCase());
      const id = `ef-${String(++index + (stage === 3 ? 600 : 1000)).padStart(4, "0")}`;
      const example = usage.get(word);
      const pronunciation = lookupPronunciation(word, dictionary, decisions);
      decisions.delete(word.toLowerCase());
      if (pronunciation.pending) pending.push(pronunciation.pending);
      result.push({ id, word, transcription: pronunciation.ipa, translation, theme, emoji: "", ...(example && { example }) });
      usage.delete(word);
    }
  }
  assert.equal(index, count, `Stage ${stage}`);
}
assert.equal(usage.size, 0, "Unused usage notes");
assert.equal(decisions.size, 0, "Unused pronunciation decisions");
if (pending.length) process.stderr.write(pending.join("\n") + "\n");
assert.equal(pending.length, 0, `Release blocked: ${pending.length} pronunciation decisions required`);
for (const word of result.slice(600)) validateIPA(word.transcription, word.word);

function emit(output, items) {
  const contents = JSON.stringify(items, null, 2) + "\n";
  if (check) assert.equal(fs.readFileSync(output, "utf8"), contents, `${path.basename(output)} differs from sources`);
  else fs.writeFileSync(output, contents);
}

for (const [name, getEntry] of Object.entries({
  sentences: (stage, id, sentence, translation, theme, answer) => ({
    id: `s-${id}`, sentence, translation, theme, stage,
    type: answer === "?" ? "Вопрос" : "Утверждение", words: sentence.split(" "),
  }),
  blanks: (stage, id, template, translation, theme, answer, ...wrong) => ({
    id: `blank-${id}`, template, translation, theme, stage, answer, options: [answer, ...wrong],
  }),
})) {
  const size = name === "sentences" ? 58 : 46;
  const output = path.join(data, `${name}.json`);
  const items = JSON.parse(fs.readFileSync(output, "utf8")).slice(0, size);
  const lines = fs.readFileSync(path.join(data, `source/${name}.txt`), "utf8").trim().split("\n");
  lines.forEach((line, index) => {
    const [stage, ...fields] = line.split(" | ");
    items.push(getEntry(Number(stage), String(size + index + 1).padStart(3, "0"), ...fields));
  });
  emit(output, items);
}

emit(file, result);
