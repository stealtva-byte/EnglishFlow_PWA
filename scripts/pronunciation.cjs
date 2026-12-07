const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");

const vowels = {
  AA: "ɑ", AE: "æ", AH: "ʌ", AO: "ɔ", AW: "aʊ", AY: "aɪ", EH: "ɛ",
  ER: "ɝ", EY: "eɪ", IH: "ɪ", IY: "i", OW: "oʊ", OY: "ɔɪ", UH: "ʊ", UW: "u",
};
const consonants = {
  B: "b", CH: "tʃ", D: "d", DH: "ð", F: "f", G: "ɡ", HH: "h", JH: "dʒ",
  K: "k", L: "l", M: "m", N: "n", NG: "ŋ", P: "p", R: "ɹ", S: "s",
  SH: "ʃ", T: "t", TH: "θ", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ",
};
const isVowel = (phone) => Object.hasOwn(vowels, phone.slice(0, -1)) && /[012]$/.test(phone);
const doubleOnsets = new Set("P L|P R|B L|B R|T R|D R|K L|K R|G L|G R|F L|F R|TH R|SH R|S L|S M|S N|S P|S T|S K|S W|K W|T W|D W|G W|TH W|HH W|F Y|M Y|P Y|B Y|K Y|HH Y|V Y|G Y".split("|"));
const tripleOnsets = new Set("S P L|S P R|S T R|S K R|S K W|S K L|S P Y|S K Y".split("|"));

function isOnset(phones) {
  if (phones.length === 1) return phones[0] !== "NG" && phones[0] !== "ZH";
  return (phones.length === 2 ? doubleOnsets : tripleOnsets).has(phones.join(" "));
}

function arpabetToIPA(pronunciation) {
  assert.equal(typeof pronunciation, "string", "ARPAbet must be text");
  const phones = pronunciation.trim().split(/\s+/);
  assert.ok(phones.every((phone) => isVowel(phone) || Object.hasOwn(consonants, phone)), `Unknown phone: ${pronunciation}`);
  const nuclei = phones.flatMap((phone, index) => isVowel(phone) ? [index] : []);
  assert.ok(nuclei.length, `No vowel in ${pronunciation}`);
  assert.ok(phones.filter((phone) => phone.endsWith("1")).length <= 1, `Multiple primary stresses: ${pronunciation}`);
  const marks = new Map();
  for (const [syllable, nucleus] of nuclei.entries()) {
    const stress = phones[nucleus].at(-1);
    if (stress === "0" || nuclei.length === 1) continue;
    let onset = syllable === 0 ? 0 : nucleus;
    if (syllable > 0) {
      const previous = nuclei[syllable - 1];
      for (let size = Math.min(3, nucleus - previous - 1); size > 0; size--) {
        if (isOnset(phones.slice(nucleus - size, nucleus))) {
          onset = nucleus - size;
          break;
        }
      }
    }
    marks.set(onset, stress === "1" ? "ˈ" : "ˌ");
  }
  return phones.map((phone, i) => {
    const symbol = phone === "AH0" ? "ə" : phone === "ER0" ? "ɚ" :
      isVowel(phone) ? vowels[phone.slice(0, -1)] : consonants[phone];
    return (marks.get(i) || "") + symbol;
  }).join("");
}

function validateIPA(text, label) {
  assert.ok(typeof text === "string" && /^\/[ɑæʌɔaʊɪɛɝeioəɚubtʃdðfɡhʒklmnŋpɹsθvwjzˈˌ ]+\/$/u.test(text), `Invalid IPA: ${label}`);
  const parts = text.slice(1, -1).split(" ");
  assert.ok(parts.every((part) => /[ɑæʌɔaʊɪɛɝeioəɚu]/u.test(part)
    && !/[ˈˌ]{2}|[ˈˌ]$/u.test(part)
    && (part.match(/ˈ/gu) || []).length <= 1
    && part.split(/[ˈˌ]/u).slice(1).every((syllable) => /[ɑæʌɔaʊɪɛɝeioəɚu]/u.test(syllable)),
  ), `Invalid syllable or stress: ${label}`);
}

function readDictionary(file, expectedSha) {
  assert.match(expectedSha || "", /^[a-f0-9]{64}$/i, "Pass the SHA-256 for the local CMUdict source");
  const bytes = readFileSync(file);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), expectedSha.toLowerCase(), "CMUdict SHA-256 differs");
  const entries = new Map();
  for (const line of bytes.toString("utf8").split(/\r?\n/)) {
    const match = /^([a-z0-9'.-]+)(?:\(\d+\))?\s+([A-Z012 ]+?)(?:\s*#.*)?$/i.exec(line.trim());
    if (!match) continue;
    const key = match[1].toLowerCase();
    const values = entries.get(key) || new Set();
    values.add(match[2].trim().replace(/ +/g, " "));
    entries.set(key, values);
  }
  assert.ok(entries.size > 100000, "Expected the full modern cmudict.dict");
  return entries;
}

function readDecisions(file) {
  const decisions = new Map();
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const [word, type, value, note, source] = line.split(" | ");
    assert.ok(word && value && note && !decisions.has(word), `Invalid decision: ${line}`);
    if (type === "variant") decisions.set(word, { parts: [value], reason: note });
    else if (type === "ipa") decisions.set(word, { ipa: value, reason: note, source });
    else if (type === "phrase") {
      const [primary, ...selections] = value.split("; ");
      assert.match(primary, /^[1-9]\d*$/, `Invalid primary component: ${word}`);
      decisions.set(word, { primary: Number(primary), selections, reason: note });
    } else assert.fail(`Unknown decision type: ${type}`);
  }
  return decisions;
}

function composePhrase(word, dictionary, option) {
  const components = word.toLowerCase().split(/[ -]+/);
  const variants = new Map();
  for (const part of option.selections) {
    const [word, phones] = part.split("=");
    assert.ok(components.includes(word) && !variants.has(word) && dictionary.get(word)?.has(phones),
      `Invalid phrase component in ${components.join(" ")}: ${part}`);
    variants.set(word, phones);
  }
  assert.ok(option.primary >= 1 && option.primary <= components.length, `Invalid primary component: ${word}`);
  return components.map((part, index) => {
    const values = dictionary.get(part);
    const selected = variants.get(part) || (values?.size === 1 && [...values][0]);
    assert.ok(selected, `Specify a CMUdict pronunciation for "${part}" in "${word}"`);
    assert.ok(index + 1 !== option.primary || /1\b/.test(selected), `Unstressed primary component: ${word}`);
    const ipa = arpabetToIPA(selected);
    if (selected.split(" ").filter(isVowel).length === 1) {
      return index + 1 === option.primary ? `ˈ${ipa}` : ipa;
    }
    return index + 1 === option.primary ? ipa : ipa.replaceAll("ˈ", "ˌ").replace(/^ˌ(?=[^ˌ]+ˌ)/, "");
  }).join(" ");
}

function lookupPronunciation(word, dictionary, verified) {
  const input = word.toLowerCase();
  const option = verified.get(input);
  const direct = dictionary.get(input);
  const words = direct ? [input] : input.split(/[ -]+/);
  if (words.length > 1 && !option) {
    return { pending: `${word}: phrase or compound requires a pronunciation decision` };
  }
  if (option) {
    if (typeof option.reason !== "string" || !option.reason.trim()) {
      return { pending: `${word}: missing editorial rationale` };
    }
    if (option.ipa) {
      assert.match(option.source || "", /^https:\/\//, `Independent source required for ${word}`);
      validateIPA(option.ipa, word);
      return { ipa: option.ipa };
    }
    if (option.primary) {
      const ipa = `/${composePhrase(word, dictionary, option)}/`;
      validateIPA(ipa, word);
      return { ipa };
    }
    if (option.parts?.length !== words.length || !words.every((part, i) => dictionary.get(part)?.has(option.parts[i]))) {
      return { pending: `${word}: editorial selection does not match the pinned dictionary` };
    }
    const ipa = `/${option.parts.map(arpabetToIPA).join(" ")}/`;
    validateIPA(ipa, word);
    return { ipa };
  }
  if (direct?.size === 1) {
    const [phones] = direct;
    if ((phones.match(/1\b/g) || []).length > 1) return { pending: `${word}: resolve compound primary stress` };
    const ipa = `/${arpabetToIPA(phones)}/`;
    validateIPA(ipa, word);
    return { ipa };
  }
  return { pending: `${word}: ${direct?.size > 1 ? `choose a context-appropriate variant: ${[...direct].join(" | ")}` : "not in dictionary; provide a sourced override"}` };
}

module.exports = { arpabetToIPA, lookupPronunciation, readDecisions, readDictionary, validateIPA };
