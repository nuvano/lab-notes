# Why accurate beat detection can still produce late lighting

Audio processing · synthetic simulation only · 30 Nov 2026

A synthetic experiment isolates scheduling delay after beat detection. Physical beat-to-light latency has not yet been measured.

Imagine a music visualization that correctly identifies a beat, yet the lights flash noticeably late. Improving the beat detector may seem like the obvious solution, but it is not always the right place to look.

An animation system has a timing chain: acquire audio, identify an onset, schedule an update, transmit it, and finally render the light. Delays can accumulate at any stage.

## A small timing experiment

A synthetic test used known beat times and recorded the interval between those times and simulated lighting-command dispatch. The comparison held the original detector constant while changing the dispatch policy.

The first policy dispatched updates on a fixed 250 ms grid. The second dispatched an eligible beat event immediately, while retaining a minimum 250 ms interval between updates. A bounded pending event expired instead of creating a queue of stale beats.

For an irregular, varying-amplitude 12-beat fixture, sampled in 20 ms frames, the same detector matched all 12 beats under both dispatch policies.

| Dispatch policy | Matched | Within 110 ms | Median simulated delay |
| --- | --- | --- | --- |
| Fixed grid | 12/12 | 3/12 | 168 ms |
| Event-triggered | 12/12 | 12/12 | 30 ms |

The improvement in this fixture did not come from recognizing more beats. It came from reducing the waiting time after recognition.

With 50 ms frames on that fixture, the original detector matched only 10 of 12 beats. All 10 detected beats dispatched within 110 ms under the event-triggered policy, compared with none under the fixed-grid policy. A candidate hybrid detector matched 12/12 in that particular fixture, but produced a false event in a separate sustained-bass fixture. Quiet and sustained-bass tests were difficult for both detector versions.

These limitations matter. An improved scheduler cannot recover an event the detector never identifies, and a new detector should not be selected solely because one synthetic fixture improves.

## Why the delay occurs

A fixed update grid has predictable resource usage and can be useful for continuous animations. But an instantaneous event may arrive just after a scheduled update. It must then wait for the next permitted tick, even when the detector itself was fast.

An event-driven scheduler can use an available update opportunity immediately. Rate limits still matter: if a previous command was just sent, a later event may need to be skipped or expire rather than producing a delayed burst. That is a deliberate trade-off between timing accuracy and device safety.

This approach is particularly important in mixed-device RGB systems. A rapid dispatch policy appropriate for a qualified runtime lighting interface is not automatically appropriate for a mouse or microphone that may persist configuration changes.

## What remains to be measured

The experiment above measured synthetic beat-to-dispatch latency, not beat-to-photon latency. It did not measure actual audio output, USB transfer timing, the lighting controller's internal animation or the moment an LED changed.

Physical validation should compare the audible or otherwise independently timestamped onset against the visible light change, under controlled playback conditions and representative music. It should report missed events, false events, latency distribution, rate-limit behaviour and actual perceived synchronization.

Until then, the conclusion is limited but useful: **dispatch scheduling can introduce avoidable latency even when beat detection succeeds.** It is a separate performance problem, and it deserves a separate measurement.

*Research assisted by AI. All experimental numerical results here are from synthetic simulation. No physical beat-to-light latency improvement is claimed.*

[Back to research notes](https://nuvano.github.io/lab-notes/#index)
