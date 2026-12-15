# MSI B850-V EVO WIFI: independent fan lighting on Linux

USB HID · 29 Nov 2026 · Bench verified

An exact motherboard match, stable HID report and physical zone mapping enabled independent control of the case fan lighting and CPU cooler lighting.

- **Motherboard:** MSI PRO B850-V EVO WIFI (MS-7E56)

- **USB controller:** `0db0:0076`

- **Verified feature report:** `0x50` · 290 bytes including ID

- **Mapped zones (zero-based):** Case row 1 · cooler row 2

## Starting point

Independent work on a related MSI X870E controller documented a 290-byte report with 18 sixteen-byte zone records, a report identifier and trailing save flag. The tested motherboard reported the same USB VID:PID and report length, but those alone were not sufficient to assume identical physical headers.

## Physical mapping

**HID 0x50** One controller › **Row 1** Case ARGB fans  **Row 2** CPU cooler

Zone indices are zero-based; header names JARGB_V2_2 and JARGB_V2_3 remain inferred. Fan motor speed is a separate system.

The case controller was placed in motherboard synchronization mode. Off and restoration were visibly confirmed for the mapped zones. Separate solid red case lighting and solid blue cooler lighting worked, along with the original native rainbow wave. Five nonzero brightness levels were exposed by the observed controller encoding, and custom fixed colors were also physically demonstrated in subsequent use.

## Packet structure and limits

| Field | Interpretation |
| --- | --- |
| `0` | Report identifier 0x50 |
| `1–288` | 18 zone records, 16 bytes each; only two mapped rows changed in the test. |
| `289` | Save flag; held at zero throughout tested lighting changes. |

Stable readback, exact board/controller descriptor validation, unchanged unrelated zone bytes, a known baseline and verified restoration were used to limit the trial. The known effect IDs include off (0), wave (1) and steady (2). Other firmware effects exist in related documentation, but are not established by this initial physical test.

**Verified**

Mapped case and cooler zones can be switched independently, with observable readback and physical confirmation. RGB lighting control is distinct from PWM cooling control.

## What is still unknown

- Exact header silkscreen mapping versus the inferred names.
- Individual fan/LED chain topology and per-LED addressability; three case fans may mirror one controller channel.
- Persistence across cold power loss for this tested lighting configuration. No flash-save flag was requested, but storage behavior was not independently measured.

**Safety notes**

Do not copy unchanged report data from another motherboard or assume matching USB IDs imply matching headers. Keep fan motor and cooling policies separate from experiments with illumination.

## References

- [MSI PRO B850-V EVO WIFI official overview](https://www.msi.com/Motherboard/PRO-B850-V-EVO-WIFI/Overview) — product and Mystic Light context.
- [MSI X870E EDGE TI WIFI protocol notes](https://github.com/zergont/msi-x870e-edge-ti-openrgb-linux/blob/main/docs/protocol.md) — published evidence for the related 290-byte report structure.
- [MSI 7E75 USB capture notes](https://github.com/Blamp26/boardcontrol/blob/main/docs/MSI_7E75_USBPCAP_CAPTURE_NOTES.md) — related-board reference, not proof of exact header mapping.

[Back to research notes](https://nuvano.github.io/lab-notes/#index)
