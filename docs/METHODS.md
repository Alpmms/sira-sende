# Methods

**Unit of analysis.** A = completed baseline sessions. B = completed training sessions at the protocol's last step (`IND` for reciprocal tacting, `d5` for "What is this?"). Prompted and stopped sessions are excluded, and so are sessions left out by hand. Leaving a session out requires a reason, which is logged and exported; report it.

| Index | Definition used in `effect()` |
|---|---|
| NAP | (pairs with B > A + half of ties) / all A×B pairs |
| Tau | (pairs with B > A − pairs with B < A) / all pairs |
| Tau-U | Tau with the baseline trend S(A) subtracted from the numerator; can fall outside −1 to 1 |
| PND | share of B sessions above the highest A session |

All four saturate when A and B do not overlap. They do not measure the size of a change.

**Agreement.** Trial by trial: both observers chose the same response code (and the same "known card" mark). Cohen's kappa is pooled over a learner's scored trials and is undefined when neither observer varies.

**By card and by place.** Only for trials about one unknown card, or with a single card. Percentages are per card and per position of the target. They are descriptive: there are few trials per cell, so treat a difference as a reason to look, not as a finding.

**Phase statistics.** Median, range, Theil-Sen slope in points per session, and the share of points within 25% of the phase median. A common convention calls a phase stable when that share is at least 80%.

**Conservative dual criterion (CDC).** Fisher, Kelley and Lomas (2003), doi:10.1901/jaba.2003.36-387, for an expected increase. The baseline mean line and the split-middle line are raised by 0.25 baseline standard deviations (n - 1) and extended. Unprompted sessions at the last step that lie above both lines are counted and compared with a binomial distribution (p = .5, one-sided, below .05). The split-middle line joins the medians of the two baseline halves; the middle point is left out when the number is odd, and the line is not re-adjusted. At least 3 baseline and 5 later sessions. Session numbers are the learner's own.

**Flags.** Rules of thumb of this software, not published cut-offs: 14 days without a session; baseline up 20 points over the last three sessions; five sessions on one help step; two of the last five sessions stopped by the child; no second observer after five sessions; integrity or agreement below 80%; one board position 40 points below another with at least five trials each.

**Blind rating.** Order is random per rater, codes are hidden and phases are called A and B. Agreement is the share of rater pairs giving the same answer (yes, unclear, no), not corrected for chance.

**Sound and movement.** The setting is stored with every session (`sound_and_movement`) and exported, because it may change the reinforcing value of praise. Keep it constant within a study, or treat a change as a departure.

**Table mode.** `face_to_face` = 1 when the cards were turned towards the child on a device lying between the two. Card numbers in the adult's instructions are then counted from the adult's side; `target_position` in the data is always from the child's side.

**Child's buttons.** `breaks`, `break_seconds`, `card_changes`, `ended_by` (child or adult). A break restarts the trial at the adult's sentence. "Other cards" replaces all cards of the trial by cards of the same kind, keeps the position of the target, and is offered at most three times a session; such trials have `cards_changed_by_child` = 1. "All done" ends the session, which is stored as stopped and does not enter decisions. Neither source article had these buttons.

**Child's choices.** `reward` is the activity the child chose for after the session; it is not delivered trial by trial. Up to three known cards chosen by the child are drawn first (`known_cards_chosen_by_child`). Once a plan is registered, only the reward can be chosen, so that card selection follows the plan.

**Photographs.** `photo_numbers` lists, per card, which photograph was shown. With two or more, training rotates through all but the last, and the generalization phase shows only the last. Carter and Hartley (2021, doi:10.1007/s10803-020-04771-2) found better retention of names from colour photographs than from black-and-white cartoons in autistic children; this app's drawings are in colour, so the difference may be smaller. Allen, Hartley and Cain (2015, doi:10.3389/fpsyg.2015.00138) found more extension to real objects with several exemplars. Do not add photographs in the middle of a phase.

**Real object test.** One pass over 3 to 10 objects in random order, no help, no feedback. Training status is taken from the records (`before` or `after` the first completed training session). It is a probe by the same adult, without a second observer.

**Draw.** Order is shuffled and each child receives a number of baseline sessions: the first at least the chosen minimum, each later child two or three more than the one before. The seed, every repeated draw and its result stay in the change log, and the number of draws is reported in the method text. The app keeps a child in baseline until the drawn number is reached. It does not compute a randomization test; with three children there are only six orders, so the smallest possible p is .17.

**Participant bands and scales.** Age, spoken language and setting are broad bands. Totals of outside scales are typed in by the user; the app does not contain any scale.

**Groups.** `group_size` = 2 to 4 when trials alternated between children on one device. Each child's session is an ordinary session of that child's own protocol; only the order of trials is shared. When one child's trials are finished the others go on. Neither source article tested this. Evidence is mixed: in a pilot with pairs, three of four participants acquired more targets one to one (Croner et al. 2018, doi:10.1007/s40617-018-0234-z); a meta-analysis for preschool children found no significant difference between individual and group intervention (Tachibana et al. 2018, doi:10.1371/journal.pone.0196272). Children can also learn from watching, so a group contaminates another child's baseline: the app does not offer baseline sessions in a group, and in a multiple-probe design participants who still wait for training should not sit in. Do not mix group and one-to-one sessions within a phase.

**Published data in the portal.** `published-data.csv` holds points read off Figure 1 of each teaching article, rounded to the axis marks. In "What is this?" asking and naming are separate columns and `percent_correct` is their sum.

**Button check.** Each of the three needs (rest, stop, other cards) is described twice in random order, with the buttons in a new order each time. The file `button-check.csv` lists the need, the button pressed and whether the adult helped. Two unaided matches out of two is the app's own rule of thumb; guessing alone gives that for one button in 1 of 9 cases. It has not been validated, and it never decides whether a press in a session is honoured.

**Example skills.** "Where?" and "Who?" cannot be started for a real learner until the adult enters which specialist checked them. The name and date go into the method text. The app cannot verify the claim.

**Voice.** A familiar recorded voice replaces the computer's voice. Whether this changes learning has not been tested here; if it matters for a study, keep it the same for all sessions.

**Listening page.** Hearing the name of an untaught card outside the sessions would be teaching and could raise the baseline. The page therefore offers only cards marked correct three times. `listening.csv` gives the number of plays per card. Real sounds of things are never played in a session: they would be an extra cue that neither article used.

**Research copies.** Session days are counted from the learner's first session (day 1). The learner code, notes, reasons, places, dates, own words and photos are left out; own cards are numbered. A record keeps a random identifier so that a later copy replaces an earlier one. With few participants a record may still be recognisable to somebody who knows the child. In most countries these are health data of a child: collecting them needs a lawful basis, informed consent and ethics approval.

**Quick card check.** Three probes per card with other cards in between. When a protocol needs no unknown cards, a card is dropped after its first miss, so its status stays open instead of "unknown".

**Real-life moments** (`real-life.csv`) are reported by the adult: date, help or no help, place, note. They are uncontrolled reports, not probes of generalization.

**Paper sessions** hold date, phase, step and percent only (`entered_from_paper` = 1). They count in graphs and statistics, not in trial data, agreement or integrity.

**Case files** carry a SHA-256 of the learner record, so accidental changes are noticed. It is not a signature.

**Talk buttons.** In `buttons` mode the child's tap is the response and `child_tap_ms` runs from the adult pressing "Said it" to the tap. In "What is this?" the board offers one button, so a high rate may reflect the only choice available; the trials where asking is not needed are the check on this. Data from different answer modes should not be pooled. The published studies used spoken answers.

**Opinions (social validity).** Five statements for the adult (1 to 5) and two questions for the child (three faces), written for this app. They have no evidence of reliability or validity. Use a published scale if the study depends on it.

**Integrity.** Observer-scored steps done correctly / applicable steps (cards, instruction, prompt, consequence).

**Design checks.** The original What Works Clearinghouse criteria: at least 3 cases, 3 start points, 5 points per phase (3–4 with reservations), second-observer data in every phase, mean agreement of at least 80%. WWC 5.0 is stricter; check it separately.

**Staggering.** With the option on, a learner's training starts once the previous learner in the same protocol meets the training criterion.

**Criterion table.** Exact probability of a run of 3 or 4 sessions with at least 4 of 5 correct within 20 sessions, for a constant true accuracy and independent trials.

**Measurement lab.** An alternating process with exponential durations and pauses over 600 s. Average errors come from 300 fixed seeds.

**Fingerprint.** SHA-256 of the engine version, rule tables, criterion, observer share, staggering, study name, learner order and teaching wording. It is stored with every session. The file is on the user's device and can be edited, so for real preregistration deposit the fingerprint with an independent registry such as OSF.

## Data dictionary: trials.csv

`learner` code · `sample_learner` 1 = made-up sample · `protocol_id`, `protocol_name` · `session` · `phase` · `step` step id from the protocol file · `stopped` 1 = ended at the child's wish · `trial` · `trial_type` id from the protocol file · `cards` left to right, English names · `target_position` card the trial is about, 0 = none · `response` id from the protocol file · `asked_about_known_card` · `seconds_to_record` from the adult pressing "Said it" to recording, **not** the child's latency · `child_tap_ms` time to the child's own tap, only with talk buttons · `observer_response` · `ti_*` 1 yes, 0 no, x not applicable

`sessions.csv` adds `percent_correct`, `percent_with_partial`, `counted_trials`, `response_counts`, `incorrect_in_uncounted_trials`, agreement, integrity, departure reason, seed, `protocol_fingerprint`, `plan_fingerprint`, `answer_mode`, `group_size`, `warmup_done`, `excluded_reason` and `note`.
