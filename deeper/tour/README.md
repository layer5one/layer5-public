# DEEPER · B-12 to Development

A playable first pass through Research and Development. The original DEEPER pages remain alongside this study. The tour has its own [entry point](site/index.html).

## Take the tour

From this folder, run `python3 preview.py` and open [Research](http://127.0.0.1:8376/#research). Python with aiohttp supports seeking. Plain Python also serves the site. For another host, the entire web root is [site](site/).

1. In Research, open either book on shelf B-12. Select a page, zoom or open the original PDF. Reading positions last until reload. Drag sideways on a narrow screen. **Show objects** reveals the controls.
2. Pick up the white phone. Choose a line to hear at home, then clear one for release. Hang up. **Behind this exercise** opens a bibliography from Pi to Microsoft AI. The listening test and its dialogue are fiction.
3. Take the lift to Development. Click the amber terminal and play reel 018, **On your way home**. Stereo headphones help. The story involves an implied violent death. At the end, listen to the five perspectives separately, then bring them together.
4. Choose **Terminal** and **Step away**. Go back to Research and answer the phone. If you cleared a line, the voice from the reel speaks it over the kitchen sounds. A shortcut through **Voices** and **Bring together** also triggers it.
5. The door marked 04 in Development opens the earlier guided 3D room. **Server aisle** brings you back. The two new rooms use photographs generated for this project, with interactive objects placed on top. The choices stay in this tab until reload. No login, microphone, camera, remote model or analytics. Only following a source link takes you outside the site.

## Add a story

[The catalog](site/catalog.js) contains the floor plan, books, calls, reels and Room 04 link. Paths are relative to the site. There is no build step for catalog changes.

- **Reel** — Add an MP4 to `site/media`, a poster to `site/art` and an entry to `reels`. For example, `{id:'night', number:'019', title:'Night shift', runtime:'01:10', src:'media/night.mp4', poster:'art/night.png', captions:'media/night.vtt'}`. Omit captions if none exist. A plain film returns to the terminal.
- **Voices** — To add an interactive ending, copy the first reel’s `voices` and `one` fields. Each voice uses a label, PNG stem, MP3 stem, sentence and optional horizontal focal point in percent. The combined voice uses the PNG stem, MP3 stem and sentence. The optional `callback` refers to a phone, a photo and one MP3 stem per release option in order.
- **Book** — Put the PDF in `site/library`. Run `bash source/render-library.sh book.pdf` with Poppler installed. Add its file stem, title and page count under `books`, then place a book object in a room. The reader uses each first page as its cover.
- **Room** — Add a location with an image, description and objects. For each object, `box` gives left, top, width and height as percentages of the image. The optional `center` gives the initial horizontal viewpoint as a fraction. Add a lift to the destination and a route back. Use `rooms` for a separate HTML scene such as Room 04. New interaction types go in [tour.js](site/tour.js).

## Edit the media

- [On your way home](site/media/errand.mp4) is a 42-second cut of seven generated stills, with synthetic speech, original stereo sound design and [English captions](site/media/errand.vtt). The gallery and calls are scripted allegories. No training data or user recordings were collected.
- The [prompt set](source/images.txt) records the built-in image generator prompts and references for [both rooms and all seven shots](site/art/). [The dialogue](source/dialogue/) uses stock Kokoro voices. [voices.py](source/voices.py) can regenerate missing WAVs with kokoro-onnx and the local fastrtc model cache.
- Run `bash source/cut.sh` with Python, NumPy, SciPy and FFmpeg to rebuild the reel and audio from the included WAVs and art. [mix.py](source/mix.py) controls timing, stereo placement, room sounds and the returning calls. Adjust the VTT separately for timing changes.
- [Room 04 source](room04-source/) contains the 3D scene and laptop interaction. Run `npm ci && npm run build` there and copy its `index.html` to `site/room04.html` to replace that scene.

## Evidence and next experiment

Chrome checks covered the two reader endpoints, saved reading position, both release choices and return calls, captioned playback, individual and combined voices, and entering and leaving Room 04. The mobile check used a 390 × 844 viewport in desktop Chrome. With the preview running, `python3 source/check.py` compares served assets with local hashes and checks media and book pages using FFmpeg, Poppler and ImageMagick.
