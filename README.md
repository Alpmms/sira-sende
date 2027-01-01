# Sıra Sende · Your Turn

![Two felt puppets behind three picture cards](icons/share.png)

**[Open it](https://alpmms.github.io/sira-sende/)** · **[Research portal](https://alpmms.github.io/sira-sende/portal.html)** · [What is still missing](docs/ROADMAP.md)

Teaching protocols for autistic children as files that run. Two published verbal behaviour procedures are built in; specialists can copy one, change it without code, check it, run it on a phone, and send the file to another team. English, German, French, Spanish, Turkish, Russian. No server, no account, works offline. For phones, tablets and computers.

| Protocol | Source |
|---|---|
| Asking "What is this?" (mand for information) | Koldas, Sahin & Lechago (2024), [10.1002/bin.2046](https://doi.org/10.1002/bin.2046) |
| Reciprocal tacting | Koldas et al. (2024), [10.1002/bin.2069](https://doi.org/10.1002/bin.2069) |

> **Research prototype.** Not endorsed by the authors of the methods. No benefit to children has been shown with this app. For use under a behaviour analyst or special educator. Non-English wording is an unreviewed draft: see [docs/TRANSLATIONS.md](docs/TRANSLATIONS.md).

## Open it

- App: https://alpmms.github.io/sira-sende/ (iPhone: Safari, Share, Add to Home Screen. Android: Chrome, three dots, Install app.)
- Research portal for professors and analysts: https://alpmms.github.io/sira-sende/portal.html
- Needs iOS 15 or later, or an up-to-date Chrome.

## What it does

- **Today**: one thing at a time. The adult's turn shows the sentence to say; the child's turn shows the time and the possible answers. "No response" can only be recorded once the time is over. A session starts only if the child is willing, and the child can stop.
- **Phone on the table**: sit face to face. The cards face the child, the sentence faces the adult, and a light shows whose turn it is. The screen stays on during a session.
- **First session in three steps**: watch the puppets do one turn, find the cards the child knows with a quick check, start.
- **Real life**: note when the child uses the skill outside a session. The specialist sees it week by week.
- **For children who do not speak**: record answers given with a device, signs or picture cards, or switch on talk buttons in the app. A tap on them is timed to the millisecond.
- **Groups**: one phone for two to four children. The turn passes from child to child; each keeps their own protocol, help step, cards and record, and the pictures turn towards the child whose turn it is. One child can stop while the others go on. The starting level is measured one to one.
- **Reminders**: a calendar file with an alarm, and on Android a notice from the installed app. The text never mentions a child.
- **The child decides too**: buttons for break, all done and other cards under the pictures; the child picks what comes after the session and a few cards; "first cards, then ..." stays in view.
- **Photos of real things**: up to three per card, stored only on the device. The last one is kept for the generalization phase.
- **Camera inside the app**: live picture with a square frame, front and back lens, light and zoom where the phone allows it, then crop, turn and brighten. It warns about dark or possibly blurred pictures. It starts only on a press and stops when you leave; nothing is uploaded.
- **Your own objects**: photograph anything the child uses, write its name, see the sentence it makes, and it is a card. It can be removed again without touching finished sessions.
- **Listen to the cards**: names in six languages and the real sound of 21 things. Only cards the child already knows are offered, and plays are counted.
- **Your own voice**: record words, sentences, buttons and rewards. Silence is cut and loudness evened on the device, and the app uses the recording wherever it would otherwise use the computer's voice.
- **Move to another phone**: sessions, photos, voices and settings in one file, locked with a 12-character code that only the old phone shows.
- **Sending by itself (optional)**: an institution can run the small server in [`server/`](server/README.md). It stores locked letters it cannot read. No such server is running for this project.
- **Photo round**: twenty objects, one after another, with a short hint for each of the three photos. Nothing is uploaded.
- **Learn the buttons**: six short questions show whether the child knows what break, all done and other cards do. In a real session every press is respected, whatever the result.
- **Safe records**: a second copy in the browser, ten dated copies to go back to, photos in their own store, protection when two tabs are open, a rescue screen, and a button that erases everything from the device.
- **Real object test**: name real objects before and after training, without help or correction.
- **For a study**: a random draw of order and baseline length, participant bands, scores of outside scales, drafts of the ethics application, parent consent and preregistration (Turkish, English), and a picture page for the child's own yes or no (six languages).
- **Cards**: 129 pictures, own photos, your family's own word for a thing, printing at 7 × 7 cm.
- **Protocols**: library and editor for trials, sentences, help steps, answers and rules. It lists what is missing, previews a trial, and shows how often a weak learner would pass your criterion by chance.
- **Practice**: questions generated from the protocol file, choosing a recording method, and a measurement lab.
- **Results**: every session trial by trial, results by card and by place on the board, short opinion questions for the adult and the child, multiple-probe graph, NAP, Tau, Tau-U, PND, design checks, agreement, kappa, treatment integrity.
- **Sound and movement**, chosen per child: calm (still and silent, the default for a new learner), soft, or lively. Puppets speak, listen and cheer. A reaction comes only where the protocol calls for praise, and never while the child is thinking. A parent can record their own praise; it stays on the device.
- **For analysts and professors**: a caseload that lists who needs attention first; a case review with phase statistics, trend, stability and the conservative dual criterion; blind rating of graphs by several raters; entry of sessions from paper; a printable report; an R script for the CSV files.
- **Research portal** (`portal.html`): session data of both teaching studies as graphs and CSV, key numbers of three further articles, the questions only the author can answer, cases waiting for a review, and research copies pooled for analysis.
- **Family and specialist, without a server**: the specialist gives a link; the family's phone locks the results with it; only the specialist's browser can open them. The review travels back the same way. A research copy leaves out code, notes and dates. Photos and voice recordings are never sent. How it works: [docs/SHARING.md](docs/SHARING.md).
- **Study**: staggered start, random order, plan fingerprint, change log, CSV, draft method text.

"Where is it?" and "Who has it?" are **example templates**, not published procedures.

## Front page

`index.html` opens with a page for families and specialists: scrolling plays a short 3D film with two felt puppets, takes the help away word by word, spins the picture cards and draws one published learning curve. With "reduce motion" switched on it becomes a still page. The app itself starts at `index.html#home`.

The third film shows the group: the light of the turn goes round the table.

The puppets, scenes and films were modelled for this project in Blender; the sources are in [`art/`](art/).

## Made to be calm

Muted colours the child can choose from, new learners start without sound or movement, and the puppets show whose turn it is, the same place for the same thing, large touch targets, a typeface drawn for new readers. These choices follow general guidance; they have not been tested with autistic children yet.

## Made to spare the battery

All 3D light, shadow, fog and glow is computed beforehand in Blender and stored as pictures, so the phone only shows images. The front page stops drawing when nothing moves, the answer time bar runs without script, the sound engine closes after three seconds, the screen lock returns after four quiet minutes, and files open from the phone's own copy instead of the network.

## Run

Open `index.html`, or publish with GitHub Pages (Settings → Pages → Deploy from a branch → `main`, root). On a phone, open the Pages address and choose "Add to Home Screen" to use it like an app, also offline.
Tests (Node 20 or later): `node --test`

## What was tested

The engine has unit tests (`node --test`). Whole sessions were run automatically in Chromium with phone emulation (390×844, 360×640, 740×360) and in WebKitGTK 2.52, which shares its engine family with Safari. All screens were opened in six languages. It has **not** been tried on a physical iPhone or Android phone, nor with children.

## How the rules were checked

The published training sequences of all three children in the reciprocal tacting article are replayed through the engine. It gives the same step in 37 of 40 decisions; the other three are departures the article itself reports. Percentages were read off Figure 1. For "What is this?" the figure does not show which sessions used which prompt delay, so its steps cannot be replayed. Reading the figure raised two questions for the author (Karan's and Murat's training), listed in the portal.

Protocol format: [docs/PROTOCOL-FORMAT.md](docs/PROTOCOL-FORMAT.md) · Methods and data dictionary: [docs/METHODS.md](docs/METHODS.md) · Rule sources and open questions (Turkish): [docs/PROTOKOL.md](docs/PROTOKOL.md)

## Privacy

Records stay in the browser and leave it only when the user sends them, locked for one specialist. The app loads nothing from other sites. Use codes instead of names, back up often, and never commit participant data here.

## Türkçe

Otizmli çocuklara yönelik iki yayımlanmış sözel davranış protokolünü adım adım çalıştıran, araştırma verisi üreten açık kaynak uygulama. `index.html` dosyasını açmanız yeterli. Araştırma prototipidir; makalelerin yazarları onaylamamıştır ve yalnız uzman gözetiminde kullanılmalıdır.

## License

Code: MIT. Third-party credits: [NOTICE.md](NOTICE.md)
