---
title: "Can Mistral 5 Nano on an RTX 5090 Cut My GPT-6.3 Astra Usage?"
description: "I tested a local model on seven kinds of reading my AI agent could hand over. It cut GPT usage by up to 72% on a job, but those jobs are a small share of what I use."
pubDatetime: 2026-12-23T10:45:24Z
tags: ["ai", "gpu", "benchmarks", "local-ai"]
sectionLabels: ["Seven jobs", "Share of my usage", "Without a model", "Writing code", "What I kept", "Test setup"]
draft: false
---

My AI agent does most of its work on GPT-6.3 Astra, and I’d like it to use less. I also have an RTX 5090 at home that can run Mistral 5 Nano for free, apart from electricity.

So could Nano do the boring reading first and pass GPT only the parts that matter?

Technically, yes. On logs of about 150 to 200 lines, it cut GPT usage by **72.4%** with every answer still correct. For me, the answer is still no: the jobs I could measure are only a few percent of my usage, so I left my agent as it was.

## Seven jobs, with and without Nano

In each job, GPT answered questions with one correct answer, once on its own and once with Nano reading first. Every final answer was correct, both ways.

Table: GPT usage saved when Nano reads first

| Job | GPT usage saved (%) | Extra time per task (s) | Takeaway |
|---|---:|---:|---|
| Logs and test output | 72.4 | 2.2 | The clear winner |
| Batches of 20 alerts | 35.8 | 10.3 | Slower on every batch |
| Investigating a codebase | 32.4 | 26.3 | Fine if nobody is waiting |
| Reading web pages | 19.8 | 1.2 | Better on long pages than short ones |
| Picking a search result | 19.5 | 1.2 | The right page was always in the list |
| Questions about big CSV files | 14.8 | 1.0 | Too close to call |
| Reading code files already picked out | 14.6 | 47.3 | Not worth the wait |

These are small tests. Logs are clearly first, but I wouldn’t read much into the order of the rest.

## A big saving on a small job

Then I checked how much of my real GPT usage these jobs make up, over three days in December.

Table: Estimated share of the GPT usage on my Mac

| Job | Share (%) |
|---|---:|
| Investigating a codebase | 2.37 |
| Logs, builds and test output | 1.09 |
| Reading web pages | 0.77 |
| Picking a search result | 0.17 |

Multiply each share by its saving and the total is roughly **2%** of my usage. It’s only a rough guide, and I didn’t measure a share for alerts or CSV files.

That’s the number I should have worked out first. A 72% saving sounds great until you ask, 72% of what?

## Some of it didn’t need a model

For five of the jobs I also tried a simple rule in place of Nano. On two of them, the rule did nearly as well:

- Search results: dropping the snippets saved 18.4%, against 19.5% with Nano
- Code files: pasting them straight into the prompt saved 12.6%, against 14.6% with Nano, and it was quicker

Nano was clearly better on logs, web pages and codebase questions.

## Could Nano write the code instead?

I also gave three models the same nine small fixes from my agent’s own history. A fix was accepted if it passed the hidden tests, came with two good test examples and got through a review by GPT, which wasn’t told who wrote it.

Table: Nine small code fixes

| Model | Hidden checks passed (of 147) | Fixes accepted (of 9) |
|---|---:|---:|
| GPT-6.3 Astra | 147 | 7 |
| Claude Opus 5.5 | 147 | 4 |
| Mistral 5 Nano | 93 | 2 |

Five of Nano’s nine fixes passed every hidden check, but only two were accepted. With GPT as the reviewer, GPT’s own style may have had an advantage.

## What I kept

Nothing changed in my agent. GPT still does the work directly.

The GPU was the other problem. It’s one card, and I use it for other things. When I reran the CSV test while the card was busy, half of the 12 Nano attempts timed out.

If I come back to this, I’d start with logs, only when the card is free, and with GPT still able to open the original.

## Test setup

I ran the tests on 20 December 2026 and measured my usage from 17 to 19 December.

- Local model: Mistral 5 Nano Preview, MXFP4, low reasoning effort, on Basalt 0.10.0
- GPU: one NVIDIA GeForce RTX 5090. [Speed tests for the same setup are here](/posts/2026/mistral-5-nano-preview-rtx-5090-basalt/)
- Main model: GPT-6.3 Astra, high reasoning effort
- Tasks: 54 each for web pages and search results, 12 for each of the other jobs. The logs, CSV files and alerts were made up for the test. The web pages and the code were real
- Checking the original: GPT could still open it, except for alerts and search results
- Time: the median difference per task, with the model already loaded. Nano had a limit of 150 seconds, and three of the 12 code file tasks hit it
- Runs: the tables use the first run of each set. I also reran the CSV set, 24 of the web page questions and a combined version of the codebase questions
- Scoring: AI agents wrote the questions and locked the answers before the runs. Separate agents wrote the scoring or rechecked the results
- GPT usage: worked out from token counts, not what my plan charged. A cached token counts as 1/20 of a fresh input token, and an output token as five
- My usage shares: the last three rows don’t count later cached reads, so the real total could be above 2%. Some of this work couldn’t go to Nano at all, so it could also be below

All the correct answers here also mean the questions weren’t hard enough to show whether Nano makes GPT worse on harder ones.
