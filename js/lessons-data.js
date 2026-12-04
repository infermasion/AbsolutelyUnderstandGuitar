(function () {
  const AUG = (window.AUG = window.AUG || {});

  // All 32 Lessons from Scotty West's Absolutely Understand Guitar (1 Lesson per Week)
  const LESSONS = [
    {
      week: 1, module: 'Phase 1: Foundations & Chords', pages: 'pp. 2–3',
      title: 'The 6 Main Areas of Music',
      tagline: 'Music is a language, your guitar is a typewriter, and satisfaction comes from playing whole songs.',
      teacherNote: 'Do not rush past Lesson 1! Most guitarists quit or plateau for decades because they collect random riffs instead of finishing whole songs and evaluating all 6 areas.',
      fourWays: {
        think: 'Understand the 6 Parts of Speech: Pitch, Rhythm, Timbre, Dynamics, Technique, Notation.',
        read: 'Read the 6-Area Checklist table (p. 3) and label recordings by what area needs work.',
        hear: 'Record yourself playing a simple piece; listen as an impartial listener.',
        speak: 'Commit to finishing a full song from start to end rather than noodling fragments.'
      },
      concepts: [
        { term: 'Satisfaction Formula', desc: 'Information in the right order creates progress, which fuels lifelong enjoyment.' },
        { term: 'Music Is A Language', desc: '12-note alphabet combined into ~50 pitch patterns ("words") with logical spellings.' },
        { term: 'Guitar = Dumb Machine', desc: 'You do not play guitar with your fingers; you play it with your mind!' },
        { term: '2 Rules of a Real Player', desc: '1) Get to the end of the song. 2) Stop, record yourself, and ask "How did I do?" across all 6 areas.' }
      ],
      practice: [
        'Write down the 6 Main Areas and their self-check questions from p. 3.',
        'Pick one simple song you want to play all the way through this week.',
        'Record 60 seconds of your playing on your phone and evaluate Pitch, Rhythm, and Timbre.'
      ],
      quickTools: [
        { tool: 'rhythm', label: '6 Main Areas Sheet', preset: {} }
      ]
    },
    {
      week: 2, module: 'Phase 1: Foundations & Chords', pages: 'pp. 4–5',
      title: '4 Ways to Know Your Pitch Patterns',
      tagline: '12 musical notes, 3 string-vibration physics factors, and the 4 dimensions of musical fluency.',
      teacherNote: 'This is the single biggest revelation in the course: every scale, interval, and chord must be learned 4 ways (Think, Read, Hear, Speak). Skipping ear training or theory turns you into a "finger player".',
      fourWays: {
        think: 'Concepts / Theory: 12 chromatic notes (A through G + 5 sharps/flats). No black keys between B–C and E–F.',
        read: 'Notation: Standard staff, Tablature, and Chord/Scale Finger Boxes.',
        hear: 'Real Sound / Ear Training: Sing and recognize patterns internally.',
        speak: 'Finger Patterns: Map the ~50 patterns (13 intervals, 14 scales, 20+ chords) onto the neck.'
      },
      concepts: [
        { term: 'Pitch = Frequency', desc: 'Controlled by string Mass (gauge), Tension (tuning/bends), and Length (frets).' },
        { term: 'The 12-Note Alphabet', desc: 'A – A#/Bb – B – C – C#/Db – D – D#/Eb – E – F – F#/Gb – G – G#/Ab – A (Octave).' },
        { term: 'Enharmonic Pairs', desc: 'Sharp (#) = higher; Flat (b) = lower. A# and Bb are the same physical pitch.' },
        { term: 'Whole vs Half Step', desc: 'B–C and E–F are natural half steps (1 fret); all other adjacent letters are whole steps (2 frets).' }
      ],
      practice: [
        'Recite the 12-note chromatic alphabet forwards and backwards from A and from E.',
        'Visualize a piano keyboard and point out the two natural half-step gaps (B–C, E–F).',
        'Run the Fretboard Note Sniper (Low E String) in the Exercises Gym.'
      ],
      quickTools: [
        { tool: 'slide-rule', label: 'Explore 12-Note Slide Rule', preset: { key: 'A' } },
        { tool: 'fretboard', label: 'Inspect Chromatic Neck', preset: { scale: 'chromatic', key: 'E' } }
      ]
    },
    {
      week: 3, module: 'Phase 1: Foundations & Chords', pages: 'pp. 6–7',
      title: 'The Dumb Machine',
      tagline: 'Why the guitar is tuned E-A-D-G-B-E, the 4-Fingers = 4-Frets rule, and Index/Pinky Shifts.',
      teacherNote: 'Your pinky is 25% of your fretting hand! Practice touching all 4 frets at once cleanly and stay relaxed. Remember the G-to-B string tuning quirk (3 keys between instead of 4) explains almost every asymmetrical guitar shape.',
      fourWays: {
        think: 'E-A-D-G-B-E spans 2 octaves open; G-to-B is a Major 3rd (4 half steps) instead of a Perfect 4th (5 half steps).',
        read: 'Follow the Index Shift & Pinky Shift fretboard boxes on p. 7.',
        hear: 'Use an electronic Chromatic Tuner (not a guitar-only tuner) before every session.',
        speak: 'Play the Chromatic Scale up with Index Shifts and down with Pinky Shifts using alternate picking.'
      },
      concepts: [
        { term: 'Why 4 Notes Between Strings?', desc: 'Because you have 4 fingers! Open string + frets 1–4 covers 5 chromatic notes before moving to the next string.' },
        { term: 'G to B Exception', desc: 'Your pinky on fret 4 of the G string duplicates the open B string—no shift needed between G and B!' },
        { term: 'Index Shifts (Ascending)', desc: 'Reach 1 fret further with your index finger on the next string, then "scoot" back into the box.' },
        { term: 'Pinky Shifts (Descending)', desc: 'Reach 1 fret further with your pinky on the lower string, then scoot back into the box.' }
      ],
      practice: [
        'Touch all 4 frets at once on each string ("4 Fingers = 4 Frets" control check).',
        'Play Chromatic Spider Drill (1-2-3-4) at 70 BPM with strict Down-Up alternate picking.',
        'Practice Index Shifts ascending and Pinky Shifts descending at Fret 5.'
      ],
      quickTools: [
        { tool: 'fretboard', label: '6-Fret Chromatic Box', preset: { scaleId: 'chromatic', key: 'A', boxFret: 5 } },
        { gymTab: 'scales', label: 'Train Chromatic Shifts (Gym)', preset: { scaleStage: 'chromatic', chromMode: 'diagonal', chromStartFret: 5 } }
      ]
    },
    {
      week: 4, module: 'Phase 1: Foundations & Chords', pages: 'pp. 8–9',
      title: 'Basic Guitar Chords',
      tagline: 'Multiple notes played simultaneously, 5 Basic Finger Forms (E-A-D-G-C), and Root Notes.',
      teacherNote: 'Notice Scotty’s emotional labels on p. 9: Major = happy, Minor = sad, 7 = bluesey, Min7 = sad bluesey, Maj7 = mellow, Power (5) = severe. Every chord has a Root ("launching pad")—do not strum strings lower than the root!',
      fourWays: {
        think: '12 keys × 5 basic forms (E, A, D, G, C) = 5 ways to play any chord up the neck.',
        read: 'Read chord diagrams: circled R = open root, solid R = fretted root, X = mute/skip.',
        hear: 'Compare the 6 moods (Happy, Sad, Bluesey, Sad Bluesey, Mellow, Severe) in the Chord Matrix.',
        speak: 'Learn all 5 open forms and slide E-form / A-form bar chords to play F Major across the neck.'
      },
      concepts: [
        { term: '5 Basic Finger Forms', desc: 'E, A, D, G, and C forms act as movable blueprints when you replace open strings with a bar finger.' },
        { term: 'Root Note Rule', desc: 'The lowest note with the same name as the chord; X out strings below it.' },
        { term: '6 Core Chord Moods', desc: 'Major (happy), Minor (sad), 7 (bluesey), Min 7 (sad bluesey), Maj 7 (mellow), Power 5 (severe).' }
      ],
      practice: [
        'Strum all 6 moods in E Form and A Form in the Chords Lab and sing their mood.',
        'Play F Major in E Form (fret 1), A Form (fret 8), D Form (fret 3), C Form (fret 8), and G Form (fret 13).',
        'Practice clean open E, A, D, G, C shapes—check every single string rings cleanly.'
      ],
      quickTools: [
        { tool: 'chords', label: '5 Forms × 6 Moods Matrix', preset: { sub: 'caged' } }
      ]
    },
    {
      week: 5, module: 'Phase 1: Foundations & Chords', pages: 'pp. 10–11',
      title: 'More About Chords',
      tagline: 'The 3-part chord name, working backwards to play any chord, and reading shapes on sight.',
      teacherNote: 'Working backwards (`Bb Maj7 in A Form`: Form -> Type -> Slide Root) lets you find hundreds of chords immediately without memorizing a giant dictionary. And the reverse skill lets you learn songs just by watching another guitarist’s hands!',
      fourWays: {
        think: 'Every chord label has 3 parts: 1) Root Note, 2) Type of Chord, 3) Finger Form.',
        read: 'Decode a chord diagram by checking which string holds the Root (E/G = Low E string, A/C = A string, D = D string).',
        hear: 'Play A Maj7 vs Bb Maj7 in A Form to hear parallel transposition.',
        speak: 'Practice finding random chords like G7 (E Form), Cm (A Form), and F#m7 (E Form).'
      },
      concepts: [
        { term: 'Work Backwards To Play', desc: 'Start with the Form row, pick the Type column, then bar & slide until the Root sits on the target note.' },
        { term: 'Reverse Sight-Reading', desc: 'Spot the root string and bar position on someone else’s neck to instantly name their chord.' }
      ],
      practice: [
        'Complete 10 rounds of the "Work Backwards" Shape Decoder in the Exercises Gym.',
        'Play G7 in E Form (fret 3), Bb Maj7 in A Form (fret 1), and D7 in C Form (fret 2).',
        'Watch any live guitar video and try naming 3 bar chords just from root string + shape.'
      ],
      quickTools: [
        { tool: 'chords', label: 'Work Backwards Decoder', preset: { sub: 'decoder' } }
      ]
    },
    {
      week: 6, module: 'Phase 1: Foundations & Chords', pages: 'pp. 12–13',
      title: 'Picking, Strumming & Practicing',
      tagline: 'Switching chords with the beat, the "Bail" strumming drill, and pendulum strumming mechanics.',
      teacherNote: 'Playing chords is easy—switching in time is the real hurdle! Use the sticky Drum Machine below on EVERY session. Bail slightly early if needed to hit Beat 1 of the next chord cleanly.',
      fourWays: {
        think: 'Strum hand moves like a continuous pendulum; missed strokes create rhythmic variety (`D • D U • U D U`).',
        read: 'Read Whole (4), Half (2), Quarter (1), Eighth (1/2), and Sixteenth (1/4) strum grids.',
        hear: 'Lock every chord change to Beat 1 of the Drum Machine.',
        speak: 'Practice chords in pairs for 5 minutes non-stop, gradually halving the "Bail" gap.'
      },
      concepts: [
        { term: '5-Minute Pair Rule', desc: 'Switch between two chords every 4 beats non-stop with drums; think AHEAD to the next chord.' },
        { term: 'Strumming Rates & "Bail"', desc: 'Progress from 1 Down -> 2 Down -> 4 Down -> Down/Up -> Double Time, cutting switch time in half.' },
        { term: 'Common Pattern', desc: '1 + 2 + 3 + 4 +  played as  D (miss) D U (miss) U D U.' }
      ],
      practice: [
        'Turn on Rock Beat at 65 BPM and run a 1-Minute Chord Switch Drill (G ↔ C, Em ↔ D, A ↔ E) in Exercises Gym.',
        'Practice the `D • D U • U D U` pattern while muting strings cleanly.',
        'Push one chord pair up one level on the Bail Strumming Rate table.'
      ],
      quickTools: [
        { tool: 'rhythm', label: 'Bail Strumming & Pattern Lab', preset: {} }
      ]
    },
    {
      week: 7, module: 'Phase 2: Numbers, Rhythm & Intervals', pages: 'pp. 14–15',
      title: 'Music By The Numbers',
      tagline: 'Treat 12 keys like 1 universal key using the Major Diatonic Scale and the Musical Number System.',
      teacherNote: 'If you know 50 patterns across 12 keys by letter name alone, you have 600 things to memorize. With the Musical Number System (`1-3-5`, `1-b3-5`, `1-4-5`), you only learn 50 spatial formulas!',
      fourWays: {
        think: 'Numbers 1–8 correspond to the Major Diatonic Scale (W-W-H-W-W-W-H; half steps at 3–4 and 7–8).',
        read: 'Read chromatic alterations (#1/b2, #2/b3, #4/b5, #5/b6, #6/b7) and 2nd-octave extensions (9, 10, 11, 13).',
        hear: 'Hear "Do-Re-Mi-Fa-So-La-Ti-Do" as intervals rather than fixed letters.',
        speak: 'Practice the 3 easiest movable Major Diatonic Scale fingerings (p. 15) across the neck.'
      },
      concepts: [
        { term: 'Nucleus Note', desc: 'The tonal anchor of a song; identifying it tells you which of the 12 keys you are in.' },
        { term: 'Major Scale Formula', desc: 'Whole-Whole-Half-Whole-Whole-Whole-Half (half steps between 3&4 and 7&8).' },
        { term: 'Core Number Patterns', desc: 'Major 1-3-5, Minor 1-b3-5, Dom7 1-3-5-b7, Power 1-5-8, Major Pent 1-2-3-5-6-8.' }
      ],
      practice: [
        'Set the Slide Rule to G, C, and Bb and read their Major Scale spellings.',
        'Play Major Diatonic Scale in 3 keys using the 2-no-shift + 1-shift fingerings.',
        'Run the Slide Rule Spelling Quiz in the Exercises Gym.'
      ],
      quickTools: [
        { tool: 'slide-rule', label: 'Number System on Slide Rule', preset: { key: 'C' } },
        { tool: 'fretboard', label: 'Major Scale Rainbow Neck', preset: { scale: 'major', key: 'G' } }
      ]
    },
    {
      week: 8, module: 'Phase 2: Numbers, Rhythm & Intervals', pages: 'pp. 16–17',
      title: 'Caveman Music Theory',
      tagline: 'Natural harmonics at frets 12, 7, and 5 reveal the 1-5-8 backbone of Western music.',
      teacherNote: 'Touch the string lightly directly over the 12th, 7th, and 5th fret wires (do not press down) to hear the pure harmonic series: 1 (Octave), 5 (Dominant), and 8 (Double Octave).',
      fourWays: {
        think: '1-5-8 breaks into a Perfect 5th (1→5), Perfect 4th (5→8), and Perfect Octave (1→8).',
        read: 'Spot the 1-5-8 shape embedded inside Power Chords, Major Scales, E-Form Major, and A-Form Minor.',
        hear: '2001: A Space Odyssey ("Also Sprach Zarathustra") opens with 1-5-8!',
        speak: 'Play natural harmonics at frets 12, 7, and 5 on every string, then fret the 1-5-8 power shape.'
      },
      concepts: [
        { term: 'Fret 12 / 7 / 5 Harmonics', desc: 'Exact mathematical string divisions (1/2, 1/3, 1/4) produce 1, 5, and 8.' },
        { term: 'Why 5 Is Dominant', desc: 'Present as an overtone in almost every note—drives Circle of 5ths, 1-4-5, and Power Chords.' }
      ],
      practice: [
        'Chime natural harmonics at 12th, 7th, and 5th frets on all 6 strings.',
        'Spot the 1-5-8 triangle inside E-form bar chords and A-form minor bar chords.',
        'Test your ear on Perfect 4th, Perfect 5th, and Octave in the Interval Ear Trainer.'
      ],
      quickTools: [
        { tool: 'fretboard', label: 'See 1-5-8 Inside Major Scale', preset: { scale: 'major', key: 'A' } }
      ]
    },
    {
      week: 9, module: 'Phase 2: Numbers, Rhythm & Intervals', pages: 'pp. 18–19',
      title: 'Notation and Rhythm',
      tagline: 'Written music is a 2-axis graph (Pitch vs. Time); Guitar G-clef vs. Grand Staff vs. Tablature.',
      teacherNote: 'Tablature tells you *where* to put your fingers, not *what* notes or rhythms you are playing. Learning standard G-clef notation (written 1 octave higher than guitar actually sounds) unlocks jazz, classical, and real musicianship.',
      fourWays: {
        think: 'Grand Staff compresses 26 lines into Treble (G Clef) + Bass (F Clef) joined by Middle C.',
        read: 'Decode G-clef open strings (E-A-D-G-B-E), ledger lines, stacked chord notes, and Tab symbols (H, P, S, B/R, PM).',
        hear: 'Hear how open strings sit across the Bass/Treble boundary.',
        speak: 'Play the C Major scale from Tab and from G-clef notation on p. 19.'
      },
      concepts: [
        { term: '2-Axis Musical Graph', desc: 'Vertical axis = Pitch (high/low); Horizontal axis = Time (rhythm).' },
        { term: '1-Octave Transposition', desc: 'Guitar notation on G Clef is written 1 octave higher than sounding pitch to avoid excessive ledger lines.' },
        { term: 'Tablature Articulations', desc: 'H=Hammer-on, P=Pull-off, S=Slide, B/R=Bend & Release, PB=Pre-bend, PM=Palm Mute, X=Muted.' }
      ],
      practice: [
        'Use the Staff ↔ Tab Mapper in the Rhythm & Notation Lab to memorize the 6 open string staff positions.',
        'Sight-read open-position chords G, C, D, Em, Am from stacked notation.',
        'Practice clean hammer-ons, pull-offs, and palm mutes.'
      ],
      quickTools: [
        { tool: 'rhythm', label: 'Staff & Tablature Lab', preset: {} }
      ]
    },
    {
      week: 10, module: 'Phase 2: Numbers, Rhythm & Intervals', pages: 'pp. 20–21',
      title: 'More About Notation',
      tagline: 'All 12 Key Signatures, Time Signatures, Note/Rest Values, Dots, and Ties.',
      teacherNote: 'Key signatures exist to avoid alphabetic redundancy: G Major has F# (not Gb) so every letter A–G appears once! Time signatures tell you how many beats per bar (top) and which note gets 1 beat (bottom).',
      fourWays: {
        think: 'Order of sharps/flats avoids duplicate letters; a Dot adds half the note’s value; a Tie combines durations.',
        read: 'Recognize Common Time (4/4), Cut Time (2/2), Waltz (3/4), and 6/8 beat values.',
        hear: 'Switch the Drum Machine between Rock (4/4) and Waltz (3/4) to feel meter changes.',
        speak: 'Clap and strum quarter, eighth, dotted quarter, and tied rhythms in time.'
      },
      concepts: [
        { term: '12 Key Signatures', desc: 'Sharp keys (G=1#, D=2#, A=3#, E=4#, B=5#, F#=6#, C#=7#) & Flat keys (F=1b..Cb=7b).' },
        { term: 'Enharmonic Keys', desc: 'B/Cb, F#/Gb, and C#/Db sound identical on guitar but spell differently on paper.' },
        { term: 'Beat Denominators', desc: 'Bottom number 4 = quarter gets 1 beat; 2 = half gets 1 beat; 8 = eighth gets 1 beat.' }
      ],
      practice: [
        'Click around the Circle of 4ths/5ths to inspect all 12 Key Signatures & Relative Minors.',
        'Practice dotted-half (3 beats), dotted-quarter (1.5 beats), and tied syncopated strums with the metronome.'
      ],
      quickTools: [
        { tool: 'circle', label: 'All 12 Key Signatures', preset: {} },
        { tool: 'rhythm', label: 'Note/Rest Value Table', preset: {} }
      ]
    },
    {
      week: 11, module: 'Phase 2: Numbers, Rhythm & Intervals', pages: 'pp. 22–23',
      title: 'Silence and The Note',
      tagline: 'Part 1 Review Quiz (29 questions) + Levels 1 & 2 of Pitch Theory: Silence & The Nucleus Note.',
      teacherNote: 'Before diving into Part 2 (Applied Vocabulary), test yourself on Scotty’s 29-question Part 1 checkpoint! Then internalize Level 1 (Silence—the canvas of music) and Level 2 (The Note: Key, Root, "Do", Tonic, 1/8).',
      fourWays: {
        think: 'Key, Root, "Do", Tonic, and 1(8) are 5 names for the exact same Nucleus Note concept.',
        read: 'Identify rests in notation—rests define phrasing just as much as notes.',
        hear: 'Leave intentional silence between phrases when soloing; listen for resolution to the Tonic.',
        speak: 'Complete all 29 questions of the Part 1 Quiz in the Exercises Gym before advancing.'
      },
      concepts: [
        { term: '6 Levels of Pitch Theory', desc: '1) Silence, 2) The Note, 3) Intervals, 4) Scales, 5) Chords, 6) Chord Progressions.' },
        { term: 'Yin-Yang of Silence', desc: 'Without rests and pauses between phrases, music is a featureless wall of sound.' },
        { term: '5 Names for Nucleus Note', desc: 'Key, Root, "Do" (Solfeggio), Tonic (Academic), and 1 / 8 (Number System).' }
      ],
      practice: [
        'Take the full 29-Question Lesson 11 Part 1 Quiz inside the Exercises Gym.',
        'Improvise over a simple drone playing 2-bar phrases followed by 1 full bar of complete silence.'
      ],
      quickTools: [
        { tool: 'rhythm', label: 'Rest Symbols Reference', preset: {} }
      ]
    },
    {
      week: 12, module: 'Phase 2: Numbers, Rhythm & Intervals', pages: 'pp. 24–25',
      title: 'Intervals',
      tagline: 'Level 3 of Pitch Theory: All 13 Simple Intervals, half/whole step formulas, and fretboard shapes.',
      teacherNote: 'Intervals are the single most important concept in music theory. It is NOT what notes you play, it is how far apart they are spaced! Memorize all 13 shapes on p. 25, noting the -B and -BE string shifts.',
      fourWays: {
        think: 'Simple intervals are 1 octave or smaller (0 to 12 half steps); Compound intervals exceed an octave.',
        read: 'Count lines and spaces on a staff to identify the interval’s number name.',
        hear: 'Associate each of the 13 intervals with a famous melody hook and sing them.',
        speak: 'Fret every interval from Unison (0) to Octave (12) on adjacent and skipped strings.'
      },
      concepts: [
        { term: 'Diads & Pitch Distance', desc: '2-note patterns are Diads; the distance between them is an Interval.' },
        { term: 'Middle of the Octave', desc: '6 half steps (3 whole steps) = Diminished 5th / Augmented 4th (Tritone).' },
        { term: 'G–B String Shift (-B/-BE)', desc: 'Any interval crossing between the G and B strings shifts 1 fret higher on the B/high-E side.' }
      ],
      practice: [
        'Play all 13 intervals sequentially from fret 5 on the Low E and A strings using the Interval Reference.',
        'Score 80%+ on the Interval Ear Trainer (Melodic mode) in the Exercises Gym.'
      ],
      quickTools: [
        { tool: 'rhythm', label: '13 Intervals Table & Shapes', preset: { sub: 'intervals' } }
      ]
    },
    {
      week: 13, module: 'Phase 3: Ear Training & Scales', pages: 'pp. 26–27',
      title: 'More About Intervals',
      tagline: 'Major, Minor, Perfect, Augmented, Diminished—plus Inverted Intervals ("Rule of 9").',
      teacherNote: 'Inverted Intervals are a superpower for chord voicings and double stops later: flip the interval upside down, numbers always add to 9, Major ↔ Minor, Augmented ↔ Diminished, and Perfect stays Perfect!',
      fourWays: {
        think: 'Major = in Major Scale; Minor = 1 half step smaller; Perfect = 1-4-5-8; Aug/Dim expand/shrink by 1 half step.',
        read: 'Map all 13 intervals directly inside your Major Diatonic Scale fingerings (p. 26).',
        hear: 'Train both Melodic (sequential) and Harmonic (simultaneous) interval recognition.',
        speak: 'Practice playing an interval and its inversion (e.g., Major 3rd + Minor 6th = Octave).'
      },
      concepts: [
        { term: 'Rule of 9 Inversion', desc: 'M2 ↔ m7, m3 ↔ M6, M3 ↔ m6, P4 ↔ P5, Aug4 ↔ Dim5, Unison ↔ Octave.' },
        { term: 'Harmonic vs Melodic', desc: 'Melodic = 2 notes in sequence (horizontal); Harmonic = 2 notes together (vertical).' }
      ],
      practice: [
        'Drill Harmonic Intervals in the Interval Ear Trainer.',
        'Quiz yourself on Inverted Intervals ("Rule of 9") until responses are instant.'
      ],
      quickTools: [
        { tool: 'rhythm', label: 'Inverted Intervals Mirror', preset: { sub: 'intervals' } },
        { tool: 'fretboard', label: 'Intervals Inside Major Box', preset: { scale: 'major', key: 'C' } }
      ]
    },
    {
      week: 14, module: 'Phase 3: Ear Training & Scales', pages: 'pp. 28–29',
      title: 'The Must-Know Scales',
      tagline: 'Level 4 of Pitch Theory: All 14 Must-Know Scales, formulas, and melodic vs. harmonic thinking.',
      teacherNote: 'Scales are the horizontal ingredient of music (melody and improvised solos). Memorize the 14 Must-Know Scales on p. 29 by their number formulas and Roman numeral chord contexts.',
      fourWays: {
        think: 'Compare scales as alterations to the Major Scale (e.g., Lydian = #4, Mixolydian = b7, Dorian = b3 & b7).',
        read: 'Read scale formulas in boxes and recognize how modes map to Key Signatures.',
        hear: 'Hear the emotional flavor of Major, Minor, Pentatonic, and Symmetrical (Whole Tone / Dim) scales.',
        speak: 'Play Major, Natural Minor, Major/Minor Pentatonic, and Mixolydian cleanly in one position.'
      },
      concepts: [
        { term: '3 Major-Family Scales', desc: 'Major (I), Lydian (#4, IV), Mixolydian (b7, V) all share 1-3-5.' },
        { term: '5 Minor-Family Scales', desc: 'Dorian (ii), Phrygian (iii), Aeolian (vi), Harmonic Minor (nat 7), Melodic Minor (nat 6 & 7).' },
        { term: 'Pentatonics & Symmetrical', desc: 'Major & Minor Pentatonic (5 notes + octave); Whole Tone (+), Diminished (o), Chromatic.' }
      ],
      practice: [
        'Compare all 14 Must-Know Scales on the Color-Coded Fretboard in the key of A.',
        'Complete a 10-question Scale Formula Spelling drill in the Exercises Gym.'
      ],
      quickTools: [
        { tool: 'fretboard', label: 'All 14 Must-Know Scales', preset: { scaleId: 'major', key: 'A' } },
        { tool: 'slide-rule', label: 'Verify Scale Spellings', preset: { key: 'A' } },
        { gymTab: 'scales', label: 'Linear W-W-H Scale Drill', preset: { scaleStage: 'horizontal', horizKey: 'A', horizMode: 'major' } }
      ]
    },
    {
      week: 15, module: 'Phase 3: Ear Training & Scales', pages: 'pp. 30–31',
      title: 'More About Scales',
      tagline: 'The 6-Fret Chromatic Box and Scotty’s Famous Rainbow Color-Coding System.',
      teacherNote: 'Black-and-white scale dots tell you where to press, not what the notes DO. Red(1), Orange(2), Yellow(3), Green(4), Blue(5), Indigo(6), Violet(7) turns your fretboard into a color-coded harmonic GPS!',
      fourWays: {
        think: 'Red=1, Orange=2, Yellow=3, Green=4, Blue=5, Indigo=6, Violet=7. Triads (1-3-5) are Primary Colors!',
        read: 'Notice flat/sharp badges on altered colors (Yellow b3 in Minor, Violet b7 in Mixolydian).',
        hear: 'Sing the degree number ("1-2-b3-4-5...") and picture its rainbow color as you play.',
        speak: 'Master the 6-Fret Chromatic Box orientation with Index & Pinky reaches.'
      },
      concepts: [
        { term: 'Primary Color Triads', desc: 'Red (1), Yellow (3), and Blue (5) immediately reveal the chord backbone inside any scale.' },
        { term: '12 Boxes = Total Neck Freedom', desc: 'Putting the Red Root under different fingers/strings yields 12 movable boxes across the neck.' }
      ],
      practice: [
        'Toggle the Fretboard Lab between "Degree Numbers" and "Color-Only" mode to test color fluency.',
        'Play a C Major scale inside Box 3 (root on 6th string fret 8) using strict 4-finger assignment.'
      ],
      quickTools: [
        { tool: 'fretboard', label: 'Rainbow Color Fretboard', preset: { scaleId: 'major', key: 'C', boxFret: 7 } },
        { tool: 'modes', label: '12 Scale/Mode Boxes (p. 30)', preset: { modeView: 'boxes', modeId: 'major', key: 'C' } },
        { gymTab: 'scales', label: '12-Box Pacer & IQ Drill', preset: { scaleStage: 'boxes', boxKey: 'C', boxNum: 3 } }
      ]
    },
    {
      week: 16, module: 'Phase 3: Ear Training & Scales', pages: 'pp. 32–33',
      title: 'Still More About Scales',
      tagline: 'Every chord has its own scale, embedded chords inside scales, and how each scale family sounds.',
      teacherNote: 'A song with 4 chords is really 4 mini-scales working together! The secret rule: the scale that matches a chord is a scale that has that chord’s `1-3-5` or `1-b3-5` embedded inside it.',
      fourWays: {
        think: 'Separate scale for each chord; Major chords want 1-3-5 scales, Minor chords want 1-b3-5 scales.',
        read: 'Compare Major, Minor, Pentatonic, and Symmetrical scale intervals on p. 33.',
        hear: 'Listen closely to Lydian’s #4, Mixolydian’s b7, Harmonic Minor’s Augmented 2nd, and Whole Tone’s missing 5th.',
        speak: 'Arpeggiate 1-3-5 or 1-b3-5 inside your scale box before running stepwise scalar lines.'
      },
      concepts: [
        { term: 'Embedded Chord Rule', desc: 'Major 1-3-5 embeds in Ionian, Lydian, Mixolydian; Minor 1-b3-5 embeds in Dorian, Phrygian, Aeolian.' },
        { term: 'Why Symmetrical Scales Sound Weird', desc: 'Whole Tone and Diminished lack a Perfect 5th—your ear misses that dominant anchor.' }
      ],
      practice: [
        'Use the Fretboard Lab’s "Highlight Chord Tones (1-3-5)" toggle over Ionian, Mixolydian, and Dorian.',
        'Run the Scale-to-Chord Ear Matching drill in Exercises Gym.'
      ],
      quickTools: [
        { tool: 'fretboard', label: 'Embedded Chord Overlay', preset: { scaleId: 'mixolydian', key: 'G', highlightChord: true } },
        { tool: 'modes', label: '12 Mode Box Charts', preset: { modeView: 'boxes', modeId: 'mixolydian', key: 'G' } }
      ]
    },
    {
      week: 17, module: 'Phase 4: Modes & Minor Keys', pages: 'pp. 34–35',
      title: 'Diatonic Harmony a la Mode',
      tagline: 'Why the same 7 chords appear in thousands of songs, and why "when the chord changes, so must the scale".',
      teacherNote: 'In the Key of G, stacking every other note of G Major gives G, Am, Bm, C, D, Em, and F#dim. You are not just playing "G Major" over all of them—the same 7 notes become 7 different scales depending on which note is acting as Do!',
      fourWays: {
        think: 'Stacking 3rds from G-A-B-C-D-E-F# yields I(G), ii(Am), iii(Bm), IV(C), V(D), vi(Em), vii°(F#dim).',
        read: 'Trace the stacked-thirds diagram on p. 34 or on the Slide Rule Diatonic Harmony table.',
        hear: 'Hear how the exact same scale note feels bright and stable over I, yet tense over ii or V.',
        speak: 'Play G-C-D-Em-Am chord changes and target each chord’s Red-Yellow-Blue triad tones.'
      },
      concepts: [
        { term: 'Diatonic Chord Family', desc: '50–75% of popular songs use only the 7 chords built from a single Major Diatonic Scale.' },
        { term: 'Modes Answer The Paradox', desc: 'Same 7 notes, 7 different tonal centers—switching chords switches the active mode.' }
      ],
      practice: [
        'Use the Slide Rule in Keys of G, C, D, and F to spell all 7 diatonic chords.',
        'Quiz yourself on diatonic Roman numerals ("What is the iii chord in A?") in Exercises Gym.'
      ],
      quickTools: [
        { tool: 'slide-rule', label: 'Key of G Harmonization', preset: { key: 'G', harm: 'major' } }
      ]
    },
    {
      week: 18, module: 'Phase 4: Modes & Minor Keys', pages: 'pp. 36–37',
      title: 'More About Modes',
      tagline: 'The 7 Diatonic Modes in order, their embedded chords, and why it is all about FUNCTION.',
      teacherNote: 'Memorize the 7 modes in exact order: Ionian(I), Dorian(ii), Phrygian(iii), Lydian(IV), Mixolydian(V), Aeolian(vi), Locrian(vii°). Each note shifts numeric function when the chord changes!',
      fourWays: {
        think: 'In G Major: G Ionian, A Dorian, B Phrygian, C Lydian, D Mixolydian, E Aeolian, F# Locrian.',
        read: 'Study the 2-octave modal cascade on pp. 36–37.',
        hear: 'Play a C drone and hear how G Ionian feels resolved on G while C Lydian makes F# shimmer.',
        speak: 'Practice landing on the 3rd (Yellow) and 5th (Blue) of each mode’s embedded chord.'
      },
      concepts: [
        { term: '7 Modes Order', desc: 'I=Ionian(Maj), ii=Dorian(Min), iii=Phrygian(Min), IV=Lydian(Maj), V=Mixolydian(Maj), vi=Aeolian(Min), vii°=Locrian(Dim).' },
        { term: 'Function Over Shapes', desc: 'Dwell on 1, 3, and 5 of the active mode; treat 4 and 6 as passing tension.' }
      ],
      practice: [
        'Recite all 7 modes with their Roman numerals and chord qualities from memory.',
        'Explore all 7 modes of G Major in the Fretboard Lab and notice how the Red root shifts.'
      ],
      quickTools: [
        { tool: 'slide-rule', label: '7 Modes Harmonization', preset: { key: 'G', harm: 'major' } },
        { tool: 'modes', label: 'Mode Alignment & 12 Boxes (pp. 36–38)', preset: { modeView: 'alignment', key: 'G' } },
        { gymTab: 'modes_gym', label: 'Mode Morph & Ear Gym', preset: { modeDrill: 'morph', morphTonic: 'G', morphFromId: 'major', morphToId: 'lydian' } }
      ]
    },
    {
      week: 19, module: 'Phase 4: Modes & Minor Keys', pages: 'pp. 38–39',
      title: 'The Mode Jam Tracks',
      tagline: 'Same finger dots, shifting rainbow colors—and jamming over all 5 Mode Jam Progressions.',
      teacherNote: 'Huge breakthrough on p. 38: Ionian Box 1, Dorian Box 1, and Phrygian Box 1 use the EXACT same physical fret dots! Only the colors (harmonic function) shift. Turn on the built-in Jam Tracks in the bottom bar!',
      fourWays: {
        think: 'Like box numbers share identical fingering across modes; string-to-string redundancy shifts only at G–B.',
        read: 'Follow the 5 Mode Jam Progressions chart (p. 39): I–IV, I–V, I–vi, vi–ii, and 12-Bar Blues.',
        hear: 'Use the Bottom Transport Jam Looper (Key of A) and sing the degree numbers as you improvise.',
        speak: 'Jam over Prog 1 (A–D) switching mental focus from A Ionian to D Lydian in the same neck box.'
      },
      concepts: [
        { term: '7 Scales, 1 Fingering', desc: 'You do not learn 7×12=84 unrelated boxes; the dots stay identical while Red moves to the active chord root.' },
        { term: 'Mode Jam Track Key', desc: 'Prog 1: A→D (Ionian→Lydian); Prog 2: A→E (Ionian→Mixolydian); Prog 3: A→F#m (Ionian→Aeolian); Prog 4: F#m→Bm.' }
      ],
      practice: [
        'Select "Prog 1: I – IV" in Key of A on the bottom Drum/Jam Bar and improvise for 5 minutes.',
        'Switch to "Prog 2: I – V" and emphasize the G natural (b7) when the E chord hits!'
      ],
      quickTools: [
        { tool: 'modes', label: 'Modal Color-Shift Flash Cards (p. 38)', preset: { modeView: 'compare', key: 'A', compareBox: 1, compareSameTonic: false } },
        { tool: 'modes', label: 'All 12 Mode Boxes (Ionian–Locrian)', preset: { modeView: 'boxes', modeId: 'major', key: 'A' } },
        { gymTab: 'modes_gym', label: 'Live Chord-Changes Tracker', preset: { modeDrill: 'jamtracker', jamProg: 'prog1', jamKey: 'A', jamBoxNum: 1 } }
      ]
    },
    {
      week: 20, module: 'Phase 4: Modes & Minor Keys', pages: 'pp. 40–41',
      title: 'Other Scales, Other Modes',
      tagline: 'The 7 Modes of Melodic Minor (especially Lydian b7 & Altered) plus 37 Exotic Scales.',
      teacherNote: 'Every asymmetric scale generates its own modal family. Melodic Minor’s 4th mode (Lydian b7) and 7th mode (Altered) are staples in jazz, fusion, and sophisticated pop modulations.',
      fourWays: {
        think: 'Melodic Minor modes differ from Diatonic modes by just one altered note (e.g., Lydian b7, Mixolydian b13).',
        read: 'Explore the 7 Melodic Minor Modes (p. 40) and Exotic Scales catalog (p. 41).',
        hear: 'Audition Lydian b7, Altered, Hungarian Minor, Double Harmonic, and Hirajoshi on the Fretboard Lab.',
        speak: 'Play Lydian b7 over an A7#11 vamp or Altered over a V7 resolving to minor.'
      },
      concepts: [
        { term: 'Melodic Minor Modes', desc: '1) Melodic Minor, 2) Dorian b9, 3) Lydian #5, 4) Lydian b7, 5) Mixolydian b13, 6) Locrian nat 9, 7) Altered.' },
        { term: 'Exotic Scales Catalog', desc: '37 cultural & symmetric colors including Hirajoshi, Double Harmonic, Persian, and Enigmatic.' }
      ],
      practice: [
        'Audition all 7 Melodic Minor modes in the Fretboard Lab.',
        'Pick 2 Exotic Scales (e.g., Hungarian Minor & Hirajoshi) and compose a 4-bar riff.'
      ],
      quickTools: [
        { tool: 'fretboard', label: 'Melodic Minor & Exotic Explorer', preset: { scale: 'mm4', key: 'A' } }
      ]
    },
    {
      week: 21, module: 'Phase 4: Modes & Minor Keys', pages: 'pp. 42–43',
      title: 'Pentatonic Modes',
      tagline: 'Pentatonics as 5-note simplified Diatonic Modes—and why not to get trapped in 5 notes forever.',
      teacherNote: 'Minor Pentatonic is the 6th mode of Major Pentatonic—same shapes, different Red root! Beware Scotty’s warning: over IV and vii°, pure Major Pentatonic leaves out the Root note itself! Train your ears to control all 7 (and eventually 12) notes.',
      fourWays: {
        think: 'Major Pentatonic (1-2-3-5-6) drops 4 and 7; its 6th mode is Minor Pentatonic (1-b3-4-5-b7).',
        read: 'Inspect which notes each Pentatonic mode omits on p. 43.',
        hear: 'Notice the "open, airy" sound created by the two Augmented 2nd (1.5-step) gaps.',
        speak: 'Play Major Pentatonic and Minor Pentatonic in the same box, shifting emphasis between Root (1) and Relative 6th.'
      },
      concepts: [
        { term: 'Why Pentatonics Work Easily', desc: 'Leaving out 4 and 7 over I removes the tricky half-step tensions—great starting point, limiting if permanent.' },
        { term: 'Goal: Chromatic Control', desc: 'Great players do not avoid notes; they control duration and resolution across all 12 pitches.' }
      ],
      practice: [
        'Compare A Major Pentatonic vs F# Minor Pentatonic in Fretboard Lab.',
        'Practice adding the 4th and 7th gently as passing tones over Prog 3 (A – F#m).'
      ],
      quickTools: [
        { tool: 'fretboard', label: 'Major vs Minor Pentatonic', preset: { scale: 'minor_pentatonic', key: 'A', boxFret: 5 } }
      ]
    },
    {
      week: 22, module: 'Phase 4: Modes & Minor Keys', pages: 'pp. 44–45',
      title: 'Music In Minor Keys',
      tagline: '"Vi Becomes i": Harmonizing Natural Minor, why i-iv-v are all minor, and the i–VII–VI–VII loop.',
      teacherNote: 'If you understand Major Diatonic Harmony, you already know 90% of Minor Keys! Six becomes One (`Vi becomes i`). Notice how in A Minor, Am (i), G (VII), and F (VI) descend by whole steps!',
      fourWays: {
        think: 'Natural Minor (Aeolian) harmony: i(m), ii°(dim), III(Maj), iv(m), v(m), VI(Maj), VII(Maj).',
        read: 'Read the second set of Roman Numerals on Scotty’s Slide Rule (Minor Key mode).',
        hear: 'Train your ear to identify the "Home Chord" (Minor = sad/melancholic vs Major = bright).',
        speak: 'Strum the classic Am – G – F – G – Am descending minor progression and solo with A Aeolian.'
      },
      concepts: [
        { term: 'Relative Minor', desc: 'Rooted on the 6th degree of Major (C Major ↔ A Minor); shares the exact same key signature.' },
        { term: 'i – iv – v Are All Minor', desc: 'Because vi–ii–iii in Major has the exact same spacing as I–IV–V!' }
      ],
      practice: [
        'Flip the Slide Rule Harmonization selector to "Natural Minor" in Key of A and Key of E.',
        'Jam over Prog 4 (vi – ii) in the Jam Looper thinking in Minor Key (`i – iv`).'
      ],
      quickTools: [
        { tool: 'slide-rule', label: 'Natural Minor Slide Rule', preset: { key: 'A', harm: 'natural_minor' } },
        { tool: 'circle', label: 'Relative Minor Ring', preset: {} }
      ]
    },
    {
      week: 23, module: 'Phase 4: Modes & Minor Keys', pages: 'pp. 46–47',
      title: 'Modal Music & Harmonic Minor',
      tagline: 'Why Harmonic Minor raises b7→7 to create a Major V chord—plus Dorian & Mixolydian Modal songs.',
      teacherNote: 'Two huge concepts in one lesson! 1) Raising b7 to 7 in Harmonic Minor turns the v minor chord into a strong Major V chord pulling back to i. 2) True Modal songs like `Em–A` (E Dorian) or `D–C–G–D` (D Mixolydian) center on a mode rather than Ionian or Aeolian!',
      fourWays: {
        think: 'Harmonic Minor = `1-2-b3-4-5-b6-7`; Dorian songs feature minor i + Major IV (`Em–A`); Mixolydian features Major I + bVII (`D–C–G`).',
        read: 'Compare Natural Minor, Harmonic Minor, Dorian, and Mixolydian Harmonization charts.',
        hear: 'Hear the strong harmonic pull of `E7 → Am` (Harmonic Minor V) vs `Em7 → Am` (Natural Minor v).',
        speak: 'Play `Em – A` using E Dorian and `D – C – G – D` using D Mixolydian.'
      },
      concepts: [
        { term: 'Harmonic Minor Purpose', desc: 'Raises b7 to 7 so the 5th mode’s b3 becomes a Major 3rd—converting v minor into V Major.' },
        { term: 'Key Detective Method', desc: 'Ask which chord feels like HOME, then check which Major parent scale contains all the chords.' }
      ],
      practice: [
        'Test Harmonic Minor, Dorian, and Mixolydian harmonizations on the Slide Rule.',
        'Strum `D – C – G – D` and solo over D with D Mixolydian on the Rainbow Fretboard.'
      ],
      quickTools: [
        { tool: 'slide-rule', label: 'Harmonic Minor / Dorian / Mixo', preset: { key: 'E', harm: 'dorian' } },
        { tool: 'fretboard', label: 'D Mixolydian Neck', preset: { scale: 'mixolydian', key: 'D' } }
      ]
    },
    {
      week: 24, module: 'Phase 5: Blues, Triads & Voicings', pages: 'pp. 48–49',
      title: "Playin' The Blues",
      tagline: 'Why Blues blurs Major & Minor with the "Blues 3rd" (b3 over Major), b7, and Boxes 8–5–3.',
      teacherNote: 'In Blues, you play Minor Pentatonic (`1-b3-4-5-b7`) over Major / Dominant 7 chords! That clash between the chord’s Major 3rd and your scale’s b3 (the "Blues 3rd") plus #4 and b7 creates that gritty, soulful edge.',
      fourWays: {
        think: 'AUG Blues Scale: `1 - b3 - (3) - 4 - #4 - 5 - b7 - (7) - 8`. Note the 4th and 5th modes over IV and V!',
        read: 'See how Boxes 8, 5, and 3 interconnect horizontally across frets 3–10 in Key of A (p. 49).',
        hear: 'Listen to how curling/bending b3 slightly up toward 3 sounds unmistakably bluesey.',
        speak: 'Connect Box 8 → Box 5 → Box 3 smoothly with slides over a 12-Bar Blues track.'
      },
      concepts: [
        { term: 'Blues 3rd & Blue Notes', desc: 'Playing b3 against a Major chord (plus #4 and b7) bends conventional diatonic rules.' },
        { term: 'Box 5 + Box 8 + Box 3', desc: 'Box 5 (root on 6th string) sits right between Box 8 below and Box 3 above.' }
      ],
      practice: [
        'Start Prog 5 (12-Bar Blues Shuffle in A) on the bottom Jam Bar.',
        'Open the Fretboard Lab to "AUG Blues Scale" in Key of A and link Boxes 8, 5, and 3.'
      ],
      quickTools: [
        { tool: 'fretboard', label: 'Blues Boxes 8-5-3 Lab', preset: { scale: 'blues_aug', key: 'A', boxFret: 5 } }
      ]
    },
    {
      week: 25, module: 'Phase 5: Blues, Triads & Voicings', pages: 'pp. 50–51',
      title: 'Blues Jam with Dan Lawson',
      tagline: '12-Bar Blues Shuffle rhythm tab, Dominant 7/9/13 chords, and Box 5 Bend Targets.',
      teacherNote: 'Look closely at p. 51: Dan Lawson’s classic licks live right inside Box 5 using targeted bends (bending b3 up to Major 3rd, bending 4 up to Unison 5th, bending b7 up to Unison Octave)!',
      fourWays: {
        think: '12-Bar Blues = 4 bars I7, 2 bars IV7, 2 bars I7, 1 bar V7, 1 bar IV7, 1 bar I7, 1 bar V7.',
        read: 'Read the 5th-to-6th Blues Shuffle tab (p. 50) and Dom7/9/13 chord diagrams.',
        hear: 'Hear the call-and-response between the shuffle rhythm and Box 5 bent licks.',
        speak: 'Practice the A7–D7–E7 shuffle at 95 BPM (Blues Shuffle groove) and nail Box 5 bends to pitch.'
      },
      concepts: [
        { term: '5th-to-6th Blues Shuffle', desc: 'Alternate `1-5` and `1-6` on low strings (`0-2` to `0-4` in A/D/E) with a swung triplet pulse.' },
        { term: 'Box 5 Bend Targets', desc: 'Bend b3→Blues 3rd, 4→Unison 5th, and b7→Unison Octave cleanly in tune.' }
      ],
      practice: [
        'Switch the bottom Drum Machine to "Blues Shuffle (12/8)" + "Prog 5: 12-Bar Blues Shuffle".',
        'Practice Dominant 7 (E/A/C forms), C9, and A13 voicings from the Chord Lab.'
      ],
      quickTools: [
        { tool: 'chords', label: 'Blues 7, 9 & 13 Voicings', preset: { sub: 'formulas' } },
        { tool: 'fretboard', label: 'Box 5 Blues Targets (A)', preset: { scale: 'blues_aug', key: 'A', boxFret: 5 } }
      ]
    },
    {
      week: 26, module: 'Phase 5: Blues, Triads & Voicings', pages: 'pp. 52–53',
      title: 'Triads',
      tagline: 'Level 5 of Pitch Theory: Tertian vs. Quartal harmony, Unequal vs. Equal Interval Triads.',
      teacherNote: 'Every 3-note triad stacks 3rds! Major (`M3+m3`) and Minor (`m3+M3`) have unequal spacing so one note clearly feels like Root. Augmented (`M3+M3`) and Diminished (`m3+m3`) are symmetrical—any note can act as root, making them killer pivot chords!',
      fourWays: {
        think: '4 Triad Types: Major (1-3-5), Minor (1-b3-5), Augmented (1-3-#5), Diminished (1-b3-b5).',
        read: 'Distinguish Half-Diminished (`m7b5 = 1-b3-b5-b7`) from Full Diminished (`dim7 = 1-b3-b5-bb7`).',
        hear: 'Compare Unequal (grounded Major/Minor) vs Equal (floating Aug / tense Dim) triads.',
        speak: 'Play all 4 triad types in C on strings 3-2-1 and add the 6th for C6 / Cm6.'
      },
      concepts: [
        { term: 'Tertian vs Quartal', desc: 'Pop/Rock chords stack 3rds (Tertian); modern jazz also stacks 4ths (Quartal).' },
        { term: 'Equal Interval Symmetry', desc: 'Aug = all Major 3rds; Dim = all Minor 3rds. No Perfect 5th means ambiguous root!' }
      ],
      practice: [
        'Run the Triad Inversion & Arpeggio Picking drill in the Exercises Gym.',
        'Play C, Cm, Caug, and Cdim back-to-back on the D-G-B and G-B-E string sets.'
      ],
      quickTools: [
        { tool: 'chords', label: 'Triad Inversions & Formulas', preset: { sub: 'triads' } }
      ]
    },
    {
      week: 27, module: 'Phase 5: Blues, Triads & Voicings', pages: 'pp. 54–55',
      title: 'Chords (The 38-Formula Code)',
      tagline: 'Why "7" means b7, Suspensions (sus2/sus4), Extended Chords (9, 11, 13), and all 38 Formulas.',
      teacherNote: 'Read p. 54 carefully—this clears up years of confusion: plain `7` means `b7` (Dominant 7), `maj7` spells out `7`, `sus` replaces the 3rd, and `11` usually drops the 3rd because it clashes a half-step away!',
      fourWays: {
        think: 'Decode any chord symbol on p. 55 by stacking extensions (`9=2`, `11=4`, `13=6`) onto a triad + 7th.',
        read: 'Differentiate `Cadd9 (1-3-5-9)` from `C9 (1-3-5-b7-9)` and `Cm7b5` from `Cdim7`.',
        hear: 'Hear Sus4 resolve to Major ("Ah-men") and feel the polychord shimmer of 11ths & 13ths.',
        speak: 'Build and audition all 38 chord formulas in C, G, and A in the Chords Lab.'
      },
      concepts: [
        { term: 'The "7" Exception', desc: 'C7 = 1-3-5-b7 (Dominant, belongs on V); Cmaj7 = 1-3-5-7; Cm7 = 1-b3-5-b7; Cm(maj7) = 1-b3-5-7.' },
        { term: 'Suspended Chords', desc: 'sus2 (1-2-5) and sus4 (1-4-5) replace the 3rd entirely—creating unresolved tension.' },
        { term: 'Extended Chords', desc: '9, 11, and 13 imply the b7 underneath unless written `add9` or `maj9`.' }
      ],
      practice: [
        'Browse all 38 Chord Formulas in the Chords Lab and click "Strum" vs "Arpeggiate".',
        'Score 10/10 on Chord Formula Spelling in the Exercises Gym.'
      ],
      quickTools: [
        { tool: 'chords', label: 'All 38 Chord Formulas', preset: { sub: 'formulas' } },
        { tool: 'slide-rule', label: 'Chord Speller on Slide Rule', preset: { key: 'C' } }
      ]
    },
    {
      week: 28, module: 'Phase 5: Blues, Triads & Voicings', pages: 'pp. 56–57',
      title: 'Chord Voicing',
      tagline: 'Closed vs. Open Voicings (6ths as inverted 3rds), Inversions, Slash Chords, and Neck Triads.',
      teacherNote: 'A chord has one formula, but dozens of voicings! Page 57 shows how the 5 CAGED forms connect up the neck AND slice down into compact 3-string Root, 1st, and 2nd Inversion triads and Open Voicings.',
      fourWays: {
        think: 'Root Pos (1 lowest), 1st Inv (3 lowest), 2nd Inv (5 lowest), 3rd Inv (7 lowest). Slash chords (`C/G`) show the bass note.',
        read: 'Read p. 57’s vertical CAGED chain alongside the horizontal Triad Inversions and Open Voicings.',
        hear: 'Compare Closed (tight 3rds) vs Open (wide 6ths = inverted 3rds) voicings.',
        speak: 'Play Major & Minor Triad Inversions (Root → 1st → 2nd) up strings 1-2-3 and 2-3-4.'
      },
      concepts: [
        { term: 'Closed vs Open Voicing', desc: 'Closed keeps notes within an octave; Open spreads notes wide using 6ths (inverted 3rds).' },
        { term: 'Slash Chords', desc: '`C/E` = C Major with E (3rd) in bass (1st inversion); `C/G` = 2nd inversion.' }
      ],
      practice: [
        'Practice Major and Minor Triad Inversions across the neck in the Chords Lab.',
        'Play a I–IV–V–I progression (C–F–G–C) staying within frets 3–7 using only Triad Inversions!'
      ],
      quickTools: [
        { tool: 'chords', label: 'CAGED + Triads + Open Voicings', preset: { sub: 'triads' } }
      ]
    },
    {
      week: 29, module: 'Phase 5: Blues, Triads & Voicings', pages: 'pp. 58–59',
      title: 'More About Chord Voicing & 4-Part Harmony',
      tagline: 'Sacrificing the 5th, Arpeggios (2 notes per string), Altered Tunings, and Smooth Voice Leading.',
      teacherNote: 'Look at p. 58’s Arpeggio revelation: when strumming chords you can only play 1 note per string, so you skip notes; when playing ARPEGGIOS sequentially, you can play TWO notes per string (like both 3 and 5 on the A string)!',
      fourWays: {
        think: '4-Part Harmony (Bass, Tenor, Alto, Soprano) obeys Doubling, Spacing, Crossing, and Contrary/Oblique Motion.',
        read: 'Compare Bar Chord Fingering vs Arpeggio Fingering on p. 58.',
        hear: 'Notice how keeping common tones (Oblique motion) and moving voices by step makes chord changes effortless.',
        speak: 'Arpeggiate an E-form Major & Minor chord using 2-notes-per-string arpeggio fingerings.'
      },
      concepts: [
        { term: 'Why You Can Drop The 5th', desc: 'The 5th is such a strong natural overtone that your ear imagines it in complex 9th/13th voicings.' },
        { term: '4 Types of Voice Motion', desc: 'Similar (same dir, diff interval), Parallel (same interval), Oblique (one stays), Contrary (opposite).' }
      ],
      practice: [
        'Compare Bar Chord vs Arpeggio fingering on the E-form Major shape.',
        'Trace the common tones in `C (C Form) → F (E Form) → Am (A Form) → G (G Form)` on p. 59.'
      ],
      quickTools: [
        { tool: 'chords', label: 'Bar vs Arpeggio & Voice Leading', preset: { sub: 'triads' } }
      ]
    },
    {
      week: 30, module: 'Phase 6: Progressions, Modulation & Mastery', pages: 'pp. 60–61',
      title: 'Chord Progressions',
      tagline: 'Level 6 of Pitch Theory: Side-by-side synthesis of all 6 Harmonizations + Power Chord context.',
      teacherNote: 'This lesson zooms out to show the entire harmonic landscape on two pages: Major, Natural Minor, Harmonic Minor, Dorian, Mixolydian, and Blues Harmonization—plus how Power Chords in Rock/Punk imply Major or Minor from melody and placement.',
      fourWays: {
        think: 'Compare all 6 Harmonization systems and recognize which scale each chord demands.',
        read: 'Use the Slide Rule’s 5 Harmonization presets side-by-side.',
        hear: 'Hear the difference between `I–IV–V` (Major), `i–iv–v` (Nat Minor), `i–iv–V` (Harm Minor), and `i–IV` (Dorian).',
        speak: 'Analyze 3 songs you know and classify which Harmonization each one uses.'
      },
      concepts: [
        { term: '6 Popular Harmonizations', desc: 'Major Key, Natural Minor, Harmonic Minor, Dorian, Mixolydian, and Blues Harmony.' },
        { term: 'Implied Power Chords', desc: 'A C5 → A5 progression implies I → vi in C Major through harmonic context and vocal 3rds.' }
      ],
      practice: [
        'Cycle through all Harmonizations on the Slide Rule in Key of A and Key of C.',
        'Complete a Progression Analysis drill in the Exercises Gym.'
      ],
      quickTools: [
        { tool: 'slide-rule', label: 'All Harmonizations on Slide Rule', preset: { key: 'C', harm: 'major' } }
      ]
    },
    {
      week: 31, module: 'Phase 6: Progressions, Modulation & Mastery', pages: 'pp. 62–63',
      title: 'Modulation & Substitution',
      tagline: 'Pivot-chord key changes, Closely Related Keys, Diminished bridges, and Chord Synonyms (`Am7 ↔ C6`).',
      teacherNote: 'Great songwriting often steps outside one key! Closely related keys sit next to each other on the Circle of 5ths and share pivot chords (`C` is `I` in C, `IV` in G, `V` in F, `III` in Am). And `Am7` (`A-C-E-G`) shares the exact same notes as `C6` (`C-E-G-A`)!',
      fourWays: {
        think: '3 Modulation paths: Common/Pivot Chords, Transpositional (up half/whole step), and Diminished Symmetrical Pivots.',
        read: 'Study the Pivot-Chord Map (p. 62) and "Chords Sharing Notes with C Major" (p. 63).',
        hear: 'Hear how `C → F → Bb → Eb` modulates smoothly around the Circle of 4ths.',
        speak: 'Swap `C6` for `Am7` in a progression and insert secondary chords (`ii, iii, vi`) between `I–IV–V`.'
      },
      concepts: [
        { term: 'Pivot Chords', desc: 'Keys sharing 5–7 notes (e.g., C shares chords with Am, F, Dm, G, Em, Bb, Gm, D) pivot seamlessly.' },
        { term: '2 Types of Substitution', desc: '1) Chord Synonyms (`Am7 ↔ C6`), 2) Inserting secondary/passing/diminished/altered chords.' }
      ],
      practice: [
        'Explore Closely Related Keys & Pivot Chords inside the Circle of 4ths/5ths Lab.',
        'Practice a Circle of 4ths modulation (`C → F → Bb → Eb`) using smooth CAGED voicings.'
      ],
      quickTools: [
        { tool: 'circle', label: 'Circle of 5ths & Pivot Keys', preset: {} }
      ]
    },
    {
      week: 32, module: 'Phase 6: Progressions, Modulation & Mastery', pages: 'pp. 64–65',
      title: 'And In The End (Final Exam)',
      tagline: 'The complete Circle of 4ths & 5ths, analyzing songs for life, and the 48-Question Final Exam.',
      teacherNote: 'Congratulations on reaching Week 32! Remember Scotty’s parting advice: don’t just PLAY songs—take a minute to ANALYZE them. Music theory is largely useless without ear training, so keep practicing with drums and your ears every day. Keep on rockin’!',
      fourWays: {
        think: 'Clockwise = Circle of 5ths (each new sharp is the 7th degree); Counterclockwise = Circle of 4ths (each new flat is the 4th).',
        read: 'Memorize the complete Circle of 4ths/5ths with Major keys, Relative Minors, and Key Signatures (p. 64).',
        hear: 'Apply ear training to transcribe melodies and chord changes directly from recordings.',
        speak: 'Pass the 48-Question AUG Final Exam in the Exercises Gym!'
      },
      concepts: [
        { term: 'Circle of 5ths vs 4ths', desc: 'Clockwise adds 1 sharp per 5th (7th degree); Counterclockwise adds 1 flat per 4th (4th degree).' },
        { term: 'Lifelong Roadmap', desc: 'Analyze every song you learn: Key → Harmonization → Chords/Forms → Scale/Mode per chord.' }
      ],
      practice: [
        'Complete all 5 sections of the 48-Question AUG Final Exam in the Exercises Gym.',
        'Pick one new song, identify its key, Roman numerals, and modulations from scratch without tabs!'
      ],
      quickTools: [
        { tool: 'circle', label: 'Complete Circle of 4ths/5ths', preset: {} }
      ]
    }
  ];

  // Exact Lesson 11 Part 1 Quiz (29 Questions from Handbook p. 22)
  const LESSON_11_QUIZ = [
    { q: 'Why do so few people stick with their instrument through their whole lives?', a: 'They fail to get the SATISFACTION they expected because they lack information in the right order.' },
    { q: 'What 2 things do ya’ gotta’ do to become a REAL PLAYER?', a: '1) Get to the end of the song! 2) Stop, record yourself, and ask "How did I do?"' },
    { q: 'What are the 6 MAIN AREAS of MUSIC?', a: 'Pitch, Rhythm, Timbre, Dynamics, Technique, and Notation.' },
    { q: 'What is PITCH?', a: 'High/low notes (frequency = speed of vibration of the string).' },
    { q: 'How is TIMBRE different than PITCH?', a: 'Pitch is the frequency/note played; Timbre is tone quality / sound character (EQ, distortion, instrument).' },
    { q: 'How many NOTES are there in our system of PITCH?', a: '12 chromatic notes (A through G plus 5 sharps/flats).' },
    { q: 'How many TYPES of PITCH PATTERNS can you name?', a: 'About 50 patterns across Intervals (13), Scales (14), Chords (20+), plus Modes, Progressions, Arpeggios, Melodies, Riffs.' },
    { q: 'What are the 4 WAYS TO KNOW EACH PITCH PATTERN?', a: 'THINK (Theory/Concepts), READ (Notation), HEAR (Ear Training), SPEAK (Finger Patterns).' },
    { q: 'What is EAR TRAINING and why is it so IMPORTANT?', a: 'Training to recognize and sing all pitch patterns by sound—essential to improvise or compose.' },
    { q: 'What are the NAMES of your STRINGS and why is your guitar TUNED that way?', a: 'E-A-D-G-B-E (low to high). Tuned 4 notes apart (except G–B = 3) because you have 4 fingers!' },
    { q: 'What is a CHROMATIC SCALE and how do you play them ANYWHERE on the neck?', a: 'All 12 notes in half-step sequence; play 4 frets per string + open/5th fret shifts across the neck.' },
    { q: 'How many FRETS on each string does it actually require to play CHROMATICALLY?', a: '5 frets per string (4 fingers + 1 shift fret, except G-to-B which needs 4).' },
    { q: 'How do INDEX SHIFTS and PINKY SHIFTS work?', a: 'Ascending: reach 1 fret further with Index on the next string then scoot back. Descending: reach 1 fret back with Pinky then scoot.' },
    { q: 'What is a CHORD and how many TYPES of chords are there?', a: 'Multiple notes played simultaneously; ~50 types in Western music (Major, Minor, 6, 7, 9, 11, 13, Aug, Dim, Sus).' },
    { q: 'How many MINOR CHORDS are there and how many ways are there to play one?', a: '12 minor chords (1 per key), and 5 basic finger forms (E, A, D, G, C) to play each one.' },
    { q: 'What does the bar in a BAR CHORD do?', a: 'Replaces the open strings (nut) so the entire finger shape becomes movable to any key.' },
    { q: 'How important is it to own a DRUM MACHINE?', a: 'Essential! All music has rhythm—practicing without a mechanical timekeeper wastes time.' },
    { q: 'How do you use STRUMMING PATTERNS to learn to SWITCH chords more quickly?', a: 'Practice chord pairs non-stop with drums, progressively doubling strumming rate (`1 Down` -> `Double Time`) to halve the Bail time.' },
    { q: 'Why is the NUMBER SYSTEM easier than the letters when "spelling" pitch patterns?', a: 'It treats music as 1 universal key instead of 12 separate alphabetical variations.' },
    { q: 'What are the NUMBER and INTERVAL patterns for a CHROMATIC SCALE?', a: 'Numbers 1 through 8 with all sharps/flats, separated by 12 consecutive HALF STEPS.' },
    { q: 'What are the NUMBER and INTERVAL patterns for a MAJOR DIATONIC SCALE?', a: '1-2-3-4-5-6-7-8; Whole-Whole-Half-Whole-Whole-Whole-Half (half steps at 3–4 and 7–8).' },
    { q: 'How are MAJOR and MINOR CHORDS spelled and how do they DIFFER?', a: 'Major = 1-3-5; Minor = 1-b3-5. The flatted 3rd makes Minor sound sad.' },
    { q: 'How many ways can you play a MAJOR SCALE on your guitar?', a: '12 box fingerings within the 6-fret chromatic orientation (plus single-string/slide variations).' },
    { q: 'What are the 3 MOST IMPORTANT NOTES in music and how far apart are they?', a: '1, 5, and 8 (Harmonics at 12th, 7th, 5th frets). 1→5 is a Perfect 5th; 5→8 is a Perfect 4th; 1→8 is an Octave.' },
    { q: 'In NOTATION, what areas of music do the 2 axes of the musical GRAPH represent?', a: 'Vertical axis = Pitch; Horizontal axis = Time / Rhythm.' },
    { q: 'How do you notate SHARPS and FLATS and how do KEY SIGNATURES work?', a: 'Accidentals (#, b, natural) before notes, or a Key Signature at the start of the staff telling which notes are always sharp/flat in that key.' },
    { q: 'How does GUITAR NOTATION differ from standard GRAND STAFF notation?', a: 'Guitar uses only the Treble (G) Clef and is written 1 OCTAVE HIGHER than it actually sounds.' },
    { q: 'How do TIME SIGNATURES work and how do they affect note DURATIONS?', a: 'Top number = beats per measure; Bottom number = note symbol worth 1 beat (4=quarter, 2=half, 8=eighth).' },
    { q: 'What is the most COMMON TIME SIGNATURE?', a: '4/4 (Common Time).' }
  ];

  // Exact Lesson 32 Final Exam (48 Questions across 5 Categories from Handbook p. 65)
  const FINAL_EXAM = [
    // Silence & The Note
    { cat: 'Silence & The Note', week: 11, q: 'Why is silence so important in music?', a: 'It is the canvas/yin-yang contrast (rests and pauses between phrases) that gives notes meaning.' },
    { cat: 'Silence & The Note', week: 11, q: 'How many different names can you recite for the "Nucleus Note"?', a: '5: Key, Root, "Do", Tonic, and 1 (or 8).' },
    // Intervals
    { cat: 'Intervals', week: 12, q: 'What are the 13 simple intervals and how large are they all?', a: 'Unison (0), m2 (1), M2 (2), m3 (3), M3 (4), P4 (5), Dim5/Aug4 (6), P5 (7), m6 (8), M6 (9), m7 (10), M7 (11), Octave (12 half steps).' },
    { cat: 'Intervals', week: 12, q: 'Can you finger all 13 intervals anywhere on the neck? Which have 2 fingerings?', a: 'Check p. 25: Crossing G–B shifts 1 fret higher; larger intervals have both 2-string and 3-string fingerings.' },
    { cat: 'Intervals', week: 13, q: 'Do you understand the difference between Major and Minor intervals?', a: 'Go up a Major interval from 1 and you land in the Major Scale; Minor is 1 half step smaller.' },
    { cat: 'Intervals', week: 13, q: 'How about Perfect, Augmented and Diminished intervals?', a: 'Perfect = 1, 4, 5, 8. Expanding Perfect/Major by 1 half step = Augmented; shrinking Perfect/Minor = Diminished.' },
    { cat: 'Intervals', week: 13, q: 'What is a Melody? What is Harmony? So what are Melodic and Harmonic intervals?', a: 'Melody = linear sequence (horizontal); Harmony = simultaneous notes (vertical). Melodic = sequential; Harmonic = simultaneous.' },
    { cat: 'Intervals', week: 13, q: 'What’s an inverted Major 3rd? What’s an inverted Perfect 4th?', a: 'Rule of 9 + flip-flop: inverted Major 3rd = Minor 6th; inverted Perfect 4th = Perfect 5th.' },
    // Scales, Modes & Harmonization
    { cat: 'Scales, Modes & Harmonization', week: 14, q: 'Can you name and spell all 14 of the Must-Know Scales? How does Aeolian go? Mixolydian?', a: 'Aeolian = 1-2-b3-4-5-b6-b7-8; Mixolydian = 1-2-3-4-5-6-b7-8 (plus all 14 on p. 29).' },
    { cat: 'Scales, Modes & Harmonization', week: 14, q: 'Can you name the 3 Symmetrical scales on the list?', a: 'Chromatic (half steps), Whole Tone (whole steps), and Diminished (W-H-W-H).' },
    { cat: 'Scales, Modes & Harmonization', week: 16, q: 'How do you know which scales are Major and which are Minor? What about Diminished?', a: 'Major scales contain 1-3-5; Minor scales contain 1-b3-5; Diminished/Locrian have b3 and b5 (no P5).' },
    { cat: 'Scales, Modes & Harmonization', week: 17, q: 'What is Harmonization and what does it have to do with composition and improvisation?', a: 'Building chords from each degree of a scale—explains which chords belong together and which mode fits each chord.' },
    { cat: 'Scales, Modes & Harmonization', week: 18, q: 'What is a Mode? Are modes and scales the same?', a: 'A Mode is a scale produced by starting a parent scale on a different degree (shifting interval spacing & tonal center).' },
    { cat: 'Scales, Modes & Harmonization', week: 18, q: 'Recite the 7 Diatonic Modes in order and spell them. Which number triads are minor?', a: 'Ionian(I), Dorian(ii), Phrygian(iii), Lydian(IV), Mixolydian(V), Aeolian(vi), Locrian(vii°). Minor triads = ii, iii, vi.' },
    { cat: 'Scales, Modes & Harmonization', week: 19, q: 'If all 7 modes have the same notes, why view them as separate scales?', a: 'FUNCTION! Each note changes numeric role (e.g., 3rd vs 4th) as the underlying chord changes.' },
    { cat: 'Scales, Modes & Harmonization', week: 20, q: 'What other scales generate meaningful systems of modes? Do Pentatonics have modes?', a: 'Melodic Minor (7 modes including Lydian b7 & Altered) and Pentatonic Scales (5 modes).' },
    { cat: 'Scales, Modes & Harmonization', week: 22, q: 'The concept of Minor Keys can basically be summed up in 3 words. What are they?', a: 'Vi BECOMES i (Six becomes One — Relative Minor).' },
    { cat: 'Scales, Modes & Harmonization', week: 22, q: 'Recite the majorness/minorness of triads in a Natural Minor Harmonization.', a: 'i minor, ii° dim, III Major, iv minor, v minor, VI Major, VII Major.' },
    { cat: 'Scales, Modes & Harmonization', week: 23, q: 'How does Harmonic Minor differ from Natural Minor and why is it so significant?', a: 'Raises b7 to 7, turning the v minor chord into a strong Major V chord!' },
    { cat: 'Scales, Modes & Harmonization', week: 23, q: 'How does Modal Music differ from Major and Minor key music?', a: 'Uses a mode other than Ionian or Aeolian (usually Dorian or Mixolydian) as the Home Chord / tonal center.' },
    { cat: 'Scales, Modes & Harmonization', week: 24, q: 'How is Blues Harmony different from Diatonic Harmony? What is a Blue Note?', a: 'Allows Minor Pentatonic / b3 ("Blues 3rd"), #4, and b7 over Major / Dominant 7 chords.' },
    // Chords & Harmony
    { cat: 'Chords & Harmony', week: 26, q: 'What is Tertian Harmony? What is Quartal Harmony?', a: 'Tertian stacks 3rds (most Pop/Rock chords); Quartal stacks 4ths (Modern Jazz).' },
    { cat: 'Chords & Harmony', week: 26, q: 'Recite the spelling and interval sequence for each of the 4 types of Triads.', a: 'Maj: 1-3-5 (M3+m3); Min: 1-b3-5 (m3+M3); Aug: 1-3-#5 (M3+M3); Dim: 1-b3-b5 (m3+m3).' },
    { cat: 'Chords & Harmony', week: 26, q: 'Which are the Symmetrical Triads and what special properties do they have?', a: 'Augmented and Diminished—equal intervals mean any note can act as Root, ideal for pivot modulations.' },
    { cat: 'Chords & Harmony', week: 27, q: 'What do you have to remember about Dominant 7 chords vs Major 7 chords?', a: 'Plain "7" means b7 (`1-3-5-b7`); Major 7 (`maj7`) keeps natural 7 (`1-3-5-7`).' },
    { cat: 'Chords & Harmony', week: 27, q: 'What is a Suspended chord? What is an Extended Dominant chord?', a: 'Sus replaces the 3rd with 2 or 4 (`1-2-5` / `1-4-5`). Extended Dominants stack 9, 11, or 13 onto `1-3-5-b7`.' },
    { cat: 'Chords & Harmony', week: 27, q: 'How is a Diminished 7 spelled vs Half-Diminished (m7b5)?', a: 'Full Dim7 = `1-b3-b5-bb7(6)`; Half-Dim (m7b5) = `1-b3-b5-b7`.' },
    { cat: 'Chords & Harmony', week: 28, q: 'How many inversions does a Dominant 7 chord have?', a: 'Root Position (1-3-5-b7) + 3 Inversions: 1st (3 lowest), 2nd (5 lowest), 3rd (b7 lowest).' },
    { cat: 'Chords & Harmony', week: 28, q: 'Difference between Closed Voicing and Open Voicing? What is a Slash Chord?', a: 'Closed uses tight 3rds; Open spreads notes wide (6ths as inverted 3rds). Slash chord specifies bass note (`C/G`).' },
    { cat: 'Chords & Harmony', week: 29, q: 'Explain 4-Part Harmony, Voice Leading, and the 4 Rules of Motion.', a: 'Bass/Tenor/Alto/Soprano voices guided smoothly (Doubling, Spacing, Crossing; Similar, Parallel, Oblique, Contrary motion).' },
    // Chord Progressions
    { cat: 'Chord Progressions', week: 30, q: 'How many Harmonizations can you recite?', a: '6: Major Key, Natural Minor, Harmonic Minor, Dorian, Mixolydian, and Blues.' },
    { cat: 'Chord Progressions', week: 31, q: 'What is Modulation and what are the different types?', a: 'Changing key mid-song via Common/Pivot Chords, Transposition, Partial/Note shifts, or Diminished pivots.' },
    { cat: 'Chord Progressions', week: 31, q: 'What keys share chords with Key of F? What is the Relative Minor of F Major?', a: 'Closely related keys around F on Circle of 5ths: C, Bb, Dm, Gm, Am (Relative Minor of F = D Minor).' },
    { cat: 'Chord Progressions', week: 31, q: 'What is Substitution? Describe the 2 basic types.', a: '1) Chord Synonyms sharing notes (e.g., `Am7 ↔ C6`), 2) Inserting secondary, passing, or altered dominant chords.' }
  ];

  AUG.curriculum = {
    LESSONS,
    LESSON_11_QUIZ,
    FINAL_EXAM
  };
})();
