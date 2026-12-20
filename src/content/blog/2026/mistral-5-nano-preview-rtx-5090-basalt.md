---
title: "How Fast Is Mistral 5 Nano Preview on an RTX 5090? Basalt 0.10.0 Benchmarks"
description: "With Basalt 0.10.0 on one RTX 5090, Mistral 5 Nano Preview generated 271.85 tokens/s across two chat runs. Even on low, 57.4% of the tokens went to reasoning."
pubDatetime: 2026-12-20T01:40:26Z
tags: ["ai", "gpu", "benchmarks", "local-ai"]
sectionLabels: ["Generation speed", "Chat timing", "Test setup"]
draft: false
---

On a single RTX 5090, Mistral 5 Nano Preview generated **271.85 tokens/s in conversation** and 468.90 tokens/s on the JSON task with Basalt 0.10.0.

Even with reasoning effort set to low, **57.4% of the generated tokens went to reasoning** across my two chat tests.

## Generation speed

With the model already loaded, I ran these four requests in order. The rates include reasoning tokens. I used [Basalt’s decode time](https://github.com/jesdga95/basalt/blob/v0.10.0/docs/running.md#request-timing-fields), so the clock starts after the model reads the prompt.

Table: Generation speed by request

| Test | Tokens | Time (ms) | Tokens/s |
|---|---:|---:|---:|
| Chat 1 | 1,200 | 4,454.8 | 269.37 |
| JSON | 7,450 | 15,888.2 | 468.90 |
| Prose | 1,200 | 4,709.6 | 254.80 |
| Chat 2 | 1,200 | 4,373.6 | 274.37 |

For the two chat runs combined, that’s 2,400 tokens in 8.8284 seconds, or 271.85 tokens/s.

## How long did a chat reply take?

My client waited **4.59 seconds** for the first response and **4.51 seconds** for the second. Both hit the 1,200-token limit.

Nano used 689 tokens for reasoning in the first run and 688 in the second. That’s 1,377 of the 2,400 generated tokens, leaving just over 500 tokens per reply for the answer itself.

## Test setup

I ran the tests on 19 December 2026 using the official [Basalt 0.10.0 release](https://github.com/jesdga95/basalt/releases/tag/v0.10.0). I used Basalt’s converter to pack the [Mistral 5 Nano Preview weights](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) in MXFP4/MXFP8 format.

- GPU: NVIDIA GeForce RTX 5090 with 32 GB of VRAM and a 400 W power limit
- CPU: AMD Ryzen 7 9800X3D
- System memory: 96 GB DDR5
- One request at a time, 262,144-token context limit, FP8 KV cache, speculative window of 4
- Low reasoning effort, seed 1, top-p 0.95, top-k 20
- Chat and prose: temperature 0.6, up to 1,200 tokens
- JSON: temperature 0, up to 8,192 tokens

This was a speed check. I didn’t grade the answers or check whether the JSON was valid.
