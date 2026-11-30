# Speech takes · listen, compare, download

One row per spoken take with its versions (original and each effect preset) as chips: A/B switch keeping the position, waveform seek, MP3/WAV downloads, details

Wire the Text to speech block's speech, mp3, table and metadata outputs into Speech, Speech MP3, Takes table and Manifest, and the Voice filters block's filtered, mp3 and table outputs into Filtered, Filtered MP3 and Filters table. Each take (voice and seed) is one row; its versions are chips: click one (or press 1-9 on the focused row) to switch while it plays, at the same position. Click or drag the waveform to seek. The info button shows the voice, seed, model and each version's effect chain. While a take plays, its levels are sent to the Speech Studio for its rings.

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-speech-takes-listen-compare-download` · version 2 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `speech` Speech | Files (wav) | Several connections. |
| `speech_mp3` Speech MP3 | Files (mp3) | Several connections. Optional. |
| `takes` Takes table | Table (csv) | Several connections. Optional. |
| `filtered` Filtered | Files (wav) | Several connections. Optional. |
| `filtered_mp3` Filtered MP3 | Files (mp3) | Several connections. Optional. |
| `filters` Filters table | Table (csv) | Several connections. Optional. |
| `manifest` Manifest | Files (json) | Several connections. Optional. |

## Settings

| Key | Type | Default | Description |
|---|---|---|---|
| `volume` Volume | number | `80` |  |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.
