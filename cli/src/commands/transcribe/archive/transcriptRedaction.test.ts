import assert from "node:assert/strict";
import test from "node:test";

import { parsePrivateRedactionsYaml, privateRedactionsSchema } from "./privacy.js";
import { findUnsafePublicSpeakerLabels, redactTranscript } from "./transcriptRedaction.js";

function manifest(options?: { speakerLabels?: "preserve" | "neutralize"; transcripts?: string }): ReturnType<typeof parsePrivateRedactionsYaml> {
  return parsePrivateRedactionsYaml(`version: 1
reviewed: true
audio: []
transcripts:${options?.transcripts ?? " []"}
speakerLabels: ${options?.speakerLabels ?? "preserve"}
`);
}

test("redacts overlapping events once while preserving surrounding transcript structure", () => {
  const input = `# Session Transcript

Source: synthetic.flac

[00:00:00 - 00:00:01] Before.
[00:00:01 - 00:00:02] First private event.
[00:00:02 - 00:00:03] Second private event.
[00:00:03 - 00:00:04] After.
`;
  const result = redactTranscript(
    input,
    manifest({
      transcripts: `
  - id: synthetic-opening
    start: "00:00:01.000"
    end: "00:00:03.000"
    replacement: "[microphone identity check redacted]"`,
    }),
  );

  assert.equal(
    result.text,
    `# Session Transcript

Source: synthetic.flac

[00:00:00 - 00:00:01] Before.
[00:00:01.000 - 00:00:03.000] [microphone identity check redacted]
[00:00:03 - 00:00:04] After.
`,
  );
  assert.deepEqual(result.appliedRuleIds, ["synthetic-opening"]);
  assert.equal(result.redactionCount, 1);
  assert.equal(result.neutralizedSpeakerLabelCount, 0);
});

test("redacts private conversation with an accurate label and keeps adjacent gameplay", () => {
  const policy = parsePrivateRedactionsYaml(`version: 1
reviewed: true
audio:
  - id: private-conversation
    start: "00:00:01.000"
    end: "00:00:03.000"
    channels: all
    reason: private-conversation
transcripts:
  - id: private-conversation
    start: "00:00:01.000"
    end: "00:00:03.000"
    replacement: "[private conversation redacted]"
speakerLabels: neutralize
`);
  const result = redactTranscript(
    "[00:00:00 - 00:00:01] The party enters.\n" +
      "[00:00:01 - 00:00:03] Synthetic household detail.\n" +
      "Private continuation on a second line.\n\nAnother private paragraph.\n" +
      "[00:00:03 - 00:00:04] Roll initiative.\n",
    policy,
  );
  assert.equal(policy.audio[0]?.reason, "private-conversation");
  assert.equal(result.text,
    "[00:00:00 - 00:00:01] The party enters.\n" +
      "[00:00:01.000 - 00:00:03.000] [private conversation redacted]\n" +
      "[00:00:03 - 00:00:04] Roll initiative.\n");
  assert.deepEqual(result.appliedRuleIds, ["private-conversation"]);
});

test("redacts zero-duration transcript events at the start but not the end of a rule", () => {
  const manifest = privateRedactionsSchema.parse({
    version: 1,
    reviewed: true,
    audio: [],
    transcripts: [{ id: "private", start: "00:00:02.000", end: "00:00:03.000", replacement: "[private conversation redacted]" }],
    speakerLabels: "preserve",
  });
  const result = redactTranscript([
    "[00:00:02 - 00:00:02] Private name",
    "[00:00:02 - 00:00:03] Private context",
    "[00:00:03 - 00:00:03] Gameplay resumes",
  ].join("\n"), manifest);
  assert.doesNotMatch(result.text, /Private name|Private context/);
  assert.match(result.text, /Gameplay resumes/);
});

test("redacts an exact reviewed phrase without discarding safe prose in the same timed event", () => {
  const policy = privateRedactionsSchema.parse({
    version: 1, reviewed: true, audio: [], speakerLabels: "neutralize",
    transcripts: [{
      id: "mixed-opening", start: "00:00:00.000", end: "00:00:09.000",
      replacement: "[microphone identity check redacted]",
      exactText: "Test Example Person. Recording ready.",
    }],
  });
  const input = "[00:00:01 - 00:00:25] [speaker:Example Person] Test Example Person. Recording ready. Previously, the party reached the gate.\n" +
    "The recap continues on another line.\n" +
    "[00:00:25 - 00:00:30] Safe gameplay.\n";
  const result = redactTranscript(input, policy);
  assert.equal(result.text, "[00:00:01 - 00:00:25] [microphone identity check redacted] Previously, the party reached the gate.\n" +
    "The recap continues on another line.\n" +
    "[00:00:25 - 00:00:30] Safe gameplay.\n");
  assert.deepEqual(result.appliedRuleIds, ["mixed-opening"]);
  assert.throws(() => redactTranscript(input.replace("Test Example Person.", "Different phrase."), policy), /exact text/u);
  assert.throws(() => redactTranscript(input.replace("Recording ready.", "Recording ready. Test Example Person. Recording ready."), policy), /exact text/u);
  assert.throws(() => redactTranscript(input.replace("00:00:01 - 00:00:25", "00:01:01 - 00:01:25"), policy), /no timestamped event/u);
});

function exactManifest(exactText: string): ReturnType<typeof privateRedactionsSchema.parse> {
  return privateRedactionsSchema.parse({
    version: 1, reviewed: true, audio: [], speakerLabels: "neutralize",
    transcripts: [{
      id: "exact-phrase", start: "00:00:00.000", end: "00:00:03.000",
      replacement: "[private conversation redacted]", exactText,
    }],
  });
}

test("rejects overlapping literal occurrences of an exact phrase", () => {
  assert.throws(
    () => redactTranscript("[00:00:01 - 00:00:02] banana.\n", exactManifest("ana")),
    /exact text must match once/u,
  );
});

test("does not match an exact phrase in the timestamp prefix", () => {
  assert.throws(
    () => redactTranscript("[00:00:01 - 00:00:02] Public prose.\n", exactManifest("00:00:01")),
    /exact text must match once/u,
  );
});

test("redacts timestamp-like prose without changing its timestamp prefix", () => {
  const result = redactTranscript(
    "[00:00:01 - 00:00:02] Use 00:00:01 as a code.\n",
    exactManifest("00:00:01"),
  );
  assert.equal(result.text, "[00:00:01 - 00:00:02] Use [private conversation redacted] as a code.\n");
});

test("matches exact phrases in prose rather than structural metadata", () => {
  const policy = exactManifest("Example Person");
  assert.throws(
    () => redactTranscript("[00:00:01 - 00:00:02] [speaker:Example Person] Public prose.\n", policy),
    /exact text must match once/u,
  );
  const result = redactTranscript(
    "[00:00:01 - 00:00:02] [speaker:Example Person] Example Person says something.\n",
    policy,
  );
  assert.equal(result.text, "[00:00:01 - 00:00:02] [private conversation redacted] says something.\n");
});

test("redacts an exact phrase in a continuation paragraph without dropping other prose", () => {
  const input = "[00:00:01 - 00:00:02] Safe opening.\n\nPrivate phrase. Safe continuation.\n" +
    "[00:00:03 - 00:00:04] Safe next event.\n";
  assert.equal(
    redactTranscript(input, exactManifest("Private phrase.")).text,
    input.replace("Private phrase.", "[private conversation redacted]"),
  );
});

test("rejects empty, whitespace-only and multiline exact phrases", () => {
  for (const exactText of ["", "   ", "first\nsecond", "first\rsecond"]) {
    assert.throws(() => exactManifest(exactText));
  }
});

test("fails closed when a transcript rule applies to no event", () => {
  assert.throws(
    () =>
      redactTranscript(
        "[00:00:00 - 00:00:01] Public event.\n",
        manifest({
          transcripts: `
  - id: missing-event
    start: "00:01:00.000"
    end: "00:01:01.000"
    replacement: "[microphone identity check redacted]"`,
        }),
      ),
    /missing-event.*no timestamped event/i,
  );
});

test("neutralizes physical labels from public-safe channel evidence", () => {
  const input = `[00:00:00 - 00:00:01] [speaker:Example Person] [channel:left] Left line.
[00:00:01 - 00:00:02] [channel:right] [speaker:Another Person] Right line.
[00:00:02 - 00:00:03] [speaker:Unknown Person] Unmapped line.
[00:00:03 - 00:00:04] [speaker:left] [channel:left] Already safe.
`;
  const result = redactTranscript(input, manifest({ speakerLabels: "neutralize" }));

  assert.equal(
    result.text,
    `[00:00:00 - 00:00:01] [speaker:left] [channel:left] Left line.
[00:00:01 - 00:00:02] [channel:right] [speaker:right] Right line.
[00:00:02 - 00:00:03] Unmapped line.
[00:00:03 - 00:00:04] [speaker:left] [channel:left] Already safe.
`,
  );
  assert.equal(result.neutralizedSpeakerLabelCount, 3);
  assert.deepEqual(findUnsafePublicSpeakerLabels(result.text), []);
});

test("reports unsafe structural labels without treating dialogue names as labels", () => {
  const text = `[00:00:00 - 00:00:01] Example Person speaks in dialogue.
[00:00:01 - 00:00:02] [speaker:Example Person] Labelled line.
[00:00:02 - 00:00:03] [speaker:right] Safe line.
`;
  assert.deepEqual(findUnsafePublicSpeakerLabels(text), [{ line: 2 }]);
});
