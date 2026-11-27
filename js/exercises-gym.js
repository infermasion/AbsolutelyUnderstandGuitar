(function () {
  const AUG = (window.AUG = window.AUG || {});

  const gymState = {
    activeTab: 'warmup', // warmup | switcher | sniper | ear | speller | decoder | exams
    // Warmup
    spiderPattern: '1-2-3-4',
    spiderStep: 0,
    spiderRunning: false,
    spiderTimer: null,
    // Switcher
    pairA: 'G',
    pairB: 'D',
    switchCount: 0,
    switchSeconds: 60,
    switchRemaining: 60,
    switchRunning: false,
    switchInterval: null,
    // Note Sniper
    sniperStrings: 'ea', // ea | dg | all
    sniperTarget: null,
    sniperScore: 0,
    sniperTotal: 0,
    sniperStreak: 0,
    sniperMsg: 'Click the requested note on the fretboard!',
    // Interval Ear
    earMode: 'melodic', // melodic | harmonic | rule9
    earQ: null,
    earScore: 0,
    earTotal: 0,
    earMsg: 'Press "Play Interval" and identify what you hear.',
    // Speller
    spellerQ: null,
    spellerScore: 0,
    spellerTotal: 0,
    spellerMsg: '',
    // Decoder
    decQ: null,
    decScore: 0,
    decTotal: 0,
    decMsg: '',
    // Exams
    examType: 'l11', // l11 | l32
    examRevealed: {}
  };

  function getPB(key, fallback = 0) {
    try { return Number(localStorage.getItem('aug_pb_' + key)) || fallback; } catch { return fallback; }
  }
  function setPB(key, val) {
    try { localStorage.setItem('aug_pb_' + key, String(val)); } catch {}
  }

  function render(container) {
    if (!container) return;
    const tabs = [
      { id: 'warmup',   ico: 'sliders',  label: 'Warm-Up &amp; Spider/Triads' },
      { id: 'switcher', ico: 'clock',    label: '1-Min Chord Switcher' },
      { id: 'sniper',   ico: 'target',   label: 'Fretboard Note Sniper' },
      { id: 'ear',      ico: 'ear',      label: 'Interval Ear &amp; Rule of 9' },
      { id: 'speller',  ico: 'ruler',    label: 'Slide Rule Spelling Quiz' },
      { id: 'decoder',  ico: 'search',   label: 'CAGED Shape Decoder' },
      { id: 'exams',    ico: 'grad',     label: 'AUG Official Exams (L11 &amp; L32)' }
    ];

    container.innerHTML = `
      <div class="gym-header">
        <div>
          <h1 style="margin:0 0 4px;font-size:23px;display:flex;align-items:center;gap:9px;">${AUG.icon('target', 20)} Exercises Gym &amp; Practice Studio</h1>
          <p style="margin:0;color:var(--text-secondary);font-size:13.5px;">
            Active drills blending Scotty West’s AUG curriculum with Spider warm-ups, 1-Minute Chord Changes, Triad Arpeggios, Ear Training, and both official Handbook Exams. Use the <strong>Drum Machine bar below</strong> on every physical drill!
          </p>
        </div>
      </div>
      <div class="gym-tabs">
        ${tabs.map(t => `<button class="gym-tab ${gymState.activeTab === t.id ? 'active' : ''}" data-gym-tab="${t.id}">${AUG.icon(t.ico, 14)} ${t.label}</button>`).join('')}
      </div>
      <div class="drill-stage" id="gymStage"></div>
    `;

    container.querySelectorAll('[data-gym-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopWarmupCursor();
        gymState.activeTab = btn.dataset.gymTab;
        render(container);
      });
    });

    const stage = container.querySelector('#gymStage');
    if (gymState.activeTab === 'warmup') renderWarmup(stage);
    else if (gymState.activeTab === 'switcher') renderSwitcher(stage);
    else if (gymState.activeTab === 'sniper') renderSniper(stage);
    else if (gymState.activeTab === 'ear') renderEarTrainer(stage);
    else if (gymState.activeTab === 'speller') renderSpeller(stage);
    else if (gymState.activeTab === 'decoder') renderDecoder(stage);
    else if (gymState.activeTab === 'exams') renderExams(stage);
  }

  // =========================================================
  // 1. WARM-UP, SPIDER DRILL & TRIAD ARPEGGIO PICKING
  // =========================================================
  function stopWarmupCursor() {
    gymState.spiderRunning = false;
    if (gymState.spiderTimer) { clearInterval(gymState.spiderTimer); gymState.spiderTimer = null; }
  }

  function renderWarmup(stage) {
    const patterns = {
      '1-2-3-4': { name: 'Classic Chromatic Spider (1-2-3-4)', seq: [1,2,3,4], tip: 'Keep all 4 fingers hovering close to the frets; strict Down-Up alternate picking.' },
      '1-3-2-4': { name: 'Finger Independence (1-3-2-4)', seq: [1,3,2,4], tip: 'Eliminates ring/pinky sympathetic tension—great before Lesson 15 scale boxes.' },
      '4-3-2-1': { name: 'Descending Pinky Control (4-3-2-1)', seq: [4,3,2,1], tip: 'Practice Pinky Shifts when descending from string 1 to string 6 (Handbook p. 7).' },
      'triad-arp': { name: 'Triad Arpeggio Picking (Strings 3-2-1-2)', seq: ['Str3 (1)', 'Str2 (3)', 'Str1 (5)', 'Str2 (3)'], tip: 'Sweep smoothly through C Major Root/1st/2nd inversions at 75 BPM.' }
    };
    const p = patterns[gymState.spiderPattern];

    stage.innerHTML = `
      <div class="grid-2">
        <div class="card card-elevated">
          <h3>${AUG.icon('sliders', 16)} Technique &amp; Picking Generator</h3>
          <p style="font-size:13px;color:var(--text-secondary);">Syncs automatically to the <strong>Bottom Drum Machine BPM (${AUG.audio.getState().bpm} BPM)</strong>.</p>
          <label class="ctrl-label" style="margin-bottom:12px;"><span>Choose Drill</span>
            <select id="wuPatternSel">
              ${Object.entries(patterns).map(([k, v]) => `<option value="${k}" ${gymState.spiderPattern === k ? 'selected' : ''}>${v.name}</option>`).join('')}
            </select>
          </label>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0;">
            ${p.seq.map((step, i) => `
              <div class="wu-cell" data-wu-idx="${i}" style="padding:18px 8px;border-radius:12px;text-align:center;background:var(--bg-inset);border:2px solid ${gymState.spiderRunning && gymState.spiderStep % 4 === i ? 'var(--accent)' : 'var(--border-subtle)'};">
                <div style="font-size:10px;color:var(--text-muted);text-transform:uppercase;">Beat ${i + 1} (${i % 2 === 0 ? 'Down' : 'Up'})</div>
                <strong style="font-size:20px;font-family:var(--font-mono);color:var(--accent-bright);">${step}</strong>
              </div>
            `).join('')}
          </div>
          <p style="font-size:12.5px;color:var(--text-secondary);">${p.tip}</p>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button class="btn-primary btn-sm" id="wuStartBtn">${gymState.spiderRunning ? `${AUG.icon('stop', 13)} Stop Guide` : `${AUG.icon('play', 13)} Start Beat Guide &amp; Audio`}</button>
            <button class="btn-secondary btn-sm" id="wuDrumsBtn">${AUG.icon('waveform', 13)} Toggle Drum Machine</button>
          </div>
        </div>

        <div class="card card-elevated">
          <h3>${AUG.icon('calendar', 16)} Recommended 25-Minute Daily Routine</h3>
          <ul class="concept-list">
            <li><strong>3 mins — Spider &amp; Shifts:</strong> Run 1-2-3-4 &amp; 1-3-2-4 across all 6 strings with alternate picking.</li>
            <li><strong>5 mins — 1-Minute Chord Changes:</strong> Switch a target chord pair cleanly with drums &amp; beat your PB.</li>
            <li><strong>5 mins — Note Sniper:</strong> Locate target notes on Low E &amp; A strings (then full neck).</li>
            <li><strong>5 mins — Interval Ear + Slide Rule:</strong> Hear 10 random intervals and spell 3 chords/modes.</li>
            <li><strong>7 mins — Song / Mode Jam:</strong> Finish a whole song or solo over the Bottom Jam Looper!</li>
          </ul>
        </div>
      </div>
    `;

    stage.querySelector('#wuPatternSel').addEventListener('change', (e) => {
      gymState.spiderPattern = e.target.value;
      renderWarmup(stage);
    });
    stage.querySelector('#wuDrumsBtn').addEventListener('click', () => {
      if (AUG.app) AUG.app.toggleDrums();
    });
    stage.querySelector('#wuStartBtn').addEventListener('click', () => {
      if (gymState.spiderRunning) {
        stopWarmupCursor();
        renderWarmup(stage);
        return;
      }
      gymState.spiderRunning = true;
      gymState.spiderStep = 0;
      const tick = () => {
        const bpm = AUG.audio.getState().bpm;
        const idx = gymState.spiderStep % 4;
        if (gymState.spiderPattern === 'triad-arp') {
          const arp = [60, 64, 67, 64];
          AUG.audio.playMidi(arp[idx], null, 0.45, 0.24);
        } else {
          const base = 45 + (p.seq[idx] - 1);
          AUG.audio.playMidi(base, null, 0.35, 0.22);
        }
        stage.querySelectorAll('.wu-cell').forEach((c, ci) => {
          c.style.borderColor = ci === idx ? 'var(--accent)' : 'var(--border-subtle)';
        });
        gymState.spiderStep++;
        clearInterval(gymState.spiderTimer);
        gymState.spiderTimer = setInterval(tick, (60 / bpm) * 1000);
      };
      tick();
      renderWarmup(stage);
    });
  }

  // =========================================================
  // 2. 1-MINUTE CHORD SWITCHER & STRUMMING COACH
  // =========================================================
  function renderSwitcher(stage) {
    const chords = ['G', 'C', 'D', 'Em', 'Am', 'E', 'A', 'Dm', 'F (Barre)', 'Bm (Barre)'];
    const pbKey = `${gymState.pairA}_${gymState.pairB}`;
    const pb = getPB(pbKey, 0);

    stage.innerHTML = `
      <div class="stat-bar">
        <div class="stat-box"><small>Time Left</small><strong id="swTimerVal">${gymState.switchRemaining}s</strong></div>
        <div class="stat-box"><small>Clean Switches</small><strong id="swCountVal">${gymState.switchCount}</strong></div>
        <div class="stat-box"><small>Personal Best (${gymState.pairA} ↔ ${gymState.pairB})</small><strong>${pb}</strong></div>
      </div>

      <div class="grid-2">
        <div class="card card-elevated">
          <h3>${AUG.icon('clock', 16)} Chord Pair &amp; Timer (JustinGuitar + AUG p. 12)</h3>
          <p style="font-size:13px;color:var(--text-secondary);">Switch cleanly back and forth between two chords for 1 minute (or 5 mins with drums per p. 12). Count ONLY clean rings!</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0;">
            <label class="ctrl-label"><span>Chord 1</span><select id="swPairA">${chords.map(c => `<option ${gymState.pairA === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
            <label class="ctrl-label"><span>Chord 2</span><select id="swPairB">${chords.map(c => `<option ${gymState.pairB === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
            <label class="ctrl-label"><span>Duration</span>
              <select id="swDurSel">
                <option value="60" ${gymState.switchSeconds === 60 ? 'selected' : ''}>1-Minute Sprint</option>
                <option value="300" ${gymState.switchSeconds === 300 ? 'selected' : ''}>5-Min AUG Marathon (p. 12)</option>
              </select>
            </label>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
            <button class="btn-primary" id="swStartBtn">${gymState.switchRunning ? `${AUG.icon('pause', 13)} Pause` : `${AUG.icon('play', 13)} Start Timer + Drums`}</button>
            <button class="btn-secondary" id="swTapChangeBtn">+1 Clean Switch (Spacebar)</button>
            <button class="btn-ghost" id="swResetBtn">Reset</button>
          </div>
        </div>

        <div class="card card-elevated">
          <h3>${AUG.icon('chord', 16)} Current Target Pair</h3>
          <div style="display:flex;align-items:center;justify-content:center;gap:22px;padding:24px 10px;">
            <div style="padding:18px 26px;border-radius:14px;background:var(--bg-inset);border:2px solid var(--deg-1);text-align:center;">
              <small style="color:var(--text-muted);display:block;">CHORD A</small>
              <strong style="font-size:28px;">${gymState.pairA}</strong>
            </div>
            <span style="font-size:24px;color:var(--accent);">⇄</span>
            <div style="padding:18px 26px;border-radius:14px;background:var(--bg-inset);border:2px solid var(--deg-5);text-align:center;">
              <small style="color:var(--text-muted);display:block;">CHORD B</small>
              <strong style="font-size:28px;">${gymState.pairB}</strong>
            </div>
          </div>
          <p style="margin:0;font-size:12.5px;color:var(--text-secondary);"><strong>Scotty’s Tip:</strong> Think AHEAD to the next chord while strumming the current one, and "Bail" cleanly to hit Beat 1!</p>
        </div>
      </div>
    `;

    stage.querySelector('#swPairA').addEventListener('change', e => { gymState.pairA = e.target.value; renderSwitcher(stage); });
    stage.querySelector('#swPairB').addEventListener('change', e => { gymState.pairB = e.target.value; renderSwitcher(stage); });
    stage.querySelector('#swDurSel').addEventListener('change', e => {
      gymState.switchSeconds = Number(e.target.value);
      gymState.switchRemaining = gymState.switchSeconds;
      renderSwitcher(stage);
    });

    stage.querySelector('#swTapChangeBtn').addEventListener('click', () => {
      gymState.switchCount++;
      if (gymState.switchCount > getPB(pbKey, 0)) setPB(pbKey, gymState.switchCount);
      const el = stage.querySelector('#swCountVal');
      if (el) el.textContent = gymState.switchCount;
    });

    stage.querySelector('#swResetBtn').addEventListener('click', () => {
      clearInterval(gymState.switchInterval);
      gymState.switchRunning = false;
      gymState.switchCount = 0;
      gymState.switchRemaining = gymState.switchSeconds;
      renderSwitcher(stage);
    });

    stage.querySelector('#swStartBtn').addEventListener('click', () => {
      if (gymState.switchRunning) {
        clearInterval(gymState.switchInterval);
        gymState.switchRunning = false;
        renderSwitcher(stage);
        return;
      }
      if (!AUG.audio.getState().isPlaying && AUG.app) AUG.app.toggleDrums();
      gymState.switchRunning = true;
      gymState.switchInterval = setInterval(() => {
        gymState.switchRemaining--;
        const tEl = stage.querySelector('#swTimerVal');
        if (tEl) tEl.textContent = gymState.switchRemaining + 's';
        if (gymState.switchRemaining <= 0) {
          clearInterval(gymState.switchInterval);
          gymState.switchRunning = false;
          if (gymState.switchCount > getPB(pbKey, 0)) setPB(pbKey, gymState.switchCount);
          renderSwitcher(stage);
        }
      }, 1000);
      renderSwitcher(stage);
    });
  }

  // =========================================================
  // 3. FRETBOARD NOTE SNIPER ("DUMB MACHINE" TRAINER)
  // =========================================================
  function pickSniperTarget() {
    const T = AUG.theory;
    const pool = T.CHROMATIC_SHARP;
    const strPools = {
      ea: [6, 5],
      dg: [4, 3],
      be: [2, 1],
      all: [1, 2, 3, 4, 5, 6]
    };
    const allowed = strPools[gymState.sniperStrings] || [6, 5];
    const strNum = allowed[Math.floor(Math.random() * allowed.length)];
    const note = pool[Math.floor(Math.random() * pool.length)];
    gymState.sniperTarget = { strNum, note };
  }

  function renderSniper(stage) {
    if (!gymState.sniperTarget) pickSniperTarget();
    const T = AUG.theory;
    const leftHanded = AUG.app ? AUG.app.getState().leftHanded : false;
    const frets = Array.from({ length: 13 }, (_, i) => i);
    const targetStrObj = T.STRINGS.find(s => s.num === gymState.sniperTarget.strNum);

    const gridRows = T.STRINGS.map(str => {
      const isTargetRow = str.num === gymState.sniperTarget.strNum;
      return `<div class="string-row" style="${isTargetRow ? 'box-shadow:inset 0 0 0 2px var(--accent);' : 'opacity:0.55;'}">
        <div style="font-weight:800;font-size:11px;text-align:center;background:var(--bg-elevated);height:100%;display:grid;place-items:center;z-index:2;">${str.name}</div>
        <div class="string-wire" style="height:${str.gauge}px;"></div>
        ${frets.map(f => `<div class="fret-cell ${f === 0 ? 'nut-cell' : ''}" data-snp-str="${str.num}" data-snp-fret="${f}" title="String ${str.num}, Fret ${f}">
          ${f === 0 ? str.note : ''}
        </div>`).join('')}
      </div>`;
    }).join('');

    stage.innerHTML = `
      <div class="stat-bar">
        <div class="stat-box"><small>Score</small><strong>${gymState.sniperScore} / ${gymState.sniperTotal}</strong></div>
        <div class="stat-box"><small>Streak</small><strong style="display:inline-flex;align-items:center;gap:5px;">${AUG.icon('streak', 16)} ${gymState.sniperStreak}</strong></div>
        <div class="stat-box" style="flex:1;"><small>Find This Note</small><strong style="font-size:20px;">${gymState.sniperTarget.note} on ${targetStrObj.name} String (String ${targetStrObj.num})</strong></div>
      </div>

      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
        <label class="ctrl-label"><span>String Focus</span>
          <select id="snpPoolSel">
            <option value="ea" ${gymState.sniperStrings === 'ea' ? 'selected' : ''}>Low E &amp; A Strings (Bar Chord Roots!)</option>
            <option value="dg" ${gymState.sniperStrings === 'dg' ? 'selected' : ''}>D &amp; G Strings</option>
            <option value="be" ${gymState.sniperStrings === 'be' ? 'selected' : ''}>B &amp; High E Strings</option>
            <option value="all" ${gymState.sniperStrings === 'all' ? 'selected' : ''}>All 6 Strings</option>
          </select>
        </label>
        <div style="font-weight:700;color:var(--accent-bright);">${gymState.sniperMsg}</div>
      </div>

      <div class="fretboard-wrap">
        <div class="fretboard-grid ${leftHanded ? 'left-handed' : ''}" style="min-width:780px;">
          <div class="fret-numbers-row" style="grid-template-columns:54px repeat(13,1fr);">
            <span>Str</span>${frets.map(f => `<span>${f === 0 ? 'Open' : f}</span>`).join('')}
          </div>
          ${gridRows.replace(/grid-template-columns:[^;]+/g, '')}
        </div>
      </div>
    `;
    // Force 13-fret grid columns cleanly
    stage.querySelectorAll('.string-row, .fret-numbers-row').forEach(r => {
      r.style.gridTemplateColumns = '54px repeat(13, 1fr)';
    });

    stage.querySelector('#snpPoolSel').addEventListener('change', e => {
      gymState.sniperStrings = e.target.value;
      pickSniperTarget();
      renderSniper(stage);
    });

    stage.querySelectorAll('[data-snp-fret]').forEach(cell => {
      cell.addEventListener('click', () => {
        const strNum = Number(cell.dataset.snpStr);
        const fret = Number(cell.dataset.snpFret);
        const strObj = T.STRINGS.find(s => s.num === strNum);
        const pc = (strObj.pc + fret) % 12;
        const clickedNote = T.CHROMATIC_SHARP[pc];
        AUG.audio.playMidi(strObj.midi + fret);

        gymState.sniperTotal++;
        if (strNum === gymState.sniperTarget.strNum && clickedNote === gymState.sniperTarget.note) {
          gymState.sniperScore++;
          gymState.sniperStreak++;
          gymState.sniperMsg = `Correct — ${clickedNote} is Fret ${fret} on ${strObj.name}.`;
          pickSniperTarget();
        } else {
          gymState.sniperStreak = 0;
          gymState.sniperMsg = `Missed — You clicked ${clickedNote} (String ${strObj.name}, Fret ${fret}). Try again!`;
        }
        renderSniper(stage);
      });
    });
  }

  // =========================================================
  // 4. INTERVAL EAR TRAINER & RULE OF 9
  // =========================================================
  function pickEarQ() {
    const ivs = AUG.theory.INTERVALS_13.slice(1); // 1..12 semitones
    const target = ivs[Math.floor(Math.random() * ivs.length)];
    const baseMidi = 52 + Math.floor(Math.random() * 10);
    gymState.earQ = { target, baseMidi, answered: false };
  }

  function renderEarTrainer(stage) {
    if (!gymState.earQ) pickEarQ();
    const T = AUG.theory;
    const q = gymState.earQ;
    const isRule9 = gymState.earMode === 'rule9';

    const choices = T.INTERVALS_13.slice(1).map(iv =>
      `<button class="quiz-opt-btn" data-ear-ans="${iv.name}">${isRule9 ? iv.name : `${iv.name} (${iv.deg})`}</button>`
    ).join('');

    stage.innerHTML = `
      <div class="stat-bar">
        <div class="stat-box"><small>Accuracy</small><strong>${gymState.earScore} / ${gymState.earTotal}</strong></div>
        <div class="stat-box" style="flex:1;"><small>Mode</small><strong>${isRule9 ? 'Inverted Intervals ("Rule of 9", p. 27)' : (gymState.earMode === 'harmonic' ? 'Harmonic Intervals (Simultaneous)' : 'Melodic Intervals (Sequential)')}</strong></div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px;">
        <label class="ctrl-label"><span>Trainer Mode</span>
          <select id="earModeSel">
            <option value="melodic" ${gymState.earMode === 'melodic' ? 'selected' : ''}>Melodic Ear Training (2 Notes in Sequence)</option>
            <option value="harmonic" ${gymState.earMode === 'harmonic' ? 'selected' : ''}>Harmonic Ear Training (2 Notes Together)</option>
            <option value="rule9" ${gymState.earMode === 'rule9' ? 'selected' : ''}>Inverted Intervals ("Rule of 9" Quiz)</option>
          </select>
        </label>
        ${!isRule9 ? `<button class="btn-primary btn-sm" id="earPlayBtn">${AUG.icon('volume', 13)} Play Interval</button>` : ''}
        <button class="btn-secondary btn-sm" id="earNextBtn">Next Question ${AUG.icon('arrowRight', 13)}</button>
      </div>

      <div class="card card-elevated">
        <h3 style="margin:0 0 6px;">${isRule9 ? `What is the INVERSION of a ${q.target.name}?` : 'Listen and select the interval you hear:'}</h3>
        <p style="margin:0;color:var(--accent-bright);font-weight:700;">${gymState.earMsg}</p>
        <div class="quiz-options">${choices}</div>
      </div>
    `;

    stage.querySelector('#earModeSel').addEventListener('change', e => {
      gymState.earMode = e.target.value;
      pickEarQ();
      gymState.earMsg = gymState.earMode === 'rule9' ? 'Remember: Numbers add to 9, Major ↔ Minor!' : 'Press "Play Interval" to listen.';
      renderEarTrainer(stage);
    });

    const playBtn = stage.querySelector('#earPlayBtn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        AUG.audio.playInterval(q.baseMidi, q.target.semitones, gymState.earMode === 'harmonic');
      });
    }

    stage.querySelector('#earNextBtn').addEventListener('click', () => {
      pickEarQ();
      gymState.earMsg = isRule9 ? 'Remember: Numbers add to 9, Major ↔ Minor!' : 'Press "Play Interval" to listen.';
      renderEarTrainer(stage);
    });

    stage.querySelectorAll('[data-ear-ans]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (q.answered) return;
        q.answered = true;
        gymState.earTotal++;
        const expected = isRule9 ? q.target.inverted : q.target.name;
        const chosen = btn.dataset.earAns;
        if (chosen === expected) {
          gymState.earScore++;
          btn.classList.add('correct');
          gymState.earMsg = `Correct — ${expected} (${q.target.songCue})`;
        } else {
          btn.classList.add('wrong');
          gymState.earMsg = `Incorrect — Answer was ${expected}. (${q.target.songCue})`;
        }
        renderEarTrainer(stage);
      });
    });
  }

  // =========================================================
  // 5. SLIDE RULE & CHORD/SCALE SPELLING QUIZ
  // =========================================================
  function pickSpellerQ() {
    const T = AUG.theory;
    const keys = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb'];
    const key = keys[Math.floor(Math.random() * keys.length)];
    const type = Math.random() < 0.5 ? 'diatonic' : 'chord';

    if (type === 'diatonic') {
      const chords = T.buildHarmonizedChords(key, 'major');
      const idx = Math.floor(Math.random() * chords.length);
      const ans = chords[idx].triadName;
      const distractors = T.CHROMATIC_SHARP.slice(0, 3).map(n => n + (Math.random() < 0.5 ? 'm' : ''));
      const opts = Array.from(new Set([ans, ...distractors])).slice(0, 4).sort();
      gymState.spellerQ = {
        key,
        prompt: `In the Key of ${key} Major, what is the ${chords[idx].roman} (${chords[idx].mode}) triad?`,
        answer: ans,
        options: opts,
        answered: false
      };
    } else {
      const pool = T.CHORD_FORMULAS.slice(0, 18);
      const cf = pool[Math.floor(Math.random() * pool.length)];
      const rootPc = T.noteToPc(key);
      const ans = cf.intervals.map(iv => T.pcToNote((rootPc + iv) % 12, key)).join(' – ');
      const fake1 = cf.intervals.map(iv => T.pcToNote((rootPc + iv + 1) % 12, key)).join(' – ');
      const fake2 = cf.intervals.map((iv, i) => T.pcToNote((rootPc + iv + (i === 1 ? 1 : 0)) % 12, key)).join(' – ');
      const fake3 = cf.intervals.map((iv, i) => T.pcToNote((rootPc + iv + (i === 2 ? 2 : 0)) % 12, key)).join(' – ');
      const opts = Array.from(new Set([ans, fake1, fake2, fake3])).sort();
      gymState.spellerQ = {
        key,
        prompt: `Spell a ${key}${cf.suffix} (${cf.name}) chord using Scotty’s Slide Rule logic:`,
        answer: ans,
        options: opts,
        answered: false
      };
    }
  }

  function renderSpeller(stage) {
    if (!gymState.spellerQ) pickSpellerQ();
    const q = gymState.spellerQ;

    stage.innerHTML = `
      <div class="stat-bar">
        <div class="stat-box"><small>Score</small><strong>${gymState.spellerScore} / ${gymState.spellerTotal}</strong></div>
        <div class="stat-box" style="flex:1;"><small>Verify Tool</small><strong>Try mentally first, or click "Check on Slide Rule"</strong></div>
      </div>

      <div class="card card-elevated">
        <h3 style="margin:0 0 8px;">${q.prompt}</h3>
        <p style="margin:0;color:var(--accent-bright);font-weight:700;">${gymState.spellerMsg}</p>
        <div class="quiz-options">
          ${q.options.map(o => `<button class="quiz-opt-btn" data-sp-opt="${o}">${o}</button>`).join('')}
        </div>
        <div style="display:flex;gap:10px;margin-top:16px;">
          <button class="btn-secondary btn-sm" id="spCheckSlideBtn">${AUG.icon('ruler', 13)} Check on Slide Rule (${q.key})</button>
          <button class="btn-primary btn-sm" id="spNextBtn">Next Question ${AUG.icon('arrowRight', 13)}</button>
        </div>
      </div>
    `;

    stage.querySelector('#spCheckSlideBtn').addEventListener('click', () => {
      AUG.diagrams.setState({ key: q.key, harm: 'major' });
      if (AUG.app) AUG.app.openQuickDrawer('slide-rule');
    });

    stage.querySelector('#spNextBtn').addEventListener('click', () => {
      pickSpellerQ();
      gymState.spellerMsg = '';
      renderSpeller(stage);
    });

    stage.querySelectorAll('[data-sp-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (q.answered) return;
        q.answered = true;
        gymState.spellerTotal++;
        if (btn.dataset.spOpt === q.answer) {
          gymState.spellerScore++;
          gymState.spellerMsg = `Spot on — ${q.answer}`;
        } else {
          gymState.spellerMsg = `Incorrect — Correct spelling: ${q.answer}`;
        }
        renderSpeller(stage);
      });
    });
  }

  // =========================================================
  // 6. CAGED & "WORK BACKWARDS" SHAPE DECODER (Lesson 5)
  // =========================================================
  function pickDecoderQ() {
    const T = AUG.theory;
    const forms = ['E', 'A', 'D'];
    const types = ['Major', 'Minor', '7', 'Min7', 'Maj7'];
    const form = forms[Math.floor(Math.random() * forms.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const shift = 1 + Math.floor(Math.random() * 8);
    const formObj = T.CAGED_FORMS[form];
    const rootPc = (formObj.openRootPc + shift) % 12;
    const rootNote = T.CHROMATIC_SHARP[rootPc];
    const ans = `${rootNote} ${type} (${form} Form)`;

    const dist1 = `${T.CHROMATIC_SHARP[(rootPc + 2) % 12]} ${type} (${form} Form)`;
    const dist2 = `${rootNote} ${types[(types.indexOf(type) + 1) % types.length]} (${form} Form)`;
    const dist3 = `${rootNote} ${type} (${forms[(forms.indexOf(form) + 1) % forms.length]} Form)`;
    const opts = Array.from(new Set([ans, dist1, dist2, dist3])).sort();

    const sh = formObj.shapes[type];
    const actualFrets = sh.frets.map(f => (f < 0 ? -1 : f + shift));
    gymState.decQ = { actualFrets, fingers: sh.fingers, shift, ans, opts, answered: false };
  }

  function renderDecoder(stage) {
    if (!gymState.decQ) pickDecoderQ();
    const q = gymState.decQ;

    stage.innerHTML = `
      <div class="stat-bar">
        <div class="stat-box"><small>Score</small><strong>${gymState.decScore} / ${gymState.decTotal}</strong></div>
        <div class="stat-box" style="flex:1;"><small>Lesson 5 Skill (p. 11)</small><strong>Identify Root + Chord Type + Finger Form from the neck shape!</strong></div>
      </div>

      <div class="grid-2">
        <div class="card card-elevated" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
          ${AUG.diagrams.renderChordSvg(q.actualFrets, q.fingers, q.shift, 'Mystery Chord')}
          <button class="btn-secondary btn-sm" id="decHearBtn" style="margin-top:10px;">${AUG.icon('volume', 13)} Hear Mystery Chord</button>
        </div>
        <div class="card card-elevated">
          <h3>Name this movable bar chord:</h3>
          <p style="color:var(--accent-bright);font-weight:700;">${gymState.decMsg}</p>
          <div class="quiz-options">
            ${q.opts.map(o => `<button class="quiz-opt-btn" data-dec-opt="${o}">${o}</button>`).join('')}
          </div>
          <button class="btn-primary btn-sm" id="decNextBtn" style="margin-top:16px;">Next Shape ${AUG.icon('arrowRight', 13)}</button>
        </div>
      </div>
    `;

    stage.querySelector('#decHearBtn').addEventListener('click', () => {
      AUG.audio.playChordMidis(AUG.diagrams.chordShapeToMidis(q.actualFrets), false);
    });
    stage.querySelector('#decNextBtn').addEventListener('click', () => {
      pickDecoderQ();
      gymState.decMsg = '';
      renderDecoder(stage);
    });
    stage.querySelectorAll('[data-dec-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (q.answered) return;
        q.answered = true;
        gymState.decTotal++;
        if (btn.dataset.decOpt === q.ans) {
          gymState.decScore++;
          gymState.decMsg = `Correct — ${q.ans}`;
        } else {
          gymState.decMsg = `Incorrect — It was ${q.ans}. Check the Red Root string & fret!`;
        }
        renderDecoder(stage);
      });
    });
  }

  // =========================================================
  // 7. OFFICIAL AUG EXAMS (Lesson 11: 29 Qs & Lesson 32: 48 Qs)
  // =========================================================
  function renderExams(stage) {
    const C = AUG.curriculum;
    const isL11 = gymState.examType === 'l11';
    const items = isL11 ? C.LESSON_11_QUIZ : C.FINAL_EXAM;

    const listHtml = items.map((item, idx) => {
      const key = `${gymState.examType}_${idx}`;
      const revealed = !!gymState.examRevealed[key];
      return `<div class="card" style="margin-bottom:10px;background:var(--bg-elevated);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div>
            ${item.cat ? `<span class="pill" style="margin-bottom:5px;display:inline-block;">${item.cat}</span>` : ''}
            <div style="font-weight:700;font-size:13.5px;">${idx + 1}. ${item.q}</div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            ${item.week ? `<button class="btn-ghost btn-sm" data-jump-week="${item.week}">Wk ${item.week}</button>` : ''}
            <button class="btn-secondary btn-sm" data-rev-exam="${key}">${revealed ? 'Hide' : 'Reveal Answer'}</button>
          </div>
        </div>
        ${revealed ? `<div style="margin-top:10px;padding:10px 12px;border-radius:8px;background:var(--bg-inset);border-left:3px solid var(--success);font-size:13px;color:#a7f3d0;">${item.a}</div>` : ''}
      </div>`;
    }).join('');

    stage.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <div style="display:flex;gap:8px;">
          <button class="gym-tab ${isL11 ? 'active' : ''}" data-ex-type="l11">Lesson 11 Mid-Course Check (29 Qs · p. 22)</button>
          <button class="gym-tab ${!isL11 ? 'active' : ''}" data-ex-type="l32">Lesson 32 Final Exam (${C.FINAL_EXAM.length} Qs · p. 65)</button>
        </div>
        <button class="btn-ghost btn-sm" id="revealAllExamBtn">Reveal All Answers</button>
      </div>
      <div>${listHtml}</div>
    `;

    stage.querySelectorAll('[data-ex-type]').forEach(b => {
      b.addEventListener('click', () => { gymState.examType = b.dataset.exType; renderExams(stage); });
    });
    stage.querySelectorAll('[data-rev-exam]').forEach(b => {
      b.addEventListener('click', () => {
        const k = b.dataset.revExam;
        gymState.examRevealed[k] = !gymState.examRevealed[k];
        renderExams(stage);
      });
    });
    stage.querySelector('#revealAllExamBtn').addEventListener('click', () => {
      items.forEach((_, idx) => { gymState.examRevealed[`${gymState.examType}_${idx}`] = true; });
      renderExams(stage);
    });
    stage.querySelectorAll('[data-jump-week]').forEach(b => {
      b.addEventListener('click', () => {
        if (AUG.app) AUG.app.goToWeek(Number(b.dataset.jumpWeek));
      });
    });
  }

  AUG.exercises = {
    render,
    openExam: (examType) => {
      gymState.activeTab = 'exams';
      gymState.examType = examType;
    },
    openTab: (tabId) => {
      gymState.activeTab = tabId;
    }
  };
})();
