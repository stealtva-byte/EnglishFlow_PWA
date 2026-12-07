# Pronunciation Source and Rebuild

All 900 appended cards have broad, rhotic General American IPA. The first
600 records, including their original transcription fields, are unchanged.

## Sources

The primary source is the [Carnegie Mellon Pronouncing Dictionary](https://github.com/cmusphinx/cmudict/tree/74790861f652b15e4ac49015a90074ad62a27690)
at revision `74790861f652b15e4ac49015a90074ad62a27690`. The SHA-256 of its
`cmudict.dict` is `81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22`.
The original [CMUdict license](licenses/CMUdict.txt) accompanies the
derived pronunciations. The upstream dictionary itself is not bundled.
The pinned metadata is in `data/source/pronunciation-source.json`.

Of the 900 records, 612 use a single CMUdict pronunciation without an override.
The [decision log](data/source/pronunciation-decisions.txt) records 110 CMUdict
variant selections, 170 phrase compositions and 8 source-linked IPA
exceptions. It documents decisions such as verb *refuse* and *tear*, noun
*subject*, *update*, *refund* and *progress*, and initial vs. final stress in
compounds. For the exceptions, Cambridge US pronunciations were used to check
the intended vowels and stress, then normalized to EnglishFlow's IPA
conventions. *Downstairs neighbor* combines the checked first component with
CMUdict's entry for *neighbor*.

The stage-4 drafts *letterbox* and *roadworks* were revised to the usual US
forms *mailbox* and *roadwork*. *Draw game* was corrected to *tied game*.
Their card IDs and the number of records at each stage did not change.

## Conversion

`AH0` maps to /ə/ and stressed `AH` to /ʌ/; `ER0` maps to /ɚ/, stressed
`ER` to /ɝ/, and `R` to /ɹ/. The converter uses common English onset
clusters to place primary/secondary stress. It omits stress on isolated
monosyllables and does not add aspirated consonants, flaps or vowel-length
marks. Each composed phrase selects one primary component and verifies its
parts against CMUdict. Citation-form stress is a teaching baseline, not a
prediction for every sentence. The conversion and editorial checks do not
constitute an independent phonetic audit or listening test of 900 readings.

## Verification

From the local checkout, with a copy of the pinned dictionary:

    ENGLISHFLOW_CMUDICT=/absolute/path/to/cmudict.dict \
      ENGLISHFLOW_CMUDICT_SHA256=81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22 \
      node scripts/build-vocabulary.cjs --check

`--check` compares the generated data to the checked-in JSON without
writing files. Omit it to regenerate. The builder rejects a wrong hash,
empty or invalid IPA, unresolved variants and unknown source data. The PWA
uses the prebuilt data; it needs neither CMUdict nor a network request to
show IPA. Playback still uses the available browser voice.
