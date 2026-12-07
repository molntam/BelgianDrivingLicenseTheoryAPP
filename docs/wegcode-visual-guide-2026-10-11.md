# Wegcode visual learning guide

The Windows/browser-voice version now has a **Signs & road markings** page at `#road-guide`, available from the sidebar and Learning path. Each course lesson with matching material links to a guide filtered to that lesson.

## Source and coverage

Source: [Royal Decree of 1 December 1975, consolidated Dutch text on Wegcode](https://www.wegcode.be/nl/regelgeving/1975120109~hra8v386pu), fetched and reviewed on **11 October 2026**.

- All 345 unique regulation image URLs were downloaded locally, covering the 518 image occurrences in the source's regulation body.
- Repeated images are downloaded once. Their different statutory contexts remain separate where applicable; variants and related pictures within a provision share a learning card.
- The result is 299 cards: warnings, priority, prohibitions, mandatory directions, parking, information signs, traffic signals, markings, road rules and historical models.
- Site logos, navigation images, advertisements and editorial notification panels are excluded.
- Original GIF/PNG source designs are retained. The source's illustrations are mainly signs and diagrams, rather than street photographs; the existing 80 picture questions still provide photographic practice separately.

The catalogue keeps the statutory Dutch wording with each image and an article/provision link. All 299 cards have descriptive English/Dutch titles, learning explanations and memory cues, including every sign, grouped supplementary plate, road-type illustration, marking diagram, illustrated rule and historical model. English mode shows the English learning text; the exact Dutch source remains in the expandable **Official Dutch text** panel. The build rejects missing translations.

Expired name-only F1/F3 models in Article 85.2 are labelled historical with the 1 June 2015 cutoff. The old limited-parking-zone models in Article 85.4 carry their 31 December 2018 cutoff. The mixed built-up-area illustrations in Articles 2.12 and 70.3 explicitly distinguish the old pictures from the current silhouette models. Historical cards have no current-course lesson mapping.

## Learning behaviour

Search accepts English and Dutch terms, accents and sign codes. Multiple words must all match; sign-code boundaries distinguish B1 from B11. Category and lesson filters combine with search. Cards load in groups of 36. Opening a lesson's guide link clears old search/category filters so the related illustrations are visible immediately.

Every card provides the original picture, an enlarge-image link, a source link, and expandable official Dutch text. The guide provides its own English/Nederlands toggle. Existing quiz narration, answer shuffling, scoring and saved-progress formats are unchanged.

Examples teach the distinction between actual laden mass at C21 and maximum authorised mass on a C23 plate, between F17 bus-lane and F18 reserved-track exceptions, and between a lane-dividing line and an edge line. F17 notes preserve the Article 85.33 school-transport/taxi transition through 31 May 2027. The central-carriageway note cites Articles 15.3/16.5 for permitted side-strip use; the F8 tunnel note separates lighting safety advice from Article 30's legal conditions.

## Source records and regeneration

`scripts/import-wegcode.py` uses the cached `.openai/wegcode-source.html` by default and supports `--refresh`, `--extract-only`, `--checked-on` and `--contact-sheets`. It validates coverage against the unique image URLs in the regulation body and verifies all downloaded pictures with Pillow. Six contact sheets were visually inspected.

The import produces `dist/wegcode-visuals-raw.json`, `scripts/wegcode-assets.json` and the `dist/assets/wegcode-*` originals. `scripts/author-wegcode-learning.py` combines its authored notes with the supplemental `scripts/wegcode-learning-{signs,information,rules}.json` files and requires exact coverage of all imported IDs. `scripts/author-visual-guide.py` validates complete bilingual fields and combines them with the full source catalogue; `scripts/compile.mjs` includes the result in the static app. The ordinary compile pipeline uses the checked local files and makes no network request. A future source refresh requires translation of any new cards and review of the study notes before claiming a new checked snapshot.

The image manifest records original download URLs, article URLs, authorship/source attribution, checked dates, dimensions, SHA-256 hashes and source-file rights notes. The existing Wikimedia gallery stays separate from the compact Wegcode summary in Book & sources.

The source file's reuse licence is not labelled Creative Commons. [Wegcode's terms](https://www.wegcode.be/nl/algemene-voorwaarden) reserve rights in site content; the manifest distinguishes official statutory designs from the unspecified reuse licence of the provider's image files. No blanket permission for public reuse is asserted.

## Verification

Content integrity checks verify all 31 existing lessons, 235 bilingual questions, complete bilingual fields on all 299 guide entries, their original source/image mappings, historical labels, local image credits and file hashes. The 18 production-code regressions cover quiz/audio behaviour plus bilingual guide search, combined filters, pagination/reset, language switching, lesson navigation, escaped source text and separate attribution sections. The production catalogue is rendered in both languages to check that every English card shows an explanation and reminder without a Dutch fallback; the eight previously untranslated warning examples have descriptive English names.

Browser checks covered category and language switching, source text expansion, no-result/reset behaviour, lesson-to-guide navigation and road-marking diagrams. The translation follow-up verified all warning-card titles, English A5/A19/A35 cards with loaded images, the original A5 Dutch text, Dutch language switching and the F63 fuel/charging variants. A 390 × 844 phone check of the long Article 9 cycle-path explanation showed intact images, wrapped text and no horizontal overflow. The updated desktop preview is saved as `wegcode-guide-english.png` with the task artifacts.
