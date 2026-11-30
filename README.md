<!-- esasim: cover -->
![Text to Speech](assets/cover.jpg)
<!-- /esasim: cover -->

<div align="center">

# Text to Speech

**Type the words. Choose a voice. Hear it spoken, then make it sound like a phone call, a 1940s radio, a cathedral or a robot.**

Turn any text into natural speech with open text-to-speech models from Hugging Face, run on your own NVIDIA GPU or on any CPU. The **Speech Studio** walks you through three steps (what to say, who says it, how it should sound) on a colourful gradient, then follows the run with wavy rings around the EsaSim logo. Every take lands in one list where you switch between the original and each effect **while it plays**, at the same position, and download WAV or MP3. 43 effect presets in five categories, plus sliders to fine-tune pitch, speed, reverb, echo, EQ and more.

![type](https://img.shields.io/badge/type-Generative%20Audio-blue) ![language](https://img.shields.io/badge/language-Python-3776AB) ![runs on](https://img.shields.io/badge/runs%20on-NVIDIA%20%7C%20CPU-6f42c1) ![models](https://img.shields.io/badge/models-Hugging%20Face-ffcc4d) ![output](https://img.shields.io/badge/output-WAV%20%7C%20MP3%20%7C%20CSV%20%7C%20JSON-178c8c) [![made with](https://img.shields.io/badge/made%20with-EsaSim-0b7285)](https://esacode.com/)

</div>

## Overview

A text-to-speech model reads your text, works out how each word is pronounced, and produces a waveform of a voice saying it. Unlike the sound-effect models of *Text to Sound Generation*, these models are trained on speech: they **say the exact words you type**, such as *"Physical AI."*.

Each **voice** you choose gives its own take, so you can hear the same sentence from several speakers side by side. With Bark and MMS-TTS the **seed** changes the delivery too, so several takes per voice give you different readings to choose from.

The speech then goes through the **Voice filters**: a chain of studio effects (EQ, compression, distortion, bit crushing, chorus, phaser, echo, reverb, ring modulation, tremolo, tape hiss, vinyl crackle) arranged into ready-made presets. You can render every take through several presets at once and compare them A/B.

**Text → speech takes (one per voice and seed) → voice effects → one list of takes, each with its original and effect versions.**

The models download from Hugging Face into the worker's cache on first use and run on that machine. No hosted speech API is used. Takes already spoken with the same settings are kept in the worker's cache, so changing only the effects is almost instant.

## Flows

### 1 · Speak and filter

[**Open the blueprint →**](https://esacode.com/app/projects/33/flows/116)

| Block | What it does |
|---|---|
| **START HERE · Speech Studio** | Three steps: the text, the voices, the effects. A gear opens the model, where it runs and the first seed. **Speak** starts a run with these settings and shows its progress, with rings that move while it speaks. |
| **2 · Listen and download** | One row per take (voice and seed). Its versions, *Original* and each effect preset, are chips: switch while it plays and the position is kept. Waveform with seek, **MP3 / WAV** downloads of the version shown, ⓘ details with the effect chain, and **All** as one zip. |
| **1 · Text to speech** | Runs the chosen model on the GPU or the CPU and writes one WAV (with an MP3 copy) per voice and seed, plus a table and a manifest. |
| **Voice filters** | Applies the preset and your adjustments to every take, or every comparison preset to every take. |

## The models

| Model | Hugging Face repository | Voices | Best for | Licence |
|---|---|---|---|---|
| **Kokoro 82M** · default | [hexgrad/Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | American and British male and female voices, plus Italian, French, Spanish, Portuguese (BR) and Hindi | Natural, clear narration; fast even on a CPU | Apache-2.0 |
| **Bark small** | [suno/bark-small](https://huggingface.co/suno/bark-small) | 10 speakers each in English, Italian, French, German and Spanish | Expressive delivery that changes with every seed; `[laughs]`, `[sighs]`, `…` in the text | MIT |
| **Bark** | [suno/bark](https://huggingface.co/suno/bark) | as Bark small | Richer than Bark small, slower | MIT |
| **MMS-TTS** | [facebook/mms-tts-eng](https://huggingface.co/facebook/mms-tts-eng) and the other `mms-tts-<lang>` repositories | One voice per language, chosen by its ISO 639-3 code (`eng`, `ita`, `fra`, `deu`, `spa` …) | Light and fast; 1,100+ languages | CC-BY-NC-4.0 (non-commercial) |

**Which one?** For the cleanest result, Kokoro. For acting, emotion and a different reading on each take, Bark on a GPU. For a language Kokoro and Bark do not speak, MMS-TTS.

## The effects

In step 3, pick a **category** chip, then click a **preset** tile: each tile says what it sounds like. **+ compare** on a tile renders that preset too, so every take gets one version per preset.

| Category | Presets |
|---|---|
| **Clean & broadcast** | None · Studio voice · Podcast · Broadcast announcer · Warm narrator · Whisper-soft |
| **Devices** | Telephone · Mobile call · AM radio · Old radio (1940s) · Vinyl record · Walkie-talkie · Intercom · Drive-thru speaker · Megaphone · Stadium PA · Space helmet |
| **Spaces** | Small room · Bathroom · Concert hall · Cathedral · Cave · Canyon echo · Distant voice · Next room · Underwater |
| **Characters & sci-fi** | Deep voice · Giant · Demon · Robot · Cyborg · Alien · Ghost · Chipmunk · Helium · Sci-fi computer |
| **Creative & lo-fi** | Lo-fi · 8-bit arcade · Dreamy · Slow motion · Fast forward · Tremolo · Phaser sweep |

**Fine-tune** adds your own adjustments on top of the preset. Pitch and gain add to the preset's values; the others replace them.

| Sliders | Toggles |
|---|---|
| Pitch · Speed (same pitch) · Reverb · Echo delay · Echo feedback · Low cut · High cut · Distortion · Robot (ring modulation) · Tremolo · Tape hiss · Gain | Chorus · Phaser · Vinyl crackle · Compressor |

Double-click a slider to reset it; **Reset fine-tuning** resets them all. The effects run in this order: trim silence → speed → pitch → low/high cut → ring modulation → tremolo → distortion → bit crush → chorus → phaser → echo → reverb → compressor → gain → hiss and crackle → normalize → fades.

## Where it runs

- **NVIDIA GPU:** used when PyTorch sees a CUDA GPU (Bark in half precision). Recommended for Bark.
- **CPU:** fully supported. Kokoro and MMS-TTS are quick on a CPU. Bark works but is much slower.
- **Run on** (in the Studio's gear): **Auto** uses a GPU if the machine has one, otherwise the CPU. **NVIDIA GPU** sends the run only to machines with one and stops with an explanation if PyTorch cannot see it there. **CPU** never uses the GPU.
- **Voice filters** always run on the CPU (Spotify's open-source *pedalboard*), on the same machine as the speech.
- **Cache:** model weights go into the worker's Hugging Face cache, and finished takes into its `tts-takes` cache. Both are reused by later runs.

## What you need

1. An EsaSim worker available to this project under **Compute**. Any CPU works; an NVIDIA GPU helps for Bark.
2. Internet access the first time, for:
   - the Python packages (about a minute): PyTorch, Transformers 4.47, Kokoro and its phonemizer (espeak-ng, spaCy), pedalboard, SoundFile;
   - the English language model of spaCy, downloaded by Kokoro on its first English take;
   - the model weights from Hugging Face.

   Later runs reuse them.
3. No account or key: all the models are public. A Hugging Face token can be set on the **Text to speech** block if you hit download rate limits.

## How to run it

1. Under **Compute**, check that a machine is available for this project.
2. Open [**1 · Speak and filter**](https://esacode.com/app/projects/33/flows/116) and switch to **View**. Start in the **Speech Studio**.
3. **Step 1 · What should it say?** Type exactly the words to speak, or click one of the example chips, and press **Enter** or the arrow.
4. **Step 2 · Who should say it?** Pick a group (accent or language), then click one or more voice cards; each voice gives its own take. Set the takes per voice and the speaking speed.
5. **Step 3 · How should it sound?** Choose a category and a preset; add **+ compare** on other tiles to hear them too, and open **Fine-tune** if you like.
6. The **gear** (top left) changes the model, **Run on** and the first seed. Changing the model picks a default voice for it.
7. Press **Speak** (or **Ctrl+Enter**). The View starts a run with these settings for that run only; you don't need to edit the Blueprint. The run screen shows the phase, the progress and the device, while the rings around the logo move.
8. In **2 · Listen and download**, press play on a take and click its version chips (or keys **1–9** on the focused row) to compare the original and the effects at the same point. Click or drag the waveform to seek; download the MP3 or WAV of the version shown, or **All** as a zip. While a take plays, the Studio's rings move with the voice.
9. **Try other effects** goes back to step 3: the same speech comes from the cache, so only the effects are computed again. **New text** clears the text and starts from step 1.

Your text and choices stay in the Studio between runs. A new run can start once the previous one has finished. A normal Blueprint **Run** also works: it speaks with the settings stored on the blocks. Both views follow EsaSim's dark mode.

## Settings worth knowing

| Setting | Meaning |
|---|---|
| **Model** | Kokoro 82M, Bark small, Bark or MMS-TTS. |
| **Voices** | One or more voices; each gives a take. Kokoro voice names start with the language (`a` American, `b` British, `i` Italian, `f` French, `e` Spanish, `p` Portuguese, `h` Hindi) and the gender (`f` / `m`), e.g. `am_michael`. |
| **Takes per voice** | Extra takes from consecutive seeds. Bark and MMS-TTS read differently on each seed. Kokoro gives the same take for the same voice and speed. |
| **First seed** | Take 1 uses this seed, take 2 the next, and so on; **0** picks a random start. |
| **Speaking speed** | Speed of the model's own reading (Kokoro and MMS-TTS). For Bark, use the effects' **Speed** slider. |
| **Run on** | Auto, NVIDIA GPU or CPU, as above. |
| **Reuse takes** (block setting) | On by default: a take already made with the same model, voice, text, speed and seed comes from the cache. |
| **Trim, normalize, fades** (Voice filters block) | Silence trimmed at both ends, peak at −1 dBFS, 10 ms fade-in and 50 ms fade-out by default. |

**Tips for better speech:** write the text the way it should be said. Spell out abbreviations if needed ("A.I." or "AI"), use punctuation for pauses, and keep each sentence reasonably short. With Bark, `…` adds hesitation and `[laughs]` or `[sighs]` add non-verbal sounds.

## What you get

Each run produces:

- **Original takes**: `speech_01_am-michael_seed1.wav` and so on, 16-bit PCM, with an MP3 copy of each. Kokoro and Bark takes are at 24 kHz, MMS-TTS at 16 kHz.
- **Filtered takes**: the same names with the preset added, e.g. `speech_01_am-michael_seed1_fx-studio-voice.wav`, again with MP3 copies. With comparisons, one file per take and preset.
- **`takes.csv`**: one row per take with voice, seed, speed, duration, sample rate, generation time, device and whether it came from the cache.
- **`filters.csv`**: one row per filtered file with its preset and the full effect chain.
- **`speech.json`**: the model, repository, text, voices, seeds, device, load time, library versions and licence notes, to make the same takes again.

## Models, licensing and responsible use

- **Kokoro 82M**, [huggingface.co/hexgrad/Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M): Apache-2.0.
- **Bark** and **Bark small**, [huggingface.co/suno/bark](https://huggingface.co/suno/bark), [huggingface.co/suno/bark-small](https://huggingface.co/suno/bark-small): MIT.
- **MMS-TTS**, [huggingface.co/facebook/mms-tts](https://huggingface.co/facebook/mms-tts): CC-BY-NC-4.0, **non-commercial use only**.
- Effects: **pedalboard** by Spotify, GPL-3.0. Kokoro's pronunciation uses **misaki**, **espeak-ng** and **spaCy**.
- The code of the blocks is EsaSim's.

Review each model card before commercial use. These voices are synthetic: do not use them to impersonate a real person or to deceive listeners.

## Notes

- **Tested:** Kokoro 82M on a CPU (Server1 PC), with two voices (Michael, Emma), Studio voice compared with Robot: the whole run took about a minute including the model load, then about a second per 2-second take; the filters took 2 seconds. **Not yet tested here:** Bark and MMS-TTS, and generation on a GPU.
- The takes list shows the takes of the run on screen; a new run replaces them. Download the ones you want to keep, or find older runs under **Results**.
- **Server2 PC:** EsaSim lists its Tesla V100, but the worker's PyTorch cannot see it ("No CUDA GPUs are available"), so *Auto* falls back to the CPU there and *NVIDIA GPU* stops with that message. Check the NVIDIA driver on that machine.
- Kokoro's Japanese and Chinese voices need extra language packs and are not offered.
- MMS-TTS reads Latin-script languages directly; some languages in other scripts need romanisation first.
- The first run on a machine takes longer: it installs the packages and downloads the models.

---

<sub>Built with EsaSim · Open-model speech synthesis · Local compute · Voice effects</sub>

<!-- esasim: files of the project -->

---

An [EsaSim](https://esacode.com/) project of the workspace Gianluca De Novi's workspace (ai).

### Blueprints in this repository

- [1 · Speak and filter](blueprints/1-speak-and-filter.json) · 4 blocks · version 10

### Workspace blocks it uses

- [Speech Studio](blocks/ws-text-to-speech-studio) · version 7
- [Speech takes · listen, compare, download](blocks/ws-speech-takes-listen-compare-download) · version 2
- [Text to speech](blocks/ws-text-to-speech) · version 2
- [Voice filters](blocks/ws-voice-filters) · version 4

### Assets

The files the project's views draw with (3D models, textures, sounds), in [assets/](assets/):

- [covers/cfe1a32f-9f8b-40eb-ae4b-d554d7bbbbd6.png](assets/covers/cfe1a32f-9f8b-40eb-ae4b-d554d7bbbbd6.png) · 95 KB
- [textures/esacode-logo.png](assets/textures/esacode-logo.png) · 25 KB

Keys pasted in blocks (secret settings) are not saved here, nor are the team and the results of runs.
