# DEEPER · Layer Five

Enter at [Reception](https://layer5.one/deeper/). Open the stacked floors at the top left to jump between rooms. **Show objects** reveals the controls. Drag sideways on narrow screens. For a local copy run `python3 preview.py` here and visit [the lobby](http://127.0.0.1:8376/). Installing aiohttp enables media seeking.

## The visit

1. Answer the reception phone. Downstairs in Research, change one word’s odds in Observation and listen for what survives. The video supplies the displayed scores at full pressure. The other endpoint is a fictional counterfactual.
2. In B-12 open either book, then use the white phone. Choose what you would hear at home and what you would clear for release.
3. Walk the server floor. Drag to look around and use the buttons, scroll or W and S to advance. Without WebGL the recording controls stay available. On the amber terminal play **On your way home**. Headphones help. The story involves an implied violent death. Hear the five perspectives, then bring them together.
4. Follow the service corridor. Listen to **June** on the tape deck, then open the files and mark one answer to keep. Enter Room 04 and try the laptop. The room sends the visitor’s light counts to the parent page inside this origin.
5. In Emergence monitor the line and visit the cells. Each account links to a public source. Touch the glass twice and follow the camera back up. Check the log, listen to the server floor again, return to B-12 and pick up the phone in Reception. On the way up, previously distinct speakers use a single voice. If your two choices at B-12 differed, the return call lets you hear each one in that voice.

The settings and choices stay in the current document until reload. There is no camera or microphone input. The voices, trials and corporate lobby are staged. **June** is an original audio story inspired by [Run It Again](https://www.youtube.com/watch?v=NgRkyAIJx5s). The reference video is linked only.

## Publishing

[site](site/) runs independently. For the existing website run `python3 source/entries.py` after editing the entry markup or redirects. This updates `../index.html` with the asset base and rebuilds the previous floor entrances. [catalog.js](site/catalog.js) contains the rooms, [tour.js](site/tour.js) the player and [journey.js](site/journey.js) the individual interactions and deep links. The comic is a smaller web edition. The original is preserved on the first descent branch.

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


- The [new scenes](source/wing-art.txt) use the built-in image generator. Run `bash source/scene-exports.sh` to make the WebP copies. The same Room 04 build also bundles [the repeating server floor](room04-source/floor.js) into `site/floor.js`.
- Run `bash source/lines.sh` for the additional lines and `bash source/side-b.sh` for June’s stereo mix and matching subtitle cues. [The script and timings](source/side-b.py) use the included WAVs, NumPy, SciPy and FFmpeg. Use the PYTHON environment variable to select the interpreter.
- With the preview running, `python3 source/check.py` compares all served assets with local hashes, checks both books’ page images and decodes all MP3 and MP4 assets with FFmpeg. Pass an alternate URL ending in `/deeper/tour/site/` to verify a copy on a different host.
