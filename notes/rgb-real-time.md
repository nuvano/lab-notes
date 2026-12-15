# How much real-time RGB control is enough?

RGB · bench follow-up · 4 Dec 2026

Direct RGB frames solved a slow lighting-control path. Real music revealed a separate limit: rhythm tracking and perceived timing.

A music-reactive lighting experiment exposed a useful distinction: a command reaching a controller is not the same as its effect looking synchronized.

## Finding the bottleneck

The first approach repeatedly changed ordinary lighting settings. Commands succeeded, but the case fans looked sluggish against the beat. Switching to direct RGB frames made the visible transitions much smoother.

- **Dual-zone frame rate:** 23.97 updates/s per zone

- **Median direct SET transfer:** 5.49 ms

- **Maximum observed pair skew:** 5.66 ms

- **Test scope:** 72 frames per zone at the 24 Hz stage

These figures come from a short bench trial on two mapped addressable lighting headers. The original configuration was restored. These are host-side transport measurements, not camera-measured light latency or proof of continuous operation at that rate.

## When the music is the harder problem

Bass onsets alone can cause a tracker to follow half the tempo, especially when alternate kicks are weaker. Combining evidence across frequency bands improved the perceived response on one difficult piece, and a separate correction recovered weak alternating kicks in controlled feature replays. Real music still supplied counterexamples: some kicks were missed, and vocal sections and tempo changes were less convincing.

The useful outcome is a working, opt-in lighting effect, not perfect synchronization across genres. Further refinement has been deferred because the likely practical improvements no longer justify the time.

**Lesson**

Measure the actual bottleneck, distinguish transport success from perceived quality, and stop when further refinement has low practical value.

## Related notes

- [Why changing an RGB setting isn't the same as controlling an LED](https://nuvano.github.io/lab-notes/notes/rgb-settings.html) — configuration versus live rendering.
- [Why accurate beat detection can still produce late lighting](https://nuvano.github.io/lab-notes/notes/beat-dispatch.html) — synthetic scheduling experiment.
- [Independent fan lighting on Linux](https://nuvano.github.io/lab-notes/notes/msi.html) — earlier physical zone-mapping experiment.

[Back to research notes](https://nuvano.github.io/lab-notes/#index)
