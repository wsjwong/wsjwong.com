---
title: "Xing4.1-Flash vs Mistral 5 Nano Heretic on One RTX 5090"
description: "I gave Xing4.1-Flash and Mistral 5 Nano Heretic 32,768 output tokens each on one RTX 5090. Nano passed 10 of 12 coding problems and Xing passed 9."
pubDatetime: 2026-12-30T23:49:29Z
modDatetime: 2026-12-31T02:39:31Z
tags: ["ai", "gpu", "benchmarks", "local-ai"]
sectionLabels: ["32K rerun", "Original 68", "Why all 10,752?", "Making it fit", "Test setup"]
draft: false
---

Would Xing catch up if I gave it as much room to answer as Nano? On 31 December 2026 I ran the same 12 coding problems again with **32,768 output tokens each**. Nano passed **10** and Xing passed **9**.

The gap narrowed from four problems to one. Xing gained one pass. **Nano lost two**, even though I hadn’t changed its settings.

## What changed at 32K?

The first time, [Xing](https://huggingface.co/wsjwong/Xing4.1-Flash-IQ3_XXS-GGUF) had 16,384 tokens for the question and reply together. It ran out of room on four problems before it wrote any code. Nano already had 32,768 tokens for the reply alone.

Table: Same 12 coding problems, 31 December 2026

| Result | Nano | Xing |
| --- | ---: | ---: |
| Passed | 10/12 | 9/12 |
| Passes on Xing’s four earlier misses | 3/4 | 1/4 |
| Hit the output limit | 0/12 | 3/12 |
| Median, all 12 (s) | 13.93 | 237.80 |
| Median, eight both passed (s) | 4.06 | 173.66 |

Xing kept its eight passes and solved one more problem, `abc399_d`. It used **15,497 tokens**, 107 fewer than it had available the first time. That problem had just two test cases. I can’t put the extra pass down to a bigger limit.

On the other three, Xing hit the 24,576-token limit I set for reasoning, then ran out of room writing the answer. Nano finished all 12 replies. Its code failed on `abc390_c` and `arc191_a`.

**I’d stick with Nano.** It was quicker on all eight problems both solved. The median wait was about **4 seconds instead of nearly 3 minutes**. That includes the four minutes Xing spent on two interrupted attempts at one problem. Even leaving those out, Xing’s median on the eight was 162 seconds.

[All 12 results and timings (CSV)](https://github.com/wsjwong/research/blob/main/xing41-flash-rtx-5090/coding-32k.csv)

## The original 68 tasks on 30 December

I only reran the coding problems. Here’s the original comparison, with the shorter limit for Xing. Nano was quicker on all 53 tasks both got right. The median on those 53 was **0.92 seconds for Nano and 20.72 seconds for Xing**.

Table: Tasks passed on the same RTX 5090

| Task | Nano | Xing |
| --- | ---: | ---: |
| Tool calls | 21/24 | 20/24 |
| Logic | 8/8 | 8/8 |
| Coding | 12/12 | 8/12 |
| Cantonese maths | 19/24 | 18/24 |
| **Total** | **60/68** | **54/68** |

Nano passed all four problems where Xing ran out of space. It used between 16,748 and 25,276 output tokens on them, including reasoning.

Leave out coding and the gap shrinks to **48 to 46** over 56 tasks. The tool questions asked for the right functions and arguments in one reply. Neither model actually ran the tools. The maths questions were in Cantonese, but the grader only checked the numbers.

Table: Median seconds per task, including failures

| Task | Nano (s) | Xing (s) |
| --- | ---: | ---: |
| Tool calls | 0.96 | 26.80 |
| Logic | 0.75 | 13.68 |
| Coding | 23.74 | 415.58 |
| Cantonese maths | 1.17 | 9.82 |
| **All 68** | **1.14** | **23.02** |

I counted the time to process the question, think and write the answer. On problem 3791, both models counted 512 input tokens. Nano took **10 seconds** for 4,374 output tokens. Xing took **3 minutes 24 seconds** for 4,787. Both programs passed all 42 tests.

## Why keep all 10,752 experts in memory?

Xing has 285 billion parameters but uses about 17 billion for each token. In 42 of its 45 layers it picks eight small networks called experts from a set of 256. Each layer has its own set.

Could I just keep the busiest eight from each layer on the card?

I fed the original model 143,360 tokens of text, code, maths and tool examples. I counted **48 million selections** and ranked the experts separately in each layer.

Table: Share of expert selections covered by a fixed list

| Top experts per layer | Share of picks (%) <!-- bars --> |
| ---: | ---: |
| 8 | 10.9 |
| 32 | 27.0 |
| 64 | 42.9 |
| 128 | 68.0 |
| 256 | 100.0 |

Even choosing the busiest eight **after** seeing all the text, I’d cover only about one in ten selections. Xing used all 10,752 experts.

The software can change which experts it keeps on the card as it goes. Across the 24 Cantonese maths questions, Xing looked for an expert on the card **4.77 million times** during generation. **2.04 million** of those lookups missed.

That sounds like a lot of trips to the SSD. But the other experts were in system RAM. Between the first and last token of each attempt, Linux recorded **12 KiB of storage reads** for the program on the first question and **none on the next 23**. I counted only the first attempt at each question. That excludes loading, processing the prompts and the four continuations.

## How did I get it to fit?

My copy of Xing takes up **113 GB**. My RTX 5090 has **32 GB** of memory. With another 96 GB of RAM in the PC, I could just about fit it.

I used about three bits per weight for the experts. That brought each one down to just under 10 MB. Together they still took up **103.6 GB** of the 113 GB.

I changed [Abyss](https://github.com/zephel01/Abyss/tree/ac4da5e3d79bad90bc9df087b87815d3a6a50572), the software I used to run the model. It expected each layer to choose which parts of a long prompt to look back at. In Xing, one layer can make that list and the next few can reuse it. I made Abyss pass the list along.

Then I ran out of room. Abyss was keeping 90 matrices on the card in both compressed and expanded form. Each expanded copy took 32 MiB. I gave it **one 32 MiB space** to expand them into, one at a time. I also cut the number of input tokens it processed at once from 512 to 256.

All 45 layers ran. After each of the 24 initial maths requests I had about 1.4 GiB free on the card. Linux showed about 1.7 GiB of the program in swap. I wouldn’t count on having room to run much else.

I also compared my copy with the original BF16 model on two passages. At 128 places in each I checked which token they’d put next. They agreed on **95 in English** and **94 in Chinese**. I changed both the precision and the software. I can’t tell from those two passages how many of the 68 tasks the original would have passed.

## Test setup

- 30–31 December 2026 · Ryzen 7 9800X3D, 96 GB DDR5, RTX 5090 (32 GB, 400 W)
- [Xing4.1-Flash](https://huggingface.co/XingChen-AGI/Xing4.1-Flash/tree/a10e20b6a9dac89188a5c71feb858e659e0b8654), IQ3_XXS experts, patched Abyss `ac4da5e`. [Calibration text](https://huggingface.co/datasets/eaddario/imatrix-calibration/tree/e87ed55dcba9d9c3a3e41539f3e728e981b1daa4) in 70 blocks of 2,048 tokens.
- [Mistral 5 Nano Heretic MXFP4](https://huggingface.co/L3Digital/NemoChonk-Nano-95B-A7B-Heretic-Basalt), stock [Basalt v0.12.0](https://github.com/jesdga95/basalt/releases/tag/v0.12.0), Max reasoning. I ran one request at a time at temperature zero, with thinking on for Xing.
- **31 December:** all 12 LiveCodeBench problems again, Nano first. The 32,768 tokens included reasoning but not the question. Both setups left about a quarter for the answer if reasoning ran long. Xing’s context was 33,792 tokens and Nano’s was 262,144. They count tokens differently. I used the same offline Python grader both days.
- **30 December:** 68 tasks drawn from BFCL, BIG-Bench Hard, LiveCodeBench and Yue-GSM8K. Xing had a 16K context for the first three groups. For maths I started at 4K and continued four unfinished replies at 8K. I counted both parts and time spent on three interrupted requests. Both days I excluded model loading, queueing, waiting for free RAM and grading.

[Explore the data behind this article ↗](https://github.com/wsjwong/research/tree/main/xing41-flash-rtx-5090#readme)
