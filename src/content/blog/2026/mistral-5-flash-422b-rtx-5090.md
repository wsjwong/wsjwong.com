---
title: "Can I Run Mistral 5 Flash 422B on One RTX 5090?"
description: "I got Mistral 5 Flash Preview running on one RTX 5090 with 96 GB of RAM. With a 128K input, I waited 4 minutes 11 seconds for the first word."
pubDatetime: 2026-12-21T00:46:30Z
tags: ["ai", "gpu", "benchmarks", "local-ai"]
sectionLabels: ["Finding a code", "Why 8K failed", "SSD reads", "Test setup"]
draft: false
---

The [Mistral 5 Flash Preview](https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview) files take up **258 GB**. My RTX 5090 has 32 GB of memory and my PC has another 96 GB of RAM.

I got it running by changing how [tqLLM](https://github.com/turbo-tan/tqllm) uses the memory on my card. No new hardware or extra compression.

I wanted **30 tokens a second**. On a short prompt, I got **3.07**.

Table: How long before the first word?

| Input tokens | Wait (s) <!-- bars --> | Tokens/s |
| ---: | ---: | ---: |
| 46 | 6.35 | 3.07 |
| 8,246 | 27.96 | 2.99 |
| 32,822 | 57.30 | 2.79 |
| 65,590 | 104.98 | 2.79 |
| 131,126 | 251.38 | 2.72 |

I asked it to write about the history of timekeeping at sea. To make the prompt longer, I put up to 65,536 random numbers in front of the same request.

At 128K, generation speed fell by **11%**. But I waited **nearly 40 times as long** for it to start: 4 minutes 11 seconds instead of 6 seconds.

Each row shows the median of three runs with the model already loaded. Every reply was 256 tokens long.

## Could it find something I put at the start?

I extended [tqLLM’s memo test](https://github.com/turbo-tan/tqllm/blob/490cb35f6df5d48db4e3d6a44b0fcb1c61d46d24/tools/coherence_gate.py) to 131,145 input tokens. There’s a four-digit code at the start and a question asking for it at the end.

The reply included the code **3 out of 3 times**. I repeated the same question with the same filler text each time.

## Why did it fail at 8K but work at 128K?

The [unmodified version of tqLLM](https://github.com/turbo-tan/tqllm/tree/490cb35f6df5d48db4e3d6a44b0fcb1c61d46d24) ran out of GPU memory before I could ask a question. Even cutting the context limit to 8K didn’t help.

Flash has 36 layers that use small networks called experts. Each layer picks ten experts per token. The software reserved space for **all 36 layers at once**.

But the layers run one after another. Why couldn’t the next layer just reuse the space?

Table: GPU memory for the expert cache alone

| Cache | Budget (MiB) | Result |
| --- | ---: | --- |
| Separate | ≥4,016 | Failed at 8K |
| Shared | 112 | Ran at 128K |

I changed tqLLM to share that space and process the input in smaller batches. It still used all ten experts per layer.

## How much did it read from the SSD?

For the short prompt, the server read a median of **67.5 GiB** from the SSD between the first and last tokens. That’s 2.1 times the memory on my 5090, just to write another 255 tokens.

How much closer could I get to 30 tokens a second if the whole model fitted in RAM? I can’t tell from this test.

## Test setup

- 20–21 December 2026 · Ryzen 7 9800X3D, 96 GB DDR5, RTX 5090 (400 W), 2 TB WD_BLACK SN7100
- Patched tqLLM `490cb35`, 64 GiB host cache, 133,120-token limit, one request at a time
- Original MXFP4 expert weights. The engine still used approximate arithmetic.

[Explore the data behind this article ↗](https://github.com/wsjwong/research/tree/main/mistral-5-flash-422b-rtx-5090#readme)
