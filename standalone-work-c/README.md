# Duality — Creation & Displacement (Assignment 2)

**Version 2.0 — 21/12/2026**

*Duality* is an animated, interactive generative art program in p5.js (WEBGL) with bespoke sound design and a supporting group webpage created for **COMM2754 (Digital Media Specialisation 1)** at RMIT University Vietnam. Aligned with **SDG 8: Decent Work and Economic Growth**, the project visualises Gilbert F. Houngbo's statement (*"The future of work will not be determined by technology alone"*) and its call to action (*"Work with change, not against it"*).

## Usage Notes

- **Generative & Animated Art (`index.html` / `sketch.js`):**
  - Renders an animated 30 FPS generative monolith collage designed for `1920x1080` full-screen display.
  - **Drag** out from the monolith to carve a void (*Displacement*); **bring displaced slices together** or near an empty void to trigger synthesis ripples and blooming cores (*Creation*).
  - Press **`R`** to generate a fresh collage variation.
  - Press **`F`** or **double-click** the canvas to toggle full-screen mode.
  - Audio unlocks automatically on first pointer or keyboard interaction.

## Run locally

From the repository root, start a local HTTP server:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the standalone artwork](http://127.0.0.1:8000/standalone-work-c/) in a desktop browser.

## License

See the [project license](LICENSE) and [p5.js license](../vendor/p5-LICENSE.txt).

## Credits & Contact

Created by **Doan Nguyen Ngoc Khanh (s4135658)** as part of **Group HelloWorld** (Doan Nguyen Ngoc Khanh - s4135658, Hoang Minh Y Nguyen - s4087494, To Pham Chau Bao - s3891976) for **COMM2754 — Digital Media Specialisation 1**, RMIT University Vietnam.

- **Email:** s4135658@rmit.edu.vn
