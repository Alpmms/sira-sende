# Translations

Interface text: `i18n.js`, one line per string in the order en, de, fr, es, tr, ru. Card names: `data.js` (German in the object case, Russian as nominative>accusative). `node --test` fails if a string or placeholder is missing.

**Status: all non-English text is a machine-assisted draft and has not been checked by native speakers or specialists.** 
In 0.4.0 every string was spell-checked with Hunspell in its language and checked for missing placeholders, punctuation that differs between languages, and leftover English (`node tools/check-languages.js`). Turkish names of the recording methods were matched to terms used in Turkish university course material: *bekleme süresi kaydı, bütüncül aralık kaydı, parçalı aralık kaydı*. For German and Russian no authoritative glossary was found, so these terms need a specialist first: *Tact/такт, Mand, Grundrate/базовый уровень, Durchführungstreue/точность проведения*. A spell-checker does not judge meaning or tone.

The words spoken to the child need the most care:

1. A bilingual behaviour analyst revises the wording (Study → Wording).
2. A second person translates it back into English without seeing the original.
3. Both compare, resolve differences, and only then switch on "Reviewed".

Only the English wording and the Turkish question "Bu ne?" come from the published studies.
