# Protocol file, format 1

A protocol is one JSON object. The app runs any file that `Engine.validate(file)` accepts (it returns a list of problems; an empty list means ready). The two published procedures in `protocols.js` use the same format.

| Field | Meaning |
|---|---|
| `schema` | `1` |
| `name` | text |
| `source` | `[{text, doi?}]` |
| `based_on` | set when a protocol is copied: name and fingerprint of the original |
| `window` | seconds to answer, 1–60 |
| `warmup` | optional, easy tasks before the first trial, 0–5 |
| `session.trials` | `[{type, n}]`, how many trials of each kind (1–60 in total) |
| `session.apart` | kinds that never come twice in a row |
| `types.<id>` | `name`, `known` and `unknown` cards (1–6 together), `target` (`known`, `unknown`, `none`), `counted` (part of the percentage), optional `say` (replaces the step's sentences) and `note` |
| `probe.say` | what the adult says in baseline, generalization and follow-up |
| `steps` | help steps from most to least: `{id, name, say: [keys], point}`. The last step is the goal |
| `responses.<type>` | `{id, name, counts, partial?, tap? (`ask`, `other` or `same`: which tap by the child means this answer), waits? (only allowed once the time is over), names? (the child named the target), does: {probe, train, <step id>?}}` |
| `does` values | `praise`, `info`, `infoPraise`, `promptInfo`, `promptFull`, `nameKnown`, `next`, `remove` |
| `rules` | `fadeAt` (one session at or above: less help), `dropAt` and `dropRun` (sessions in a row at or below: more help; `null` = never), `masteryPct`, `masteryRun` |
| `phases` | `baselineMin`, `genRun`, `genPct`, `maintDays: [from, to]`, `maintSessions` |
| `lines.<language>` | sentences by key: `sd` `see` `q` `full` `part` `ask` `info` `infoPl` `praise` `x1` `x2`. `{n}` card name with article, `{a}` form after "I see", `{w}` bare word |

**Same file, same procedure.** The fingerprint is the SHA-256 of the file with sorted keys. It is shown in the editor, stored with every session and written into both CSV files. Two teams with the same fingerprint ran the same protocol. The `id` is part of the fingerprint and is kept when a file is opened elsewhere unless it is already taken there.

**After the first session** a protocol is locked. Changes need a copy, which keeps a link to the original in `based_on`.

**What format 1 cannot express yet:** prompt fading within a session, more than one exchange per trial, error-correction chains, alternating treatments, or percentages of time.
