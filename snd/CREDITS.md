# Where the sounds come from

## Real sounds of things

Shortened, evened out and faded in by this project. Animals and vehicles were taken from the [ESC-50](https://github.com/karolpiczak/ESC-50) collection (K. J. Piczak, 2015); only clips whose own licence is CC0 or CC BY were used, under the licence of each clip. Instruments are sampled notes from the FluidR3 sound font.

| Card | Source | By | Licence |
|---|---|---|---|
| dog (`k10`) | [Miniature Dachshund Bark - Indoors.wav](https://freesound.org/people/Ligidium/sounds/192236/) | Ligidium | CC0 1.0 |
| rooster (`k12`) | [rooster_crows_inside.aif](https://freesound.org/people/jsbarrett/sounds/200334/) | jsbarrett | CC0 1.0 |
| car (`k15`) | [120218_01 car horn (2).wav](https://freesound.org/people/toiletrolltube/sounds/175855/) | toiletrolltube | CC0 1.0 |
| train (`k17`) | [train_passing_by_fast.wav](https://freesound.org/people/aesqe/sounds/138212/) | aesqe | CC BY 3.0 |
| plane (`k18`) | [Airplane Pass.wav](https://freesound.org/people/zolopher/sounds/74361/) | zolopher | CC0 1.0 |
| drum (`k20`) | [FluidR3_GM taiko_drum](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |
| guitar (`k21`) | [FluidR3_GM acoustic_guitar_nylon](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |
| cow (`k53`) | [Cow mooing in south of France (Limousin)](https://freesound.org/people/felix.blume/sounds/163727/) | felix.blume | CC0 1.0 |
| sheep (`k55`) | [110419-000_sheep_bleating.wav](https://freesound.org/people/reinsamba/sounds/119161/) | reinsamba | CC BY 3.0 |
| frog (`k60`) | [tree frog.wav](https://freesound.org/people/reinsamba/sounds/15689/) | reinsamba | CC BY 3.0 |
| bee (`k63`) | [Bees in treetop.wav](https://freesound.org/people/J.Zazvurek/sounds/73585/) | J.Zazvurek | CC BY 3.0 |
| door (`k74`) | [Knock](https://freesound.org/people/TeamKill3r/sounds/180147/) | TeamKill3r | CC0 1.0 |
| toothbrush (`k75`) | [brushteeth.wav](https://freesound.org/people/ipears1/sounds/118069/) | ipears1 | CC0 1.0 |
| cat (`k9`) | [cat meow](https://freesound.org/people/tuberatanka/sounds/110011/) | tuberatanka | CC0 1.0 |
| helicopter (`u13`) | [helicopter1.wav](https://freesound.org/people/dwareing/sounds/181071/) | dwareing | CC0 1.0 |
| accordion (`u17`) | [FluidR3_GM accordion](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |
| banjo (`u25`) | [FluidR3_GM banjo](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |
| saxophone (`u5`) | [FluidR3_GM alto_sax](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |
| trumpet (`u62`) | [FluidR3_GM trumpet](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |
| flute (`u63`) | [FluidR3_GM flute](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |
| violin (`u9`) | [FluidR3_GM violin](https://github.com/gleitz/midi-js-soundfonts) | Frank Wen; B. Gleitzman | CC BY 3.0 |

## Spoken names

Made once with [Piper](https://github.com/rhasspy/piper) voices, stored here as MP3. No voice model is part of the app.

| Language | Voice | Recordings behind it |
|---|---|---|
| English | ljspeech | public domain |
| German | thorsten | CC0 |
| French | siwis | CC BY 4.0, [SIWIS, Honnet et al. (2017)](https://datashare.is.ed.ac.uk/handle/10283/2353) |
| Spanish | davefx | CC0 |
| Turkish | fahrettin | CC0 |
| Russian | denis | CC0 |

The German, French, Spanish, Turkish and Russian voices were trained by others starting from Piper's English "lessac" voice, whose recordings have their own research licence. Whoever wants to avoid that question can delete the `.bin` files: the app then uses the phone's voice.

## How they were checked

- A sound recogniser (CED, AudioSet classes) had to name the right source for the animals, vehicles, door and toothbrush. It did not recognise every instrument by name.
- A speech recogniser (Whisper small) had to write down each spoken name. Names it did not recognise were left out, and the phone's own voice is used there.
- **No person has listened to all of them yet.** A native speaker should.
