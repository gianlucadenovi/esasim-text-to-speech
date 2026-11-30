# Speech Studio

Three steps to a spoken take: what to say, the voices, the effects; a gear for the model and GPU/CPU; Speak starts a run and follows it with wavy rings

Wire the Live telemetry of the Text to speech block (node id tts) and of the Voice filters block (node id fx) into Live progress. Step 1: the text, with example lines. Step 2: voice cards grouped by accent or language (several voices give one take each), takes per voice and speaking speed. Step 3: effect categories and preset tiles; + compare renders more presets of the same takes; fine-tune sliders and toggles. The gear opens the model, Run on and the first seed. Try other effects reruns with the same speech (the takes come from the worker's cache). The EsaSim logo comes from the project's assets (textures/esacode-logo.png); the rings around it move while a run speaks and with the voice while a take plays in the takes view.

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-text-to-speech-studio` · version 5 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `status` Live progress | Live telemetry | Several connections. Optional. |

## Settings

| Key | Type | Default | Description |
|---|---|---|---|
| `tts_node` Text to speech node id | text | `"tts"` |  |
| `fx_node` Voice filters node id | text | `"fx"` |  |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.
