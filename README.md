# Sıra Sende · Your Turn

![Two felt puppets behind three picture cards](icons/share.png)

**[Open it](https://alpmms.github.io/sira-sende/)** · [What is still missing](docs/ROADMAP.md)

Teaching protocols for autistic children as files that run. Two published verbal behaviour procedures are built in; specialists can copy one, change it without code, check it, run it on a phone, and send the file to another team. English, German, French, Spanish, Turkish, Russian. No server, no account, works offline. For phones, tablets and computers.

| Protocol | Source |
|---|---|
| Asking "What is this?" (mand for information) | Koldas, Sahin & Lechago (2024), [10.1002/bin.2046](https://doi.org/10.1002/bin.2046) |
| Reciprocal tacting | Koldas et al. (2024), [10.1002/bin.2069](https://doi.org/10.1002/bin.2069) |

> **Research prototype.** Not endorsed by the authors of the methods. No benefit to children has been shown with this app. For use under a behaviour analyst or special educator. Non-English wording is an unreviewed draft: see [docs/TRANSLATIONS.md](docs/TRANSLATIONS.md).

## What it does

- **Today**: one thing at a time. The adult's turn shows the sentence to say; the child's turn shows the time and the possible answers. "No response" can only be recorded once the time is over. A session starts only if the child is willing, and the child can stop.
- **Phone on the table**: sit face to face. The cards face the child, the sentence faces the adult, and a light shows whose turn it is. The screen stays on during a session.
- **First session in three steps**: watch the puppets do one turn, find the cards the child knows with a quick check, start.
- **Real life**: note when the child uses the skill outside a session. The specialist sees it week by week.
- **For children who do not speak**: record answers given with a device, signs or picture cards, or switch on talk buttons in the app. A tap on them is timed to the millisecond.
- **Cards**: 70 pictures, own photos, your family's own word for a thing, printing at 7 × 7 cm.
- **Protocols**: library and editor for trials, sentences, help steps, answers and rules. It lists what is missing, previews a trial, and shows how often a weak learner would pass your criterion by chance.
- **Practice**: questions generated from the protocol file, choosing a recording method, and a measurement lab.
- **Results**: every session trial by trial, results by card and by place on the board, short opinion questions for the adult and the child, multiple-probe graph, NAP, Tau, Tau-U, PND, design checks, agreement, kappa, treatment integrity.
- **Sound and movement**, chosen per child: calm (still and silent, the default for a new learner), soft, or lively. Puppets speak, listen and cheer. A reaction comes only where the protocol calls for praise, and never while the child is thinking. A parent can record their own praise; it stays on the device.
- **For analysts and professors**: a caseload that lists who needs attention first; a case review with phase statistics, trend, stability and the conservative dual criterion; blind rating of graphs by several raters; entry of sessions from paper; a printable report; an R script for the CSV files.
- **Family and specialist, without a server**: the family sends a case file, the specialist opens it, writes a review and sends it back. The review then appears on the family's first screen. Photos and voice recordings are never part of the file.
- **Study**: staggered start, random order, plan fingerprint, change log, CSV, draft method text.

"Where is it?" and "Who has it?" are **example templates**, not published procedures.

## Front page

`index.html` opens with a page for families and specialists: scrolling plays a short 3D film with two felt puppets, takes the help away word by word, spins the picture cards and draws one published learning curve. With "reduce motion" switched on it becomes a still page. The app itself starts at `index.html#home`.

The puppets, scenes and film were modelled for this project in Blender; the sources are in [`art/`](art/).

## Made to be calm

Muted colours the child can choose from, new learners start without sound or movement, and the puppets show whose turn it is, the same place for the same thing, large touch targets, a typeface drawn for new readers. These choices follow general guidance; they have not been tested with autistic children yet.

## Run

Open `index.html`, or publish with GitHub Pages (Settings → Pages → Deploy from a branch → `main`, root). On a phone, open the Pages address and choose "Add to Home Screen" to use it like an app, also offline.
Tests (Node 20 or later): `node --test`

## What was tested

The engine has unit tests (`node --test`). Whole sessions were run automatically in Chromium with phone emulation (390×844, 360×640, 740×360) and in WebKitGTK 2.52, which shares its engine family with Safari. All screens were opened in six languages. It has **not** been tried on a physical iPhone or Android phone, nor with children.

## How the rules were checked

The published training sequences of all three children in the reciprocal tacting article are replayed through the engine. It gives the same step in 37 of 40 decisions; the other three are departures the article itself reports. Percentages were read off Figure 1. The "What is this?" rules have unit tests but no such replay yet.

Protocol format: [docs/PROTOCOL-FORMAT.md](docs/PROTOCOL-FORMAT.md) · Methods and data dictionary: [docs/METHODS.md](docs/METHODS.md) · Rule sources and open questions (Turkish): [docs/PROTOKOL.md](docs/PROTOKOL.md)

## Privacy

Records stay in the browser and are sent nowhere. The app loads nothing from other sites. Use codes instead of names, back up often, and never commit participant data here.

## Türkçe

Otizmli çocuklara yönelik iki yayımlanmış sözel davranış protokolünü adım adım çalıştıran, araştırma verisi üreten açık kaynak uygulama. `index.html` dosyasını açmanız yeterli. Araştırma prototipidir; makalelerin yazarları onaylamamıştır ve yalnız uzman gözetiminde kullanılmalıdır.

## License

Code: MIT. Third-party credits: [NOTICE.md](NOTICE.md)
