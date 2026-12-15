# When a passing test isn't a working feature

RGB · experimental reflection · 4 Dec 2026 · Investigation parked

Memory RGB commands passed verification, but a convincing music-reactive effect was not established. A lesson in measuring outcomes and knowing when to stop.

I tried to make PC memory lighting respond to music. A [manual RGB experiment](https://nuvano.github.io/lab-notes/notes/ene.html) showed that the tested controllers could change colour and brightness and return to their original state under bounded test conditions. A later eight-cue trial achieved about one change per second, with an average of 578 milliseconds from command dispatch to verified completion. That includes readback and safety checks; it is not a measurement of when the light visibly changed, or a proven hardware speed limit.

Offline simulations looked encouraging. A real music-driven experiment even verified two brightness transitions and restoration. Yet a convincing visible musical response was not confirmed. Register readback is evidence of controller state, not evidence of the experience I actually wanted.

After several days, I shelved the experiment. It was not necessary to prove that the problem was impossible. It was enough to conclude that the next investment of time and complexity was unlikely to improve my life meaningfully. The working manual RGB controls were retained.

**Lesson**

Define a real-world success criterion and a stopping rule before optimizing a benchmark. Preserve the learning, keep the useful parts, and don't let sunk costs choose your next project.

*Research and documentation were AI-assisted. No successful music synchronization or sustained high-rate operation is claimed.*

[Back to research notes](https://nuvano.github.io/lab-notes/#index)
