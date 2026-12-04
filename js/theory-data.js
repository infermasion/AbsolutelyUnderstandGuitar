(function () {
  const AUG = (window.AUG = window.AUG || {});

  const CHROMATIC_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const CHROMATIC_FLAT  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const DISPLAY_DUAL    = ['C', 'C#/Db', 'D', 'D#/Eb', 'E', 'F', 'F#/Gb', 'G', 'G#/Ab', 'A', 'A#/Bb', 'B'];

  const KEY_SPELLING_PREF = {
    C: 'sharp', G: 'sharp', D: 'sharp', A: 'sharp', E: 'sharp', B: 'sharp', 'F#': 'sharp', 'C#': 'sharp',
    F: 'flat', Bb: 'flat', Eb: 'flat', Ab: 'flat', Db: 'flat', Gb: 'flat', Cb: 'flat'
  };

  // Standard guitar open strings (High E down to Low E for top-to-bottom fretboard display)
  // MIDI: E4=64, B3=59, G3=55, D3=50, A2=45, E2=40
  const STRINGS = [
    { num: 1, name: 'High E', note: 'E', pc: 4, midi: 64, gauge: 1.2 },
    { num: 2, name: 'B',      note: 'B', pc: 11, midi: 59, gauge: 1.5 },
    { num: 3, name: 'G',      note: 'G', pc: 7, midi: 55, gauge: 1.9 },
    { num: 4, name: 'D',      note: 'D', pc: 2, midi: 50, gauge: 2.3 },
    { num: 5, name: 'A',      note: 'A', pc: 9, midi: 45, gauge: 2.8 },
    { num: 6, name: 'Low E',  note: 'E', pc: 4, midi: 40, gauge: 3.4 }
  ];

  // Scotty West's Rainbow Color System (Handbook p. 31 & p. 58)
  const DEGREE_INFO = {
    0:  { label: '1',  deg: 1, color: '#ef4444', name: 'Root / Unison',  cls: 'deg-1' },
    1:  { label: 'b2', deg: 2, color: '#f97316', name: 'Minor 2nd',      cls: 'deg-2' },
    2:  { label: '2',  deg: 2, color: '#f97316', name: 'Major 2nd',      cls: 'deg-2' },
    3:  { label: 'b3', deg: 3, color: '#eab308', name: 'Minor 3rd',      cls: 'deg-3' },
    4:  { label: '3',  deg: 3, color: '#eab308', name: 'Major 3rd',      cls: 'deg-3' },
    5:  { label: '4',  deg: 4, color: '#22c55e', name: 'Perfect 4th',    cls: 'deg-4' },
    6:  { label: 'b5', deg: 5, color: '#3b82f6', name: 'Dim 5th / #4',   cls: 'deg-5' },
    7:  { label: '5',  deg: 5, color: '#3b82f6', name: 'Perfect 5th',    cls: 'deg-5' },
    8:  { label: 'b6', deg: 6, color: '#6366f1', name: 'Minor 6th / #5', cls: 'deg-6' },
    9:  { label: '6',  deg: 6, color: '#6366f1', name: 'Major 6th',      cls: 'deg-6' },
    10: { label: 'b7', deg: 7, color: '#a855f7', name: 'Minor 7th',      cls: 'deg-7' },
    11: { label: '7',  deg: 7, color: '#a855f7', name: 'Major 7th',      cls: 'deg-7' }
  };

  // 13 Simple Intervals (Handbook p. 25 & p. 27)
  const INTERVALS_13 = [
    { semitones: 0,  name: 'Perfect Unison',   alt: 'Root (1)',            wholeSteps: '0',     deg: '1',  inverted: 'Perfect Octave', songCue: 'Same pitch' },
    { semitones: 1,  name: 'Minor 2nd',        alt: 'Half Step / Semitone',wholeSteps: '1/2',   deg: 'b2', inverted: 'Major 7th',      songCue: 'Jaws Theme' },
    { semitones: 2,  name: 'Major 2nd',        alt: 'Whole Step / Tone',   wholeSteps: '1',     deg: '2',  inverted: 'Minor 7th',      songCue: 'Happy Birthday (1st two notes)' },
    { semitones: 3,  name: 'Minor 3rd',        alt: 'Augmented 2nd',       wholeSteps: '1 1/2', deg: 'b3', inverted: 'Major 6th',      songCue: 'Smoke on the Water / Greensleeves' },
    { semitones: 4,  name: 'Major 3rd',        alt: 'Diminished 4th',      wholeSteps: '2',     deg: '3',  inverted: 'Minor 6th',      songCue: 'Oh When The Saints' },
    { semitones: 5,  name: 'Perfect 4th',      alt: 'Half step below mid', wholeSteps: '2 1/2', deg: '4',  inverted: 'Perfect 5th',    songCue: 'Here Comes The Bride' },
    { semitones: 6,  name: 'Diminished 5th',   alt: 'Augmented 4th / Tritone', wholeSteps: '3', deg: 'b5', inverted: 'Augmented 4th',  songCue: 'The Simpsons Theme / Black Sabbath' },
    { semitones: 7,  name: 'Perfect 5th',      alt: 'Half step above mid', wholeSteps: '3 1/2', deg: '5',  inverted: 'Perfect 4th',    songCue: 'Star Wars / 2001 (1-5-8)' },
    { semitones: 8,  name: 'Minor 6th',        alt: 'Augmented 5th',       wholeSteps: '4',     deg: 'b6', inverted: 'Major 3rd',      songCue: 'The Entertainer (pickup)' },
    { semitones: 9,  name: 'Major 6th',        alt: 'Diminished 7th',      wholeSteps: '4 1/2', deg: '6',  inverted: 'Minor 3rd',      songCue: 'My Bonnie Lies Over The Ocean' },
    { semitones: 10, name: 'Minor 7th',        alt: 'Augmented 6th',       wholeSteps: '5',     deg: 'b7', inverted: 'Major 2nd',      songCue: 'Star Trek Theme' },
    { semitones: 11, name: 'Major 7th',        alt: 'Leading Tone',        wholeSteps: '5 1/2', deg: '7',  inverted: 'Minor 2nd',      songCue: 'Take On Me (chorus leap)' },
    { semitones: 12, name: 'Perfect Octave',   alt: '1-8',                 wholeSteps: '6',     deg: '8',  inverted: 'Perfect Unison', songCue: 'Somewhere Over The Rainbow' }
  ];

  // 14 Must-Know Scales (Handbook p. 29) + Blues + 7 Melodic Minor Modes (p. 40) + 37 Exotic Scales (p. 41)
  const MUST_KNOW_SCALES = [
    { id: 'chromatic',        name: 'Chromatic Scale',              cat: 'Must-Know', roman: 'All 12', intervals: [0,1,2,3,4,5,6,7,8,9,10,11], labels: ['1','b2','2','b3','3','4','b5','5','b6','6','b7','7'] },
    { id: 'major',            name: 'Major Diatonic (Ionian)',      cat: 'Must-Know', roman: 'I',      intervals: [0,2,4,5,7,9,11], labels: ['1','2','3','4','5','6','7'] },
    { id: 'lydian',           name: 'Lydian Mode',                  cat: 'Must-Know', roman: 'IV',     intervals: [0,2,4,6,7,9,11], labels: ['1','2','3','#4','5','6','7'] },
    { id: 'mixolydian',       name: 'Mixolydian Mode',              cat: 'Must-Know', roman: 'V',      intervals: [0,2,4,5,7,9,10], labels: ['1','2','3','4','5','6','b7'] },
    { id: 'dorian',           name: 'Dorian Mode',                  cat: 'Must-Know', roman: 'ii',     intervals: [0,2,3,5,7,9,10], labels: ['1','2','b3','4','5','6','b7'] },
    { id: 'phrygian',         name: 'Phrygian Mode',                cat: 'Must-Know', roman: 'iii',    intervals: [0,1,3,5,7,8,10], labels: ['1','b2','b3','4','5','b6','b7'] },
    { id: 'aeolian',          name: 'Natural Minor (Aeolian)',      cat: 'Must-Know', roman: 'vi',     intervals: [0,2,3,5,7,8,10], labels: ['1','2','b3','4','5','b6','b7'] },
    { id: 'locrian',          name: 'Locrian Mode',                 cat: 'Must-Know', roman: 'viiø',   intervals: [0,1,3,5,6,8,10], labels: ['1','b2','b3','4','b5','b6','b7'] },
    { id: 'harmonic_minor',   name: 'Harmonic Minor',               cat: 'Must-Know', roman: 'Minor V+', intervals: [0,2,3,5,7,8,11], labels: ['1','2','b3','4','5','b6','7'] },
    { id: 'melodic_minor',    name: 'Melodic Minor (Jazz/Asc)',     cat: 'Must-Know', roman: 'Jazz m', intervals: [0,2,3,5,7,9,11], labels: ['1','2','b3','4','5','6','7'] },
    { id: 'major_pentatonic', name: 'Major Pentatonic',             cat: 'Must-Know', roman: 'I Pent', intervals: [0,2,4,7,9],      labels: ['1','2','3','5','6'] },
    { id: 'minor_pentatonic', name: 'Minor Pentatonic',             cat: 'Must-Know', roman: 'vi Pent',intervals: [0,3,5,7,10],     labels: ['1','b3','4','5','b7'] },
    { id: 'whole_tone',       name: 'Whole Tone (Symmetrical +)',   cat: 'Must-Know', roman: '+',      intervals: [0,2,4,6,8,10],   labels: ['1','2','3','#4','#5','#6'] },
    { id: 'diminished',       name: 'Diminished W-H (Symmetrical o)', cat: 'Must-Know', roman: 'o',    intervals: [0,2,3,5,6,8,9,11], labels: ['1','2','b3','4','b5','b6','bb7','7'] },
    { id: 'blues_aug',        name: 'AUG Blues Scale (w/ Blues 3rd)', cat: 'Blues',   roman: 'Blues',  intervals: [0,3,4,5,6,7,10,11], labels: ['1','b3','3','4','#4','5','b7','7'] },
    { id: 'blues_std',        name: 'Standard 6-Note Blues',        cat: 'Blues',     roman: 'Blues 6',intervals: [0,3,5,6,7,10],   labels: ['1','b3','4','b5','5','b7'] }
  ];

  const MELODIC_MINOR_MODES = [
    { id: 'mm1', name: 'Melodic Minor (Mode 1)',   cat: 'Melodic Minor', roman: 'i',   intervals: [0,2,3,5,7,9,11], labels: ['1','2','b3','4','5','6','7'] },
    { id: 'mm2', name: 'Dorian b9 / b2 (Mode 2)',  cat: 'Melodic Minor', roman: 'ii',  intervals: [0,1,3,5,7,9,10], labels: ['1','b2','b3','4','5','6','b7'] },
    { id: 'mm3', name: 'Lydian #5 (Mode 3)',       cat: 'Melodic Minor', roman: 'III+',intervals: [0,2,4,6,8,9,11], labels: ['1','2','3','#4','#5','6','7'] },
    { id: 'mm4', name: 'Lydian b7 / Overtone (Mode 4)', cat: 'Melodic Minor', roman: 'IV7', intervals: [0,2,4,6,7,9,10], labels: ['1','2','3','#4','5','6','b7'] },
    { id: 'mm5', name: 'Mixolydian b13 (Mode 5)',  cat: 'Melodic Minor', roman: 'V',   intervals: [0,2,4,5,7,8,10], labels: ['1','2','3','4','5','b6','b7'] },
    { id: 'mm6', name: 'Locrian #2 / nat 9 (Mode 6)', cat: 'Melodic Minor', roman: 'viø', intervals: [0,2,3,5,6,8,10], labels: ['1','2','b3','4','b5','b6','b7'] },
    { id: 'mm7', name: 'Altered / Super Locrian (Mode 7)', cat: 'Melodic Minor', roman: 'VIIalt', intervals: [0,1,3,4,6,8,10], labels: ['1','b2','b3','b4(3)','b5','b6','b7'] }
  ];

  // Exotic Scales from Handbook Page 41
  const EXOTIC_SCALES = [
    { id: 'ex_neap_min',  name: 'Neapolitan Minor',    cat: 'Exotic', roman: 'p.41', intervals: [0,1,3,5,7,8,11], labels: ['1','b2','b3','4','5','b6','7'] },
    { id: 'ex_neap_maj',  name: 'Neapolitan Major',    cat: 'Exotic', roman: 'p.41', intervals: [0,1,3,5,7,9,11], labels: ['1','b2','b3','4','5','6','7'] },
    { id: 'ex_oriental',  name: 'Oriental',            cat: 'Exotic', roman: 'p.41', intervals: [0,1,4,5,6,9,10], labels: ['1','b2','3','4','b5','6','b7'] },
    { id: 'ex_dbl_harm',  name: 'Double Harmonic (Byzantine)', cat: 'Exotic', roman: 'p.41', intervals: [0,1,4,5,7,8,11], labels: ['1','b2','3','4','5','b6','7'] },
    { id: 'ex_enigmatic', name: 'Enigmatic',           cat: 'Exotic', roman: 'p.41', intervals: [0,1,4,6,8,10,11], labels: ['1','b2','3','#4','#5','#6','7'] },
    { id: 'ex_hirajoshi', name: 'Hirajoshi',           cat: 'Exotic', roman: 'p.41', intervals: [0,2,3,7,8],      labels: ['1','2','b3','5','b6'] },
    { id: 'ex_hung_min',  name: 'Hungarian Minor',     cat: 'Exotic', roman: 'p.41', intervals: [0,2,3,6,7,8,11], labels: ['1','2','b3','#4','5','b6','7'] },
    { id: 'ex_hung_maj',  name: 'Hungarian Major',     cat: 'Exotic', roman: 'p.41', intervals: [0,3,4,6,7,9,10], labels: ['1','#2','3','#4','5','6','b7'] },
    { id: 'ex_kumoi',     name: 'Kumoi',               cat: 'Exotic', roman: 'p.41', intervals: [0,2,3,7,9],      labels: ['1','2','b3','5','6'] },
    { id: 'ex_iwato',     name: 'Iwato',               cat: 'Exotic', roman: 'p.41', intervals: [0,1,5,6,10],     labels: ['1','b2','4','b5','b7'] },
    { id: 'ex_hindu',     name: 'Hindu',               cat: 'Exotic', roman: 'p.41', intervals: [0,2,4,5,7,8,10], labels: ['1','2','3','4','5','b6','b7'] },
    { id: 'ex_span8',     name: 'Spanish 8 Tone',      cat: 'Exotic', roman: 'p.41', intervals: [0,1,3,4,5,6,8,10], labels: ['1','b2','b3','3','4','b5','b6','b7'] },
    { id: 'ex_pelog',     name: 'Pelog',               cat: 'Exotic', roman: 'p.41', intervals: [0,1,3,7,10],     labels: ['1','b2','b3','5','b7'] },
    { id: 'ex_phryg_dom', name: 'Major Phrygian (Spanish/Jewish)', cat: 'Exotic', roman: 'p.41', intervals: [0,1,4,5,7,8,10], labels: ['1','b2','3','4','5','b6','b7'] },
    { id: 'ex_maj_loc',   name: 'Major Locrian',       cat: 'Exotic', roman: 'p.41', intervals: [0,2,4,5,6,8,10], labels: ['1','2','3','4','b5','b6','b7'] },
    { id: 'ex_persian',   name: 'Persian',             cat: 'Exotic', roman: 'p.41', intervals: [0,1,4,5,6,8,11], labels: ['1','b2','3','4','b5','b6','7'] },
    { id: 'ex_egyptian',  name: 'Egyptian',            cat: 'Exotic', roman: 'p.41', intervals: [0,2,5,7,10],     labels: ['1','2','4','5','b7'] },
    { id: 'ex_japanese',  name: 'Japanese (In Sen)',   cat: 'Exotic', roman: 'p.41', intervals: [0,1,5,7,8],      labels: ['1','b2','4','5','b6'] },
    { id: 'ex_harm_maj',  name: 'Harmonic Major',      cat: 'Exotic', roman: 'p.41', intervals: [0,2,4,5,7,8,11], labels: ['1','2','3','4','5','b6','7'] }
  ];

  const ALL_SCALES = [...MUST_KNOW_SCALES, ...MELODIC_MINOR_MODES, ...EXOTIC_SCALES];

  // All 38 Chord Formulas (Handbook Page 55)
  const CHORD_FORMULAS = [
    { suffix: '',         name: 'Major Triad',                formula: '1 3 5',             intervals: [0,4,7],         mood: 'Happy, bright, stable' },
    { suffix: 'm',        name: 'Minor Triad',                formula: '1 b3 5',            intervals: [0,3,7],         mood: 'Sad, melancholic' },
    { suffix: 'aug',      name: 'Augmented Triad (+)',        formula: '1 3 #5',            intervals: [0,4,8],         mood: 'Symmetrical, dreamy tension' },
    { suffix: 'dim',      name: 'Diminished Triad (o)',       formula: '1 b3 b5',           intervals: [0,3,6],         mood: 'Tense, pivot chord' },
    { suffix: '5',        name: 'Power Chord (1-5-8)',        formula: '1 5',               intervals: [0,7],           mood: 'Severe, angry, rock/metal' },
    { suffix: 'sus2',     name: 'Suspended Second',           formula: '1 2 5',             intervals: [0,2,7],         mood: 'Open, airy, unresolved' },
    { suffix: 'sus4',     name: 'Suspended Fourth',           formula: '1 4 5',             intervals: [0,5,7],         mood: 'Restless ("Ah-men" tension)' },
    { suffix: 'b5',       name: 'Flat Five',                  formula: '1 3 b5',            intervals: [0,4,6],         mood: 'Angular major tension' },
    { suffix: '6',        name: 'Major Six',                  formula: '1 3 5 6',           intervals: [0,4,7,9],       mood: 'Pastoral, warm' },
    { suffix: 'm6',       name: 'Minor Six',                  formula: '1 b3 5 6',          intervals: [0,3,7,9],       mood: 'Noir, Dorian color' },
    { suffix: '6/9',      name: 'Six Add Nine',               formula: '1 3 5 6 9',         intervals: [0,4,7,9,2],     mood: 'Lush jazz ending' },
    { suffix: 'm6/9',     name: 'Minor Six Add Nine',         formula: '1 b3 5 6 9',        intervals: [0,3,7,9,2],     mood: 'Modern jazz minor' },
    { suffix: 'dim7',     name: 'Diminished 7th (Full Dim)',  formula: '1 b3 b5 bb7 (6)',   intervals: [0,3,6,9],       mood: 'Dramatic, symmetrical pivot' },
    { suffix: '7',        name: 'Dominant Seven',             formula: '1 3 5 b7',          intervals: [0,4,7,10],      mood: 'Bluesey, wants to resolve to I' },
    { suffix: 'm7',       name: 'Minor Seven',                formula: '1 b3 5 b7',         intervals: [0,3,7,10],      mood: 'Sad bluesey, soulful' },
    { suffix: 'maj7',     name: 'Major Seven',                formula: '1 3 5 7',           intervals: [0,4,7,11],      mood: 'Mellow, relaxed, lush' },
    { suffix: '7sus4',    name: 'Seven Suspended Four',       formula: '1 4 5 b7',          intervals: [0,5,7,10],      mood: 'Floating Mixolydian' },
    { suffix: 'm(maj7)',  name: 'Minor Major Seven',          formula: '1 b3 5 7',          intervals: [0,3,7,11],      mood: 'Spy / Hitchcock mystery' },
    { suffix: '7#5',      name: 'Seven Sharp Five',           formula: '1 3 #5 b7',         intervals: [0,4,8,10],      mood: 'Whole-tone dominant pull' },
    { suffix: '7b5',      name: 'Seven Flat Five',            formula: '1 3 b5 b7',         intervals: [0,4,6,10],      mood: 'Lydian b7 / jazz dominant' },
    { suffix: 'm7b5',     name: 'Minor 7 Flat 5 (Half Dim)',  formula: '1 b3 b5 b7',        intervals: [0,3,6,10],      mood: 'Locrian, ii in minor key' },
    { suffix: '7#5#9',    name: 'Seven Sharp Five Sharp Nine',formula: '1 3 #5 b7 #9',      intervals: [0,4,8,10,3],    mood: 'Altered jazz dominant' },
    { suffix: '7#5b9',    name: 'Seven Sharp Five Flat Nine', formula: '1 3 #5 b7 b9',      intervals: [0,4,8,10,1],    mood: 'Altered pull to minor' },
    { suffix: '7b5b9',    name: 'Seven Flat Five Flat Nine',  formula: '1 3 b5 b7 b9',      intervals: [0,4,6,10,1],    mood: 'Dark altered dominant' },
    { suffix: '7#9',      name: 'Seven Sharp Nine (Hendrix)', formula: '1 3 5 b7 #9',       intervals: [0,4,7,10,3],    mood: 'Fierce blues-rock / funk' },
    { suffix: '7b9',      name: 'Seven Flat Nine',            formula: '1 3 5 b7 b9',       intervals: [0,4,7,10,1],    mood: 'Flamenco / harmonic minor V' },
    { suffix: 'add9',     name: 'Add Nine',                   formula: '1 3 5 9',           intervals: [0,4,7,2],       mood: 'Shimmering pop/rock' },
    { suffix: '9',        name: 'Dominant Ninth',             formula: '1 3 5 b7 9',        intervals: [0,4,7,10,2],    mood: 'Funk & Chicago blues' },
    { suffix: 'm9',       name: 'Minor Ninth',                formula: '1 b3 5 b7 9',       intervals: [0,3,7,10,2],    mood: 'Smooth R&B / Neo-soul' },
    { suffix: 'maj9',     name: 'Major Ninth',                formula: '1 3 5 7 9',         intervals: [0,4,7,11,2],    mood: 'Dreamy, sophisticated' },
    { suffix: 'm9(maj7)', name: 'Minor Nine Major Seven',     formula: '1 b3 5 7 9',        intervals: [0,3,7,11,2],    mood: 'Lush minor jazz' },
    { suffix: '9#5',      name: 'Nine Sharp Five',            formula: '1 3 #5 b7 9',       intervals: [0,4,8,10,2],    mood: 'Rich augmented dominant' },
    { suffix: '9b5',      name: 'Nine Flat Five',             formula: '1 3 b5 b7 9',       intervals: [0,4,6,10,2],    mood: 'Lydian dominant color' },
    { suffix: '11',       name: 'Eleventh',                   formula: '1 (3) 5 b7 9 11',   intervals: [0,7,10,2,5],    mood: 'Otherworldly polychord' },
    { suffix: 'm11',      name: 'Minor Eleventh',             formula: '1 b3 5 b7 9 11',    intervals: [0,3,7,10,2,5],  mood: 'Modal Dorian / Quartal' },
    { suffix: '13',       name: 'Thirteenth',                 formula: '1 3 5 b7 (9) (11) 13', intervals: [0,4,7,10,9], mood: 'Jazz / Rockabilly / Blues' },
    { suffix: 'm13',      name: 'Minor Thirteenth',           formula: '1 b3 5 b7 (9) (11) 13', intervals: [0,3,7,10,9], mood: 'Deep Dorian minor' },
    { suffix: '13b9',     name: 'Thirteen Flat Nine',         formula: '1 3 5 b7 b9 (11) 13', intervals: [0,4,7,10,1,9], mood: 'Rich jazz turnaround' },
    { suffix: '13b5b9',   name: 'Thirteen Flat Five Flat Nine', formula: '1 3 b5 b7 b9 (11) 13', intervals: [0,4,6,10,1,9], mood: 'Complex altered cadence' }
  ];

  // 5 Core Finger Forms (E, A, D, G, C) x 6 Qualities (Handbook Page 9)
  // Offsets are relative to the "Nut/Bar" fret (0 = bar/open string). Ordered Low E -> High E [6,5,4,3,2,1]
  // rootStr: index in [0..5] where 0=Low E, 1=A, 2=D
  const CAGED_FORMS = {
    E: {
      name: 'E Form', openRootNote: 'E', openRootPc: 4, rootStringIdx: 0,
      shapes: {
        Major: { mood: 'happy',   frets: [0, 2, 2, 1, 0, 0], fingers: ['R','2','3','1','b','b'] },
        Minor: { mood: 'sad',     frets: [0, 2, 2, 0, 0, 0], fingers: ['R','2','3','b','b','b'] },
        '7':   { mood: 'bluesey', frets: [0, 2, 0, 1, 0, 0], fingers: ['R','2','b','1','b','b'] },
        Min7:  { mood: 'sad bluesey', frets: [0, 2, 0, 0, 0, 0], fingers: ['R','2','b','b','b','b'] },
        Maj7:  { mood: 'mellow',  frets: [0, -1, 1, 1, 0, -1], fingers: ['R','x','2','3','1','x'] },
        '5':   { mood: 'severe',  frets: [0, 2, 2, -1, -1, -1], fingers: ['R','3','4','x','x','x'] }
      }
    },
    A: {
      name: 'A Form', openRootNote: 'A', openRootPc: 9, rootStringIdx: 1,
      shapes: {
        Major: { mood: 'happy',   frets: [-1, 0, 2, 2, 2, 0], fingers: ['x','R','1','2','3','b'] },
        Minor: { mood: 'sad',     frets: [-1, 0, 2, 2, 1, 0], fingers: ['x','R','2','3','1','b'] },
        '7':   { mood: 'bluesey', frets: [-1, 0, 2, 0, 2, 0], fingers: ['x','R','2','b','3','b'] },
        Min7:  { mood: 'sad bluesey', frets: [-1, 0, 2, 0, 1, 0], fingers: ['x','R','2','b','1','b'] },
        Maj7:  { mood: 'mellow',  frets: [-1, 0, 2, 1, 2, 0], fingers: ['x','R','2','1','3','b'] },
        '5':   { mood: 'severe',  frets: [-1, 0, 2, 2, -1, -1], fingers: ['x','R','3','4','x','x'] }
      }
    },
    D: {
      name: 'D Form', openRootNote: 'D', openRootPc: 2, rootStringIdx: 2,
      shapes: {
        Major: { mood: 'happy',   frets: [-1, -1, 0, 2, 3, 2], fingers: ['x','x','R','1','3','2'] },
        Minor: { mood: 'sad',     frets: [-1, -1, 0, 2, 3, 1], fingers: ['x','x','R','2','3','1'] },
        '7':   { mood: 'bluesey', frets: [-1, -1, 0, 2, 1, 2], fingers: ['x','x','R','2','1','3'] },
        Min7:  { mood: 'sad bluesey', frets: [-1, -1, 0, 2, 1, 1], fingers: ['x','x','R','2','1','1'] },
        Maj7:  { mood: 'mellow',  frets: [-1, -1, 0, 2, 2, 2], fingers: ['x','x','R','1','1','1'] },
        '5':   { mood: 'severe',  frets: [-1, -1, 0, 2, 3, -1], fingers: ['x','x','R','2','4','x'] }
      }
    },
    G: {
      name: 'G Form', openRootNote: 'G', openRootPc: 7, rootStringIdx: 0,
      shapes: {
        Major: { mood: 'happy',   frets: [3, 2, 0, 0, 0, 3], fingers: ['2','1','b','b','b','4'] },
        Minor: { mood: 'sad',     frets: [3, 1, 0, 0, 3, -1], fingers: ['3','1','b','b','4','x'] },
        '7':   { mood: 'bluesey', frets: [3, 2, 0, 0, 0, 1], fingers: ['3','2','b','b','b','1'] },
        Min7:  { mood: 'sad bluesey', frets: [3, 1, 3, 0, -1, -1], fingers: ['2','1','3','b','x','x'] },
        Maj7:  { mood: 'mellow',  frets: [3, -1, 0, 0, 0, 2], fingers: ['3','x','b','b','b','2'] },
        '5':   { mood: 'severe',  frets: [3, 5, 5, -1, -1, -1], fingers: ['1','3','4','x','x','x'] }
      }
    },
    C: {
      name: 'C Form', openRootNote: 'C', openRootPc: 0, rootStringIdx: 1,
      shapes: {
        Major: { mood: 'happy',   frets: [-1, 3, 2, 0, 1, 0], fingers: ['x','3','2','b','1','b'] },
        Minor: { mood: 'sad',     frets: [-1, 3, 1, 0, 1, -1], fingers: ['x','4','2','b','1','x'] },
        '7':   { mood: 'bluesey', frets: [-1, 3, 2, 3, 1, 0], fingers: ['x','3','2','4','1','b'] },
        Min7:  { mood: 'sad bluesey', frets: [-1, 3, 1, 3, 1, -1], fingers: ['x','3','1','4','1','x'] },
        Maj7:  { mood: 'mellow',  frets: [-1, 3, 2, 0, 0, 0], fingers: ['x','3','2','b','b','b'] },
        '5':   { mood: 'severe',  frets: [-1, 3, 5, 5, -1, -1], fingers: ['x','1','3','4','x','x'] }
      }
    }
  };

  // Handbook Page 64 Circle of 4ths / 5ths & Key Signatures (Page 20)
  const CIRCLE_OF_FIFTHS = [
    { key: 'C',  relMinor: 'Am',  accCount: 0, accType: 'none',  accNotes: [],                         enharmonic: '' },
    { key: 'G',  relMinor: 'Em',  accCount: 1, accType: 'sharp', accNotes: ['F#'],                     enharmonic: '' },
    { key: 'D',  relMinor: 'Bm',  accCount: 2, accType: 'sharp', accNotes: ['F#','C#'],                enharmonic: '' },
    { key: 'A',  relMinor: 'F#m', accCount: 3, accType: 'sharp', accNotes: ['F#','C#','G#'],           enharmonic: '' },
    { key: 'E',  relMinor: 'C#m', accCount: 4, accType: 'sharp', accNotes: ['F#','C#','G#','D#'],      enharmonic: '' },
    { key: 'B',  relMinor: 'G#m', accCount: 5, accType: 'sharp', accNotes: ['F#','C#','G#','D#','A#'], enharmonic: 'Cb (7b)' },
    { key: 'F#', relMinor: 'D#m', accCount: 6, accType: 'sharp', accNotes: ['F#','C#','G#','D#','A#','E#'], enharmonic: 'Gb (6b)' },
    { key: 'Db', relMinor: 'Bbm', accCount: 5, accType: 'flat',  accNotes: ['Bb','Eb','Ab','Db','Gb'], enharmonic: 'C# (7#)' },
    { key: 'Ab', relMinor: 'Fm',  accCount: 4, accType: 'flat',  accNotes: ['Bb','Eb','Ab','Db'],      enharmonic: '' },
    { key: 'Eb', relMinor: 'Cm',  accCount: 3, accType: 'flat',  accNotes: ['Bb','Eb','Ab'],           enharmonic: '' },
    { key: 'Bb', relMinor: 'Gm',  accCount: 2, accType: 'flat',  accNotes: ['Bb','Eb'],                enharmonic: '' },
    { key: 'F',  relMinor: 'Dm',  accCount: 1, accType: 'flat',  accNotes: ['Bb'],                     enharmonic: '' }
  ];

  // 6 Harmonizations from Handbook Pages 60–61 (for Slide Rule & Chord Progression Lab)
  const HARMONIZATIONS = {
    major: {
      name: 'Major Key (Ionian)',
      baseIntervals: [0, 2, 4, 5, 7, 9, 11],
      degrees: [
        { roman: 'I',    mode: 'Ionian',     quality: 'Major', suffix: '',     seventh: 'maj7' },
        { roman: 'ii',   mode: 'Dorian',     quality: 'Minor', suffix: 'm',    seventh: 'm7' },
        { roman: 'iii',  mode: 'Phrygian',   quality: 'Minor', suffix: 'm',    seventh: 'm7' },
        { roman: 'IV',   mode: 'Lydian',     quality: 'Major', suffix: '',     seventh: 'maj7' },
        { roman: 'V',    mode: 'Mixolydian', quality: 'Major', suffix: '',     seventh: '7' },
        { roman: 'vi',   mode: 'Aeolian',    quality: 'Minor', suffix: 'm',    seventh: 'm7' },
        { roman: 'vii°', mode: 'Locrian',    quality: 'Dim',   suffix: 'dim',  seventh: 'm7b5' }
      ]
    },
    natural_minor: {
      name: 'Natural Minor (Vi becomes i)',
      baseIntervals: [0, 2, 3, 5, 7, 8, 10],
      degrees: [
        { roman: 'i',    mode: 'Aeolian',    quality: 'Minor', suffix: 'm',    seventh: 'm7' },
        { roman: 'ii°',  mode: 'Locrian',    quality: 'Dim',   suffix: 'dim',  seventh: 'm7b5' },
        { roman: 'III',  mode: 'Ionian',     quality: 'Major', suffix: '',     seventh: 'maj7' },
        { roman: 'iv',   mode: 'Dorian',     quality: 'Minor', suffix: 'm',    seventh: 'm7' },
        { roman: 'v',    mode: 'Phrygian',   quality: 'Minor', suffix: 'm',    seventh: 'm7' },
        { roman: 'VI',   mode: 'Lydian',     quality: 'Major', suffix: '',     seventh: 'maj7' },
        { roman: 'VII',  mode: 'Mixolydian', quality: 'Major', suffix: '',     seventh: '7' }
      ]
    },
    harmonic_minor: {
      name: 'Harmonic Minor (Major V Chord)',
      baseIntervals: [0, 2, 3, 5, 7, 8, 11],
      degrees: [
        { roman: 'i',    mode: 'Harmonic Minor',    quality: 'Minor', suffix: 'm',    seventh: 'm(maj7)' },
        { roman: 'ii°',  mode: 'Locrian nat 6',     quality: 'Dim',   suffix: 'dim',  seventh: 'm7b5' },
        { roman: 'III+', mode: 'Ionian #5',         quality: 'Aug',   suffix: 'aug',  seventh: 'maj7#5' },
        { roman: 'iv',   mode: 'Dorian #4',         quality: 'Minor', suffix: 'm',    seventh: 'm7' },
        { roman: 'V',    mode: 'Phrygian Dominant', quality: 'Major', suffix: '',     seventh: '7' },
        { roman: 'VI',   mode: 'Lydian #2',         quality: 'Major', suffix: '',     seventh: 'maj7' },
        { roman: 'vii°', mode: 'Altered bb7',       quality: 'Dim',   suffix: 'dim',  seventh: 'dim7' }
      ]
    },
    dorian: {
      name: 'Dorian Modal (Em – A feel)',
      baseIntervals: [0, 2, 3, 5, 7, 9, 10],
      degrees: [
        { roman: 'i',    mode: 'Dorian',     quality: 'Minor', suffix: 'm',   seventh: 'm7' },
        { roman: 'ii',   mode: 'Phrygian',   quality: 'Minor', suffix: 'm',   seventh: 'm7' },
        { roman: 'III',  mode: 'Lydian',     quality: 'Major', suffix: '',    seventh: 'maj7' },
        { roman: 'IV',   mode: 'Mixolydian', quality: 'Major', suffix: '',    seventh: '7' },
        { roman: 'v',    mode: 'Aeolian',    quality: 'Minor', suffix: 'm',   seventh: 'm7' },
        { roman: 'vi°',  mode: 'Locrian',    quality: 'Dim',   suffix: 'dim', seventh: 'm7b5' },
        { roman: 'VII',  mode: 'Ionian',     quality: 'Major', suffix: '',    seventh: 'maj7' }
      ]
    },
    mixolydian: {
      name: 'Mixolydian Modal (D – C – G – D)',
      baseIntervals: [0, 2, 4, 5, 7, 9, 10],
      degrees: [
        { roman: 'I',    mode: 'Mixolydian', quality: 'Major', suffix: '',    seventh: '7' },
        { roman: 'ii',   mode: 'Aeolian',    quality: 'Minor', suffix: 'm',   seventh: 'm7' },
        { roman: 'iii°', mode: 'Locrian',    quality: 'Dim',   suffix: 'dim', seventh: 'm7b5' },
        { roman: 'IV',   mode: 'Ionian',     quality: 'Major', suffix: '',    seventh: 'maj7' },
        { roman: 'v',    mode: 'Dorian',     quality: 'Minor', suffix: 'm',   seventh: 'm7' },
        { roman: 'vi',   mode: 'Phrygian',   quality: 'Minor', suffix: 'm',   seventh: 'm7' },
        { roman: 'VII',  mode: 'Lydian',     quality: 'Major', suffix: '',    seventh: 'maj7' }
      ]
    }
  };

  // Blues & Pentatonic Boxes (Handbook p. 49 & p. 51)
  // Offsets relative to Root fret on 6th string (e.g., Key of A => rootFret = 5)
  const PENTATONIC_BOXES = [
    { id: 'box5', name: 'Box 5 (Root on 6th String — Dan Lawson Favorite)', offsetFromRoot: 0, span: 4 },
    { id: 'box8', name: 'Box 8 (Below Box 5 — Root on 4th/5th String)',     offsetFromRoot: -2, span: 4 },
    { id: 'box3', name: 'Box 3 (Above Box 5 — Root on 5th/3rd String)',     offsetFromRoot: 2, span: 4 },
    { id: 'box1', name: 'Box 1 (Root on 4th/2nd String)',                   offsetFromRoot: 5, span: 4 },
    { id: 'box10',name: 'Box 10 (Upper Extension)',                          offsetFromRoot: 7, span: 4 }
  ];

  // Helper functions
  function noteToPc(noteName) {
    const clean = String(noteName).trim();
    let idx = CHROMATIC_SHARP.indexOf(clean);
    if (idx !== -1) return idx;
    idx = CHROMATIC_FLAT.indexOf(clean);
    if (idx !== -1) return idx;
    const map = { 'Cb': 11, 'E#': 5, 'B#': 0, 'Fb': 4 };
    return map[clean] !== undefined ? map[clean] : 0;
  }

  function pcToNote(pc, keyContext = 'C') {
    const norm = ((pc % 12) + 12) % 12;
    const pref = KEY_SPELLING_PREF[keyContext] || (String(keyContext).includes('b') || keyContext === 'F' ? 'flat' : 'sharp');
    return pref === 'flat' ? CHROMATIC_FLAT[norm] : CHROMATIC_SHARP[norm];
  }

  function getDegreeMeta(semitones, customLabel) {
    const norm = ((semitones % 12) + 12) % 12;
    const base = DEGREE_INFO[norm];
    if (!customLabel) return base;
    let deg = base.deg;
    if (customLabel.includes('4')) deg = 4;
    else if (customLabel.includes('5')) deg = 5;
    else if (customLabel.includes('6')) deg = 6;
    else if (customLabel.includes('7')) deg = 7;
    else if (customLabel.includes('3')) deg = 3;
    else if (customLabel.includes('2')) deg = 2;
    else if (customLabel.includes('1')) deg = 1;
    return {
      label: customLabel,
      deg,
      color: DEGREE_INFO[{1:0,2:2,3:4,4:5,5:7,6:9,7:11}[deg]].color,
      cls: 'deg-' + deg,
      name: base.name
    };
  }

  function buildHarmonizedChords(keyName, harmId) {
    const harm = HARMONIZATIONS[harmId] || HARMONIZATIONS.major;
    const rootPc = noteToPc(keyName);
    return harm.degrees.map((d, i) => {
      const chordPc = (rootPc + harm.baseIntervals[i]) % 12;
      const chordRoot = pcToNote(chordPc, keyName);
      return {
        ...d,
        root: chordRoot,
        rootPc: chordPc,
        triadName: chordRoot + d.suffix,
        seventhName: chordRoot + d.seventh
      };
    });
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // =========================================================
  // 7 DIATONIC MODES & SCOTTY'S 12 COLOR-CODED BOX CHARTS (pp. 30, 38-39)
  // =========================================================
  const DIATONIC_MODES = [
    { id: 'major',      name: 'Ionian',     roman: 'I',    degIndex: 0, parentOffset: 0,  chordQual: 'Major (1-3-5)',          charNote: 'Natural 7 · Major Scale',  jamProg: 'Base Key (I)',         intervals: [0,2,4,5,7,9,11], labels: ['1','2','3','4','5','6','7'] },
    { id: 'dorian',     name: 'Dorian',     roman: 'ii',   degIndex: 1, parentOffset: 2,  chordQual: 'Minor (1-b3-5)',         charNote: 'Natural 6 + b7 · Funk/Rock', jamProg: 'Prog 4 (vi -> ii)',  intervals: [0,2,3,5,7,9,10], labels: ['1','2','b3','4','5','6','b7'] },
    { id: 'phrygian',   name: 'Phrygian',   roman: 'iii',  degIndex: 2, parentOffset: 4,  chordQual: 'Minor (1-b3-5)',         charNote: 'Flat 2 (b2) · Spanish',    jamProg: 'iii Chord Color',      intervals: [0,1,3,5,7,8,10], labels: ['1','b2','b3','4','5','b6','b7'] },
    { id: 'lydian',     name: 'Lydian',     roman: 'IV',   degIndex: 3, parentOffset: 5,  chordQual: 'Major (1-3-5)',          charNote: 'Sharp 4 (#4) · Bright',    jamProg: 'Prog 1 (I -> IV)',     intervals: [0,2,4,6,7,9,11], labels: ['1','2','3','#4','5','6','7'] },
    { id: 'mixolydian', name: 'Mixolydian', roman: 'V',    degIndex: 4, parentOffset: 7,  chordQual: 'Dominant (1-3-5-b7)',    charNote: 'Flat 7 (b7) · Blues/Rock', jamProg: 'Prog 2 (I -> V)',      intervals: [0,2,4,5,7,9,10], labels: ['1','2','3','4','5','6','b7'] },
    { id: 'aeolian',    name: 'Aeolian',    roman: 'vi',   degIndex: 5, parentOffset: 9,  chordQual: 'Natural Minor (1-b3-5)', charNote: 'Flat 6 (b6) + b7',         jamProg: 'Prog 3 (I -> vi)',     intervals: [0,2,3,5,7,8,10], labels: ['1','2','b3','4','5','b6','b7'] },
    { id: 'locrian',    name: 'Locrian',    roman: 'vii°', degIndex: 6, parentOffset: 11, chordQual: 'Half-Dim (1-b3-b5-b7)',  charNote: 'b2 + b5 Tension',          jamProg: 'vii° Tension',         intervals: [0,1,3,5,6,8,10], labels: ['1','b2','b3','4','b5','b6','b7'] }
  ];

  // Resolves any Diatonic Mode, Must-Know/Blues Scale, Melodic Minor Mode, or Exotic Scale
  function resolveScaleDef(scaleOrModeId) {
    const dm = DIATONIC_MODES.find(m => m.id === scaleOrModeId);
    if (dm) {
      return { ...dm, isDiatonicMode: true, parentIntervals: [0, 2, 4, 5, 7, 9, 11], parentLabel: 'Major' };
    }
    const sc = ALL_SCALES.find(s => s.id === scaleOrModeId) || ALL_SCALES[1];
    const mmOffsets = { mm1: 0, mm2: 2, mm3: 3, mm4: 5, mm5: 7, mm6: 9, mm7: 11 };
    if (mmOffsets[sc.id] !== undefined) {
      return {
        ...sc,
        roman: sc.roman || '',
        parentOffset: mmOffsets[sc.id],
        parentIntervals: [0, 2, 3, 5, 7, 9, 11],
        parentLabel: 'Melodic Min',
        charNote: sc.cat,
        chordQual: sc.intervals.includes(3) ? 'Minor Family' : 'Major / Dom Family',
        isDiatonicMode: false
      };
    }
    return {
      ...sc,
      roman: sc.roman || sc.cat || '',
      parentOffset: 0,
      parentIntervals: sc.intervals,
      parentLabel: sc.name,
      charNote: sc.cat || 'Scale',
      chordQual: sc.intervals.includes(3) ? 'Minor Family (1-b3-5)' : (sc.intervals.includes(4) ? 'Major Family (1-3-5)' : 'Symmetrical / Modal'),
      isDiatonicMode: false
    };
  }

  // Builds one of Scotty's 12 Color-Coded Finger Charts (Box 1..12) for ANY Scale or Mode
  function buildModeBoxChart(scaleOrModeId, keyName, boxNum, parentLocked = false) {
    const mode = resolveScaleDef(scaleOrModeId);
    const baseIntervals = parentLocked ? mode.parentIntervals : mode.intervals;
    const lowToHighPcs = [4, 9, 2, 7, 11, 4];    // Low E .. High E pitch classes
    const lowToHighMidis = [40, 45, 50, 55, 59, 64];

    // Canonical Box N has root/parent on Low E at fret boxNum (pc = (4 + boxNum) % 12)
    const canonParentPc = (4 + boxNum) % 12;
    const canonScalePcs = baseIntervals.map(iv => (canonParentPc + iv) % 12);

    const rowsByString = lowToHighPcs.map(strPc =>
      [1, 2, 3, 4, 5].filter(r => canonScalePcs.includes((strPc + r) % 12))
    );
    // Avoid unison B-string row 1 duplicate when G-string row 5 already supplies that pitch (matches p. 38 IONIAN 1)
    if (rowsByString[3].includes(5) && rowsByString[4].includes(1)) {
      rowsByString[4] = rowsByString[4].filter(r => r !== 1);
    }

    const hasIndexShift = rowsByString.some(pts => pts.includes(1));
    const hasFiveSpan = rowsByString.some(pts => pts.includes(1) && pts.includes(5));
    const shiftCount = !hasIndexShift ? 0 : (hasFiveSpan ? 2 : 1);
    const shiftTag = shiftCount === 0 ? '0 Shifts (4-Fret Core)' : (shiftCount === 1 ? '1 Shift (Index Reach)' : '2 Shifts (Index + Reach)');

    // Actual neck placement for the selected key
    const chosenPc = noteToPc(keyName);
    const useOffset = parentLocked || mode.isDiatonicMode;
    const effectiveOffset = useOffset ? mode.parentOffset : 0;
    const parentRootPc = parentLocked ? chosenPc : ((chosenPc - effectiveOffset + 12) % 12);
    const modeRootPc = (parentRootPc + effectiveOffset) % 12;
    const modeRootName = pcToNote(modeRootPc, keyName);
    const parentRootName = pcToNote(parentRootPc, keyName);
    const delta = ((parentRootPc - canonParentPc) % 12 + 12) % 12;
    const startFret = 1 + delta;

    const dotsByString = rowsByString.map((pts, strIdx) => {
      return pts.map(row => {
        // Fingering 1-2-3-4 ergonomic rule
        let finger = row - 1; // 0-shift default: 2->1, 3->2, 4->3, 5->4
        if (hasIndexShift) {
          if (row === 1) finger = 1;
          else if (row === 5) finger = 4;
          else if (row === 4) finger = pts.includes(5) ? 3 : 4;
          else if (row === 2) finger = pts.includes(1) ? 2 : 1;
          else if (row === 3) finger = (pts.includes(1) && pts.includes(2)) ? 3 : (pts.includes(1) && !pts.includes(5) ? 3 : 2);
        }

        const pc = (lowToHighPcs[strIdx] + delta + row) % 12;
        const relToMode = (pc - modeRootPc + 12) % 12;
        const degIdx = mode.intervals.indexOf(relToMode);
        const degLabel = degIdx !== -1 ? mode.labels[degIdx] : '?';
        const meta = getDegreeMeta(relToMode, degLabel);
        const noteName = pcToNote(pc, modeRootName);
        const midi = lowToHighMidis[strIdx] + delta + row;

        return {
          strIdx,
          row,
          actualFret: startFret + (row - 1),
          finger,
          midi,
          noteName,
          degLabel,
          relToMode,
          meta,
          isIndexShiftCol: row === 1
        };
      });
    });

    return {
      boxNum,
      mode,
      modeRootName,
      parentRootName,
      startFret,
      endFret: startFret + 4,
      shiftCount,
      shiftTag,
      hasIndexShift,
      dotsByString,
      allMidis: dotsByString.flat().map(d => d.midi)
    };
  }

  // Finds which canonical Box (1..12) places any Scale/Mode & Key cleanly at targetStartFret (1..12)
  function findBoxNumAtFret(scaleOrModeId, keyName, targetStartFret = 4, parentLocked = false) {
    const mode = resolveScaleDef(scaleOrModeId);
    const chosenPc = noteToPc(keyName);
    const useOffset = parentLocked || mode.isDiatonicMode;
    const effectiveOffset = useOffset ? mode.parentOffset : 0;
    const parentRootPc = parentLocked ? chosenPc : ((chosenPc - effectiveOffset + 12) % 12);
    const delta = ((targetStartFret - 1) % 12 + 12) % 12;
    const canonParentPc = ((parentRootPc - delta) % 12 + 12) % 12;
    const boxNum = ((canonParentPc - 4) % 12 + 12) % 12;
    return boxNum === 0 ? 12 : boxNum;
  }

  // Scotty's Chromatic "Dumb Machine" Path (Lesson 3 p. 7 & 4-Fret Stationary Box)
  function buildChromaticBoxPath(startFret = 5, mode = 'diagonal') {
    const lowToHighMidis = [40, 45, 50, 55, 59, 64];
    const strNames = ['Low E', 'A', 'D', 'G', 'B', 'High E'];
    const stepsAsc = [];
    const safeStart = mode === 'diagonal'
      ? Math.max(5, Math.min(11, Number(startFret) || 5))
      : Math.max(1, Math.min(12, Number(startFret) || 5));

    // In diagonal mode, Index shifts -1 fret on every string cross EXCEPT G(3)->B(4) (tuned Major 3rd!)
    const stringBaseFret = mode === 'diagonal'
      ? [safeStart, safeStart - 1, safeStart - 2, safeStart - 3, safeStart - 3, safeStart - 4]
      : [safeStart, safeStart, safeStart, safeStart, safeStart, safeStart];

    for (let s = 0; s < 6; s++) {
      const f0 = stringBaseFret[s];
      for (let k = 0; k < 4; k++) {
        const fret = f0 + k;
        const midi = lowToHighMidis[s] + fret;
        const pc = midi % 12;
        let shiftTag = 'none';
        if (k === 0 && s > 0 && mode === 'diagonal') {
          shiftTag = s === 4 ? 'gb-bridge' : 'index-shift';
        }
        stepsAsc.push({
          dir: 'asc',
          strIdx: s,
          strName: strNames[s],
          fret,
          finger: k + 1,
          midi,
          pc,
          noteName: CHROMATIC_SHARP[pc],
          pick: (stepsAsc.length % 2 === 0) ? 'Down' : 'Up',
          shiftTag
        });
      }
    }

    const stepsDesc = [];
    for (let s = 5; s >= 0; s--) {
      const f0 = stringBaseFret[s];
      for (let k = 3; k >= 0; k--) {
        const fret = f0 + k;
        const midi = lowToHighMidis[s] + fret;
        const pc = midi % 12;
        let shiftTag = 'none';
        if (k === 3 && s < 5 && mode === 'diagonal') {
          shiftTag = s === 3 ? 'gb-bridge' : 'pinky-shift';
        }
        stepsDesc.push({
          dir: 'desc',
          strIdx: s,
          strName: strNames[s],
          fret,
          finger: k + 1,
          midi,
          pc,
          noteName: CHROMATIC_FLAT[pc],
          pick: ((stepsAsc.length + stepsDesc.length) % 2 === 0) ? 'Down' : 'Up',
          shiftTag
        });
      }
    }

    const allFrets = [...stepsAsc, ...stepsDesc].map(st => st.fret);
    return {
      mode,
      startFret: safeStart,
      minFret: Math.min(...allFrets),
      maxFret: Math.max(...allFrets),
      stepsAsc,
      stepsDesc,
      allSteps: [...stepsAsc, ...stepsDesc]
    };
  }

  // Linear Single-String Scale Path (breaks vertical box tunnel-vision; supports all 42 scales)
  function buildHorizontalScalePath(scaleOrModeId, keyName, stringNum = 6) {
    const mode = resolveScaleDef(scaleOrModeId);
    const strObj = STRINGS.find(s => s.num === stringNum) || STRINGS[5]; // default Low E
    const rootPc = noteToPc(keyName);
    const notes = [];

    for (let fret = 0; fret <= 15; fret++) {
      const midi = strObj.midi + fret;
      const pc = midi % 12;
      const rel = (pc - rootPc + 12) % 12;
      const idx = mode.intervals.indexOf(rel);
      if (idx !== -1) {
        const degLabel = mode.labels[idx];
        const meta = getDegreeMeta(rel, degLabel);
        notes.push({
          fret,
          midi,
          pc,
          noteName: pcToNote(pc, keyName),
          degLabel,
          meta
        });
      }
    }

    for (let i = 0; i < notes.length; i++) {
      if (i < notes.length - 1) {
        const diff = notes[i + 1].fret - notes[i].fret;
        notes[i].stepToNext = diff;
        notes[i].stepLabel = diff === 1 ? 'H' : (diff === 2 ? 'W' : diff + 'f');
      } else {
        notes[i].stepToNext = 0;
        notes[i].stepLabel = '';
      }
    }

    return { mode, keyName, strObj, notes };
  }

  // Generates musical traversal sequences inside any 5-fret Box Chart
  function buildBoxSequence(chart, patternType = 'stepwise') {
    const asc = chart.dotsByString.flat().slice().sort((a, b) => a.midi - b.midi);
    if (!asc.length) return [];

    if (patternType === 'triad') {
      const triadNotes = asc.filter(d => [1, 3, 5].includes(d.meta.deg));
      const seq = triadNotes.length ? triadNotes : asc;
      return [...seq, ...seq.slice(0, -1).reverse()];
    }

    if (patternType === 'thirds') {
      const seq = [];
      for (let i = 0; i < asc.length - 2; i++) {
        seq.push(asc[i], asc[i + 2]);
      }
      for (let i = asc.length - 1; i >= 2; i--) {
        seq.push(asc[i], asc[i - 2]);
      }
      return seq;
    }

    if (patternType === 'groups4') {
      const seq = [];
      for (let i = 0; i <= asc.length - 4; i++) {
        seq.push(asc[i], asc[i + 1], asc[i + 2], asc[i + 3]);
      }
      for (let i = asc.length - 1; i >= 3; i--) {
        seq.push(asc[i], asc[i - 1], asc[i - 2], asc[i - 3]);
      }
      return seq;
    }

    if (patternType === 'pendulum') {
      const rootIdx = Math.max(0, asc.findIndex(d => d.meta.deg === 1));
      const pivot = asc[rootIdx];
      const upper = asc.slice(rootIdx + 1, rootIdx + 8);
      const seq = [];
      upper.forEach(n => seq.push(pivot, n));
      if (upper.length > 1) {
        for (let i = upper.length - 2; i >= 0; i--) seq.push(pivot, upper[i]);
      }
      seq.push(pivot);
      return seq.length ? seq : asc;
    }

    // Default: 'stepwise' up & back down without double-hitting top turnaround
    return [...asc, ...asc.slice(0, -1).reverse()];
  }

  // Compares two Parallel Scales/Modes (same Tonic) inside the exact same neck fret window
  function getParallelMorphComparison(fromScaleId, toScaleId, keyName, anchorStartFret = 4) {
    const boxFrom = findBoxNumAtFret(fromScaleId, keyName, anchorStartFret, false);
    const boxTo = findBoxNumAtFret(toScaleId, keyName, anchorStartFret, false);
    const chartFrom = buildModeBoxChart(fromScaleId, keyName, boxFrom, false);
    const chartTo = buildModeBoxChart(toScaleId, keyName, boxTo, false);

    const flatFrom = chartFrom.dotsByString.flat();
    const flatTo = chartTo.dotsByString.flat();
    const fromKeys = new Set(flatFrom.map(d => `${d.strIdx}-${d.actualFret}`));
    const toKeys = new Set(flatTo.map(d => `${d.strIdx}-${d.actualFret}`));

    // Ghost dots: positions present in chartFrom that disappeared in chartTo
    const ghostDots = flatFrom
      .filter(d => !toKeys.has(`${d.strIdx}-${d.actualFret}`))
      .map(d => ({ strIdx: d.strIdx, row: d.row, label: d.degLabel, noteName: d.noteName }));

    // Moved-in / added dots: new fret positions in chartTo not present in chartFrom
    const changedKeys = new Set(
      flatTo.filter(d => !fromKeys.has(`${d.strIdx}-${d.actualFret}`)).map(d => `${d.strIdx}-${d.row}`)
    );

    const changedDegrees = [];
    const ivA = chartFrom.mode.intervals;
    const ivB = chartTo.mode.intervals;
    if (ivA.length === ivB.length) {
      for (let i = 0; i < ivA.length; i++) {
        if (ivA[i] !== ivB[i]) {
          const diff = ivB[i] - ivA[i];
          changedDegrees.push({
            from: chartFrom.mode.labels[i],
            to: chartTo.mode.labels[i],
            dir: diff > 0 ? `+${diff} fret` : `${diff} fret`
          });
        }
      }
    } else {
      ivA.forEach((iv, i) => {
        if (!ivB.includes(iv)) changedDegrees.push({ from: chartFrom.mode.labels[i], to: '—', dir: 'Removed' });
      });
      ivB.forEach((iv, i) => {
        if (!ivA.includes(iv)) changedDegrees.push({ from: '—', to: chartTo.mode.labels[i], dir: 'Added Note' });
      });
    }

    return {
      chartFrom,
      chartTo,
      ghostDots,
      changedKeys,
      changedDegrees
    };
  }

  const ICONS = {
    brand:     '<path d="M14.5 3.5a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8l-2.3 2.3a4 4 0 0 1-4.8.6L8.2 17.6a3 3 0 1 1-3.8-3.8l5.2-5.2a4 4 0 0 1 .6-4.8Z"/><circle cx="7" cy="17" r="1"/>',
    calendar:  '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    target:    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    compass:   '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>',
    ruler:     '<path d="M3 8h18v8H3z"/><path d="M7 8v3M11 8v4M15 8v3M19 8v3"/>',
    neck:      '<rect x="2" y="6" width="20" height="12" rx="2"/><line x1="7" y1="6" x2="7" y2="18"/><line x1="12" y1="6" x2="12" y2="18"/><line x1="17" y1="6" x2="17" y2="18"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="2" y1="14" x2="22" y2="14"/>',
    grid:      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    chord:     '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    circle:    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><line x1="12" y1="3" x2="12" y2="8.5"/>',
    waveform:  '<path d="M3 12h3l2.5-6 4 12 3-8 2 2h3.5"/>',
    volume:    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    play:      '<polygon points="6 4 20 12 6 20 6 4"/>',
    stop:      '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
    pause:     '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    check:     '<polyline points="20 6 9 17 4 12"/>',
    x:         '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    menu:      '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    expand:    '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
    chevLeft:  '<polyline points="15 18 9 12 15 6"/>',
    chevRight: '<polyline points="9 18 15 12 9 6"/>',
    arrowRight:'<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    grad:      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
    book:      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    ear:       '<path d="M6 8.5a6 6 0 1 1 12 0c0 2.5-1.5 3.5-2.5 5-.7 1-.9 2.2-1 3.5a2 2 0 0 1-4 0"/><path d="M10 8.5a2 2 0 1 1 4 0"/>',
    search:    '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    clock:     '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    sliders:   '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>',
    streak:    '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'
  };

  function icon(name, size = 15, extraCls = '') {
    const body = ICONS[name] || ICONS.circle;
    return `<svg class="studio-ico ${extraCls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  AUG.icon = icon;
  AUG.theory = {
    CHROMATIC_SHARP,
    CHROMATIC_FLAT,
    DISPLAY_DUAL,
    STRINGS,
    DEGREE_INFO,
    INTERVALS_13,
    MUST_KNOW_SCALES,
    MELODIC_MINOR_MODES,
    EXOTIC_SCALES,
    ALL_SCALES,
    DIATONIC_MODES,
    CHORD_FORMULAS,
    CAGED_FORMS,
    CIRCLE_OF_FIFTHS,
    HARMONIZATIONS,
    PENTATONIC_BOXES,
    noteToPc,
    pcToNote,
    getDegreeMeta,
    buildHarmonizedChords,
    buildModeBoxChart,
    findBoxNumAtFret,
    buildChromaticBoxPath,
    buildHorizontalScalePath,
    buildBoxSequence,
    getParallelMorphComparison,
    midiToFreq
  };
})();
