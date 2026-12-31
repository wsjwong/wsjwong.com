---
title: "Xing4.1-Flash vs Mistral 5 Nano Heretic on One RTX 5090"
description: "Xing4.1-Flash solved 12/12 coding problems (100%) and Mistral 5 Nano Heretic solved 11/12 (91.7%) on my LiveCodeBench sample."
pubDatetime: 2026-12-30T23:49:29Z
modDatetime: 2026-12-31T17:07:38Z
tags: ["ai", "gpu", "benchmarks", "local-ai"]
sectionLabels: ["Other tasks", "Why all 10,752?", "Making it fit", "Test setup"]
draft: false
---

Xing solved **one more coding problem** than Nano.

Table: Final coding answers · 31 December 2026

| Model | Solved | Accuracy |
| --- | ---: | ---: |
| **Xing4.1-Flash** | **12/12** | **100%** |
| Mistral 5 Nano Heretic | 11/12 | 91.7% |

I used six AtCoder and six LeetCode problems from [LiveCodeBench test6](https://huggingface.co/datasets/livecodebench/code_generation_lite/tree/0fe84c3912ea0c4d4a78037083943e8f0c4dd505). [How I scored the answers](https://github.com/wsjwong/research/blob/main/xing41-flash-rtx-5090/METHOD.md)

## What about the other tasks?

- **Tool calls:** Nano 21/24 (87.5%), Xing 20/24 (83.3%).
- **Logic:** Both scored 8/8 (100%).
- **Cantonese maths:** The grader gave Nano 19/24 (79.2%) and Xing 18/24 (75%).

[One maths question](https://github.com/jiangjyjy/Yue-Benchmark/blob/5ceef0af6207a449800a9d0b1d88522feb922f99/data/latest_data/Yue-GSM8K/Yue-GSM8K.json#L1978-L1981) asked for inches. Xing answered 252 inches. That’s 21 feet, but the grader only accepted 21. Without that question, **both scored 18/23 (78.3%)**.

## Why keep all 10,752 experts in memory?

Xing has 285 billion parameters but uses about 17 billion for each token. In 42 of its 45 layers it picks eight small networks called experts from a set of 256. Each layer has its own set.

Could I just keep the busiest eight from each layer on the card?

I counted **48 million selections** across text, code, maths and tool examples. I ranked the experts separately in each layer.

Table: Share of expert selections covered by a fixed list

| Top experts per layer | Share of picks (%) <!-- bars --> |
| ---: | ---: |
| 8 | 10.9 |
| 32 | 27.0 |
| 64 | 42.9 |
| 128 | 68.0 |
| 256 | 100.0 |

Even choosing the busiest eight **after** seeing all the text, I’d cover only about one in ten selections. Xing used all 10,752 experts.

Abyss, the software I used to run Xing, can change which experts it keeps on the card. For the short maths questions, the rest fit in system RAM. For longer coding problems, it also had to read from the SSD.

## How did I get it to fit?

My copy of Xing takes up **113 GB**. My RTX 5090 has **32 GB** of memory. With another 96 GB of RAM in the PC, I could just about fit it.

I used about three bits per weight for the experts. That brought each one down to just under 10 MB. Together they still took up **103.6 GB** of the 113 GB.

I changed [Abyss](https://github.com/zephel01/Abyss/tree/ac4da5e3d79bad90bc9df087b87815d3a6a50572). It expected each layer to choose which parts of a long prompt to look back at. In Xing, one layer can make that list and the next few can reuse it. I made Abyss pass the list along.

Then I ran out of room. Abyss was keeping 90 matrices on the card in both compressed and expanded form. Each expanded copy took 32 MiB. I gave it **one 32 MiB space** to expand them into, one at a time. I also halved the amount of text it processed at once.

All 45 layers ran. After each of the 24 initial maths requests I had about 1.4 GiB free on the card. Linux showed about 1.7 GiB of the program in swap. I wouldn’t count on having room to run much else.

The conversion is lossy. I [compared it with the original BF16 model](https://huggingface.co/wsjwong/Xing4.1-Flash-IQ3_XXS-GGUF/blob/main/NOTES.md) on two passages, one in English and one in Chinese.

## Test setup

- 30–31 December 2026 · Ryzen 7 9800X3D, 96 GB DDR5, RTX 5090 (32 GB, 400 W)
- [Xing4.1-Flash IQ3_XXS](https://huggingface.co/wsjwong/Xing4.1-Flash-IQ3_XXS-GGUF) on patched Abyss `ac4da5e`, thinking on
- [Mistral 5 Nano Heretic MXFP4](https://huggingface.co/L3Digital/NemoChonk-Nano-95B-A7B-Heretic-Basalt) on stock [Basalt v0.12.0](https://github.com/jesdga95/basalt/releases/tag/v0.12.0), Max reasoning

[Explore the data behind this article ↗](https://github.com/wsjwong/research/tree/main/xing41-flash-rtx-5090#readme)
