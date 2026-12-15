# Ternary Bonsai 2.5-27B on 8 GiB VRAM: reproducibility notes

*Bench observations from December 14, 2026. Companion to “Running a 27B AI on an 8 GB GPU: When More Thinking Gets in the Way.” Not a production qualification.*

## 1. Tested environment

- Linux desktop, Ryzen 5 9600X, approximately 32 GB system RAM, RTX 3060 Ti (8,192 MiB reported by NVIDIA-SMI), active desktop display.
- NVIDIA driver 595.112.07; PrismML llama.cpp build `b12368-cefef7c9d` (0.7.0-dev, Linux x64, CUDA 12.8).
- Model `Ternary-Bonsai-2.5-27B-PTQ1_0.gguf`, 5,982,713,856 bytes, PTQ1_0 (1.75 bits/weight, group 128). Recorded SHA-256: `929560ec9d37cf3cadd4b00cc87b51c570082a628dd830b4692dc0b2ed18dbbe`.
- The downloaded binary initially failed to find `libcudart.so.12`. Making compatible CUDA 12.8 runtime libraries available resolved startup. In the tested setup those libraries came from an existing Ollama installation; possible library precedence conflicts were not investigated. A dedicated runtime is preferable for permanent deployment.

### Launch options

The following is a portable representation of the tested server configuration; set the executable, model and API key file variables to your own local paths. The CUDA libraries must already be available. This is not an independently retested installation script. Check the installed build's help, ensure GPU headroom, and do not expose this experimental server to the LAN or internet.

```bash
"$LLAMA_SERVER" -m "$MODEL_FILE" \
  -ngl 99 -fa on -c 32768 -b 256 -ub 128 \
  --cache-type-k q8_0 --cache-type-v q8_0 \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  -n 8192 --reasoning-budget 2048 \
  --host 127.0.0.1 --port 9931 --parallel 1 \
  --no-agent --cors-origins localhost \
  --api-key-file "$API_KEY_FILE"
```

Use a locally generated random key in a file readable only by your account. Never commit the key or expose it in output. CORS behavior was not independently tested. Authentication was tested, not a full security audit.

## 2. Memory scaling and short-prompt observations

Exact prompt: `Explain photosynthesis in three sentences.`

| Configuration | KV allocation (MiB) | Generation (tokens/s) | Total GPU use (MiB) | GPU layer offload |
|---|---:|---:|---:|---|
| 4K FP16 | ~256 (estimate) | 49.40 | 6,726 | Not verified |
| 16K FP16 | 1,024 | 48.45 | 7,495 | 65/65 |
| 16K Q8_0 | 544 | 49.04 | Not recorded exactly | 65/65 |
| 32K Q8_0 | 1,088 | 48.82 | 7,504 | 65/65 |

Q8_0 reduced the measured 16K KV allocation by 480 MiB (46.875%). At 32K, the runtime reported 5,440.33 MiB CUDA model buffer, 265.23 MiB CPU-mapped model data, 149.62 MiB recurrent state and 46.27 MiB CUDA compute buffer. Offloading every counted layer does not imply every byte is on the GPU. Total GPU usage includes other processes and is a snapshot, not a measured peak. The 32K snapshot left 688 MiB of NVIDIA-SMI-reported headroom. Concurrent GPU workloads were not qualified. These single runs used different sampled output lengths and do not establish equal cache quality or a throughput advantage.

## 3. Reasoning-budget coding test

Run the same model using the CLI with the corresponding model, GPU, cache, batching and sampling options above. Use the same single-line prompt in each condition. In the tested interactive CLI, pasting separate lines created separate turns. Use fresh sessions for future matched trials. Change `-n` and `--reasoning-budget` as shown below; unrestricted means the reasoning cap was not applied.

```text
Write a Python function called merge_intervals(intervals) that merges overlapping or touching closed intervals. Requirements: accept unsorted intervals including negative numbers; do not modify the original input; raise ValueError if an interval's start exceeds its end; handle empty input; use O(n log n) time complexity or better; include unit tests covering edge cases; explain the algorithm and its complexity.
```

| Reasoning allowance | Generation cap | Generated tokens | Engine time (s) | Outcome |
|---|---:|---:|---:|---|
| Unrestricted | 2048 | 2048 | 43.564 | No final answer |
| Unrestricted | 8192 | 8192 | 184.346 | No final answer |
| 2048 | 8192 | 3343 | 70.926 | Complete |
| 512 | 8192 | 1678 | 35.302 | Complete, with additional edge-case defect |

The 2048-reasoning-budget answer passed its 13 included unit tests and 1,016 independent cases (14 fixed valid, two invalid, 1,000 seeded randomized cases using a connected-components oracle; input preservation checked). The 512-budget answer failed on `merge_intervals(iter([]))`: it checked truthiness before normalizing its iterable and then accessed the first normalized element. This tests an additional input form that the answer claimed to support; it is not proof that a 512-token budget causes failures generally.

Evaluate final delivered code, not code sketches inside reasoning. Confirm normal termination, test correctness against an independent oracle, and report failures and incomplete answers. No fixed sampling seeds were used in the original runs. The 2048-generation-cap run used cleared history rather than a new process; cache state differed. Repeat with matched seeds and multiple tasks before drawing general conclusions. The observed 3343 generated tokens are not a demonstrated minimum.

## 4. Authenticated API compatibility

Tested with `POST /v1/chat/completions` on a loopback server. Standard request bodies used an array of messages, a per-request `max_tokens` and the stream flag. The following fixtures are sufficient to describe the observed checks; no genuine external tools executed.

| Test | Expected / observed result |
|---|---|
| `GET /v1/models` | 401 unauthenticated; 200 authenticated |
| Basic chat | Correctly formed answer; separate `reasoning_content` and `content` |
| Fictional tool request | `lookup_test_value` with `{"record_id":"demo-001"}`, `finish_reason: tool_calls` |
| Matched tool success | Replayed call with matching ID; tool result `{"record_id":"demo-001","value":"COBALT-729"}`; correct report, no extra call |
| Matched tool error | Replayed call with `{"error":"RECORD_NOT_FOUND","record_id":"demo-001"}` and instructed not to retry; accurate report, no repeat call |
| JSON Schema | Actual `response_format` with `strict: true`, required integer `result`, string `status` enum `COBALT`, no additional properties; prompt to calculate 7 × 6 returned `{"result":42,"status":"COBALT"}` |
| Text SSE | Prompt to calculate 17 × 13 and explain briefly; 71 reasoning and 61 answer chunks, correct 221, normal stop and `[DONE]` |
| Streamed tool arguments | Fresh request for demo-038; nine tool-call deltas assembled to `{"record_id":"demo-038"}`; correct function, call ID, `tool_calls` and `[DONE]` at requested 1024 output cap |
| Conversation replay | Initial fictional budget $500, Friday deadline; revise budget to $350; correct project name Atlas, $350 and Friday at requested 1024 output cap |

Tool definition used a single required string field `record_id` and description “Retrieve a fictional test record.” The JSON Schema case is preliminary evidence of compatibility, not proof of universal constrained decoding. The direct API tests do not establish an agent client's behavior or reliable tool execution. The filtered streamed-tool capture did not retain usage or timing.

### Cancellation and recovery

Request a long streamed answer: “Write a numbered list of 200 distinct fictional planet names, each with a detailed description.” Set `max_tokens=4096` and disconnect the client after two seconds. In the measured run, curl timed out after 2,000 ms with 26,771 bytes received. The server logged cancellation and then released the same slot 20.957 ms later. This interval starts at the logged cancellation, not at the instant of client disconnect. A subsequent fresh prompt, “What is 19 multiplied by 7? Answer with the number only.”, returned `133` with HTTP 200 and normal stop; 1.446 s engine time. One successful recovery is not proof of repeated or concurrent reliability.

## 5. Long-context retrieval

Reproduce the two synthetic inputs using standard Python; submit the resulting string as a single user message with `max_tokens=4096` and `stream=false`.

```python
def retrieval_prompt(n, targets):
    records = [
        f"Record {i:04d}: routine inventory inspection completed without discrepancies."
        for i in range(n)
    ]
    for i, code in targets.items():
        records[i] = f"Record {i:04d}: verification code {code}."
    ids = list(targets)
    question = f"Report the verification codes for records {ids[0]:04d}, {ids[1]:04d} and {ids[2]:04d}."
    return "\n".join(records) + "\n\n" + question

prompt_15k = retrieval_prompt(1000, {10: "AMBER-482", 500: "COBALT-729", 990: "JADE-163"})
prompt_23k = retrieval_prompt(1550, {15: "ONYX-817", 775: "RUBY-364", 1535: "IVORY-592"})
```

| Input tokens | New prompt tokens | Prompt time (s) | Prompt t/s | Generation tokens | Generation t/s | Total engine time (s) | Exact matches |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 15,083 | 15,041 | 23.646 | 636.09 | 149 | 38.84 | 27.456 | 3/3 |
| 23,333 | 23,291 | 39.360 | 591.75 | 146 | 32.44 | 43.830 | 3/3 |

Both runs returned all three exact codes. The longer input coincided with slower generation. Repeated homogeneous distractors and two single trials make these weak evidence for real-world long-context reasoning. Configured context was 32,768; the full window was not tested. Timings are engine-reported prompt plus generation time, not end-to-end latency.

## 6. Open questions

- Repeat the coding experiments with fixed seeds, varied workloads and independently graded outcomes; compare time to correct completion rather than just tokens/s.
- Test realistic context with competing facts, multi-hop tasks and equal-length FP16 versus Q8 runs.
- Validate actual client behavior in an isolated agent harness, including provider switching, cancellation, history continuity, and sufficient output allowance. Infinitary integration did not run because a suitable isolated launcher could not be verified. No production or automatic fallback claim is made.
- Test competing GPU workloads separately and establish reproducible memory headroom before persistent deployment.

These are first-hand bench observations from one system, not claims of frontier equivalence or a universal model ranking.
