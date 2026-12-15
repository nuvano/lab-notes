# TeamGroup DDR5: identifying two ENE RGB controllers

SMBus · 29 Nov 2026 · Bench verified, persistence unresolved

Two RGB controllers matched a public ENE device fingerprint. Direct solid colors, independent addressing and brightness scaling were physically verified, then the original state restored.

- **Kit family:** T-FORCE DELTA RGB DDR5-6000 CL30 (2 × 16 GB)

- **Retail SKU:** `FF3D532G6000HC30DC01`

- **Exact controller firmware:** `AUDA0-E6K5-0101`

- **Verified RGB addresses / LED count:** `0x71`, `0x73` · 8 LEDs per module

## Identification before control

The RAM's SPD hubs and RGB controllers are different targets. The marketing part number and SPD identity alone cannot identify the RGB IC. A public OpenRGB log contained the same two addresses, firmware string, 64-byte configuration and one DRAM lighting zone. Those details became the comparison, not an assumed hardware match.

Targeted queries confirmed the ENE signature (the sequence from 0x00 through 0x0F), ruled out the Micron device signature to avoid misidentifying the controllers, and confirmed matching firmware and full configuration. Two complete observed lighting snapshots agreed at each controller. The queries used an internal register-pointer transaction followed by a data read; this is not completely non-mutating at the bus level. The tests avoided raw SPD access, broad scans, remapping and lighting-data writes during identification.

## Register observations

| Register / region | Meaning in tested controller | Evidence |
| --- | --- | --- |
| `0x8020–0x8023` | Direct flag, mode, speed, direction | Stable baseline `00 05 00 00` |
| `0x8100–0x8117` | 24-byte direct color buffer | All zero initially; later independent colors read back |
| `0x8160–0x8177` | 24-byte effect color buffer | Read and preserved |
| `0x80A0` | Apply control | Apply-only test; no explicit save |

## Physical results

1. One controller entered direct black with its original all-black buffer. One light bar extinguished while the other remained unchanged.
2. A paired experiment showed independent red/blue, then synchronized green, then visibly dimmer green. All intended snapshots matched.
3. Original flags and buffers were restored, original state read back and rainbow appearance visually confirmed. One earlier single-module restoration restarted its animation at a different phase.

**Verified**

Both addresses are independently controllable RGB targets on this tested configuration. Fixed color, brightness scaling and restoration were demonstrated; recorded SPD identity fields remained unchanged.

## What is still unknown

Explicit saving was avoided; a complete shutdown and AC power-loss trial was deferred. The 60-second held green setting was restored during the same boot. Its same-boot retention says nothing about nonvolatile memory. Cold-power persistence remains untested, and the results do not apply to every TeamGroup DDR5 revision.

**Safety notes**

Raw SMBus access can damage configuration or interfere with system operation. Do not infer these addresses from the SPD addresses, use broad scans, force access to bound devices, or try guessed writes. Verify platform, firmware, full controller identity and recoverability first. This is a result record, not an installation guide.

## References

- [OpenRGB issue 5638, verbose log](https://gitlab.com/CalcProgrammer1/OpenRGB/-/work_items/5638) — the relevant ENE entries identify matching firmware and configuration on another machine. The issue itself concerns a GPU.
- [OpenRGB ENESMBusController implementation](https://github.com/CalcProgrammer1/OpenRGB/blob/master/Controllers/ENESMBusController/ENESMBusController.cpp) — distinguishes apply/save and direct color data.
- [OpenRGB issue 4934](https://gitlab.com/CalcProgrammer1/OpenRGB/-/issues/4934) — reported DDR5 SPD corruption risks; not a claim that the tested protocol produced corruption.

[Back to research notes](https://nuvano.github.io/lab-notes/#index)
