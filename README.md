# AUG Studio — Interactive Guitar Theory & Practice Companion

**AUG Studio** is a standalone interactive web application modeled on Scotty West’s 32-lesson *Absolutely Understand Guitar* curriculum and methodology. Designed with a dark luthier-studio aesthetic and full Web Audio synthesis, it turns scales, modes, CAGED forms, intervals, chord formulas, and daily technique routines into an interactive practice studio.

---

## Core Features

- **32-Week Structured Syllabus (1 Lesson / Week):** Complete lesson breakdown across all 6 phases of pitch, rhythm, harmony, ear training, scales/modes, blues, triads, chord voicings, and the Circle of 4ths/5ths—each framed around *Think / Read / Hear / Speak*, checklists, personal notes, and persistent progress tracking (`localStorage`).
- **Scotty’s Interactive Music Slide Rule:** Drag-free 12-key sliding table supporting Major, Natural Minor, Harmonic Minor, Dorian, and Mixolydian harmonizations, chord spelling previews, and click-to-hear Web Audio playback.
- **12 Color-Coded Mode Box Charts (`Ionian` – `Locrian`):**
  - All 12 movable 5-fret box shapes (`Box 1`–`Box 12`) across all 7 diatonic modes, with **Index-Shift** indicators, shift difficulty filters (`0 Shifts` Boxes 3 & 10, `1 Shift`, `2 Shifts`), and `Degrees / Fingers (1–4) / Notes / Colors Only` views.
  - **7 Modes, 1 Finger Pattern Comparator:** Side-by-side proof showing identical neck dots across modes while Rainbow Degree Colors shift.
  - **Two-Octave `W–W–H–W–W–W–H` Interval Cascade** & **Mode Jam Track Pairings**.
- **Color-Coded Rainbow Fretboard:** 15-fret interactive neck following Scotty West’s 7-color scale degree system (`1=Red` through `7=Violet`) across 14 Must-Know Scales, Blues Scales, 7 Melodic Minor Modes, and 19 Exotic Scales—with 6-fret Chromatic Box isolation and embedded Triad (`1-3-5`) glow.
- **Chords, CAGED, Triads & 38-Formula Matrix:** Full 5 Forms × 6 Moods matrix, *"Work Backwards"* Chord Decoder, Triad Inversions & Open Voicings, and all 39 chord formulas clickable to strum or arpeggiate.
- **Circle of 4ths/5ths & Modulation Map:** Interactive dual Major/Relative Minor wheel with key signatures, diatonic chord auditions, and pivot modulation neighbors.
- **Exercises Gym:** Warm-Up Spider & Triad Picking cursor synced to BPM, 1-Minute / 5-Minute Chord Switcher with personal-best tracking, Fretboard Note Sniper, Interval & *Rule of 9* Ear Trainer, Slide Rule Spelling Quiz, CAGED Shape Decoder, and the official Lesson 11 (29 Qs) & Lesson 32 (34 Qs) exams.
- **Persistent Drum Machine, Metronome & Mode Jam Looper:** Built-in Web Audio rhythm section (`40–220 BPM`, Tap Tempo, 5 grooves: Rock, Blues Shuffle, Funk, Waltz, Click) paired with 5 playable jam progressions and a session practice timer.
- **Global Right-Handed / Left-Handed Toggle:** Mirrors fretboards, 12-box mode charts, chord diagrams, and exercises cleanly.

---

## Project Structure

```text
guitar/
├── index.html             # Application shell, quick-access drawer & transport bar
├── start-studio.bat       # Windows convenience launcher (local server + browser)
├── css/
│   ├── tokens.css         # Obsidian/brass palette & Scotty Rainbow Degree CSS tokens
│   ├── layout.css         # Shell, topbar, sidebar, drawer & transport console layout
│   └── components.css     # Slide rule, fretboard, SVG charts, exercises & mode cards
├── js/
│   ├── theory-data.js     # Scales, modes, chord formulas, CAGED & vector icon helpers
│   ├── audio-engine.js    # Web Audio plucked guitar synth, drum machine & jam looper
│   ├── lessons-data.js    # 32-week curriculum, Lesson 11 Quiz (29 Qs) & Final Exam (34 Qs)
│   ├── diagrams-lab.js    # Slide rule, Mode Box Charts, Fretboard, Chords, Circle & Rhythm
│   ├── exercises-gym.js   # 7 interactive practice drills & official course exams
│   └── app.js             # Router, sidebar, progress persistence & transport wiring
└── tests/
    └── verify.py          # Automated headless Microsoft Edge CDP verification suite
```

---

## Running Locally

Zero build step or third-party dependencies required:

1. **Double-click** `index.html` directly in any modern browser, **or**
2. **Use the local launcher on Windows:** run `start-studio.bat` (starts `python -m http.server 8090` and opens the app).

---

## Verification

Run the automated headless Edge browser verification suite (requires Python 3 and Microsoft Edge):

```bash
python tests/verify.py
```

---

## Attribution

Pedagogical concepts, rainbow degree color-coding (`1`–`7`), Musical Slide Rule structure, and curriculum sequence are inspired by Scotty West’s ***Absolutely Understand Guitar*** video series.
