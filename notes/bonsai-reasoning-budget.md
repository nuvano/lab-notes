# Running a 27B AI on an 8 GB GPU: When More Thinking Gets in the Way

Local AI · experimental field note · 14 Dec 2026

A 27B local AI on an 8 GiB GPU: reasoning-budget failures, verified code, context scaling and initial API compatibility tests.

What happens when the AI I rely on runs out of cloud usage? Instead of waiting for access to reset, could I continue working with a model running on my own computer?

That's what I wanted to investigate. My goal wasn't to replace frontier AI immediately. It was to see how much useful work I could get from hardware I already owned, and eventually explore whether local and cloud models could work together.

## Making it fit

My desktop has a Ryzen 5 9600X, 32 GB of RAM and an RTX 3060 Ti with 8 GiB of VRAM. I installed Ternary Bonsai 2.5-27B using PrismML's llama.cpp runtime. The model file is about 5.98 GB, with ternary weights stored at 1.75 bits per weight.

By changing the key-value cache from FP16 to Q8_0, I reduced its allocation at a 16,384-token context from 1,024 MiB to 544 MiB. That made a 32,768-token configuration practical. The runtime reported offloading all 65 counted layers to the GPU, although some model data remained CPU-mapped.

At 32K, a short generation test reached approximately 49 tokens per second. Total GPU memory usage was 7,504 of 8,192 MiB in one measured snapshot. It fit, but there wasn't much room left for other GPU workloads.

## The model that wouldn't stop thinking

I asked Bonsai to write a Python function that merges overlapping or touching intervals, including validation, unit tests and a complexity explanation.

The first clean attempt exhausted its 2,048-token generation allowance without delivering a final answer. I increased the allowance to 8,192 tokens. More than three minutes later, it was still reasoning and again ran out of tokens without delivering the requested solution.

Rather than increase the limit again, I kept the 8,192-token generation allowance and introduced a separate reasoning budget.

| Reasoning budget | Total generation allowance | Actual generated tokens | Inference time | Outcome |
| --- | --- | --- | --- | --- |
| Unrestricted | 2,048 | 2,048 | 43.6 s | No final answer |
| Unrestricted | 8,192 | 8,192 | 184.3 s | No final answer |
| 2,048 | 8,192 | 3,343 | 70.9 s | Complete solution |
| 512 | 8,192 | 1,678 | 35.3 s | Complete, but additional edge-case failure |

The 2,048-token reasoning-budget run delivered code, an explanation and 13 unit tests. The extracted code passed all 13 of its own tests and 1,016 independently designed checks in a separate Python environment.

The 512-token run was faster and passed ordinary list-based tests, but failed when given an empty iterator, despite claiming support for iterables. I kept the larger reasoning budget as a provisional setting.

These were single stochastic trials, not a controlled study. I can't conclude that the smaller budget caused the defect or that 2,048 is optimal. But the experiment changed what I wanted to optimize: **time to a correct, useful answer, rather than tokens per second or thinking time alone.**

## From chatbot to potential agent

I launched an authenticated local API server and tested function calls, simulated tool results and errors, JSON Schema output, streaming, cancellation and recovery, and conversation-history interpretation. The initial fixtures passed. A deliberately interrupted request released its inference slot about 21 milliseconds after the server logged cancellation, and a subsequent request completed successfully.

I also tested information retrieval from synthetic documents:

| Input tokens | Correct retrievals | Generation speed | Total inference time |
| --- | --- | --- | --- |
| 15,083 | 3/3 | 38.84 tokens/s | 27.46 s |
| 23,333 | 3/3 | 32.44 tokens/s | 43.83 s |

The model retrieved all six requested values. These were simple retrieval tests, not proof that it can reason reliably over an entire 32K conversation or codebase.

## What's next?

The next goal is to use Bonsai as a manually selected fallback in Infinitary, an agent orchestration application. A separate integration review found that the required isolated testing environment wasn't ready. The actual client integration remains untested, and automatic cloud-to-local fallback was not established.

Eventually, I want to compare three ways of developing software: frontier AI alone, local AI alone, and frontier AI planning and reviewing work that a local model implements and tests.

I don't expect a local model to win every comparison. I want to understand where it is good enough, when it isn't, and what happens when the two systems complement each other.

The useful question isn't just how intelligent a model is. It's how much reliable work I can accomplish with the resources available to me.

---

*Method note: First-hand experiments conducted with Ternary Bonsai 2.5-27B PTQ1_0 and PrismML llama.cpp build b12368-cefef7c9d. Timings are engine-reported inference times, not complete user-perceived latency. Tests were limited, sampling seeds were not fixed, and no production agent reliability or frontier-model equivalence was established.*

## Related note

[Read the technical companion: configuration, prompts and results](https://nuvano.github.io/lab-notes/notes/bonsai-reproducibility.html).

[Back to research notes](https://nuvano.github.io/lab-notes/#index)
