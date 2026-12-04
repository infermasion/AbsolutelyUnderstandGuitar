(function () {
  const AUG = (window.AUG = window.AUG || {});

  const gymState = {
    activeTab: 'scales', // scales | modes_gym | warmup | switcher | sniper | ear | speller | decoder | exams
    // Chromatic & Major Scales Lab
    scaleStage: 'chromatic', // chromatic | boxes | horizontal | iq
    chromMode: 'diagonal', // diagonal | stationary
    chromStartFret: 5,
    boxScaleId: 'major',
    boxMode: 'boxes', // boxes (1 Key all 12) | inposition (1 Fret Pos rotating keys)
    boxKey: 'C',
    boxNum: 3,
    boxAnchorFret: 4,
    boxFilter: 'all', // all | 0 | 1 | 2
    boxPattern: 'stepwise', // stepwise | triad | thirds | groups4 | pendulum
    boxLabel: 'degrees', // degrees | fingers | notes | color
    horizKey: 'G',
    horizMode: 'major',
    horizString: 6,
    pacerRunning: false,
    pacerStepIdx: -1,
    pacerSubdiv: 1, // 1 = quarter, 2 = eighth
    pacerTimer: null,
    // Fretboard IQ Challenge
    iqScaleId: 'major',
    iqBoxNum: 3,
    iqKey: 'C',
    iqTargetDeg: null, // { label, name, expectedKeys: [] }
    iqFoundKeys: new Set(),
    iqScore: 0,
    iqTotal: 0,
    iqMsg: 'Click every requested interval inside the masked fretboard box.',
    // Mode & Jam Trainer
    modeDrill: 'colorshift', // colorshift | morph | jamtracker | earquiz
    mjParentKey: 'A',
    mjBoxNum: 1,
    mjModeId: 'major',
    mjLabel: 'degrees',
    morphTonic: 'A',
    morphFamily: 'diatonic', // diatonic | minor | melodic
    morphAnchorFret: 4,
    morphFromId: 'major',
    morphToId: 'mixolydian',
    jamProg: 'prog1', // prog1 | prog2 | prog3 | prog4 | blues
    jamKey: 'A',
    jamBoxNum: 5,
    liveJamChord: null,
    modeEarQ: null,
    modeEarScore: 0,
    modeEarTotal: 0,
    modeEarMsg: 'Press "Play Drone + Mode" and identify what you hear against the Tonic bass.',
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

  function stopAllPacers() {
    gymState.pacerRunning = false;
    gymState.pacerStepIdx = -1;
    if (gymState.pacerTimer) { clearTimeout(gymState.pacerTimer); gymState.pacerTimer = null; }
    stopWarmupCursor();
    if (AUG.audio && AUG.audio.stopDrone) AUG.audio.stopDrone();
  }

  function startStepPacer(totalSteps, onTickStep, onStopDone) {
    stopAllPacers();
    if (!totalSteps) return;
    gymState.pacerRunning = true;
    let step = 0;

    const advance = () => {
      if (!gymState.pacerRunning) return;
      if (step >= totalSteps) step = 0;
      gymState.pacerStepIdx = step;
      onTickStep(step);
      step++;
      const bpm = Math.max(40, AUG.audio.getState().bpm || 90);
      const stepMs = ((60 / bpm) / gymState.pacerSubdiv) * 1000;
      gymState.pacerTimer = setTimeout(advance, stepMs);
    };

    advance();
    if (onStopDone) {
      // Allow UI button updates immediately after first tick
    }
  }

  function render(container) {
    if (!container) return;
    const tabs = [
      { id: 'scales',    ico: 'neck',     label: 'Chromatic &amp; All Scales' },
      { id: 'modes_gym', ico: 'grid',     label: 'Mode &amp; Jam Trainer' },
      { id: 'warmup',    ico: 'sliders',  label: 'Warm-Up &amp; Spider' },
      { id: 'switcher',  ico: 'clock',    label: '1-Min Chord Switcher' },
      { id: 'sniper',    ico: 'target',   label: 'Fretboard Note Sniper' },
      { id: 'ear',       ico: 'ear',      label: 'Interval Ear &amp; Rule of 9' },
      { id: 'speller',   ico: 'ruler',    label: 'Slide Rule Quiz' },
      { id: 'decoder',   ico: 'search',   label: 'CAGED Decoder' },
      { id: 'exams',     ico: 'grad',     label: 'Official Exams (L11 &amp; L32)' }
    ];

    container.innerHTML = `
      <div class="gym-header">
        <div>
          <h1 style="margin:0 0 4px;font-size:23px;display:flex;align-items:center;gap:9px;">${AUG.icon('target', 20)} Exercises Gym &amp; Scale/Mode Studio</h1>
          <p style="margin:0;color:var(--text-secondary);font-size:13.5px;">
            Progressive Scotty West drills: build <strong>Dumb Machine</strong> chromatic control first, unlock the <strong>Major Scale</strong> across 12 boxes &amp; single strings, then master <strong>Diatonic Modes</strong> over live chord changes. Syncs to the <strong>Bottom Drum &amp; Jam Bar</strong>!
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
        stopAllPacers();
        gymState.activeTab = btn.dataset.gymTab;
        render(container);
      });
    });

    const stage = container.querySelector('#gymStage');
    if (gymState.activeTab === 'scales') renderScalesLab(stage);
    else if (gymState.activeTab === 'modes_gym') renderModesGym(stage);
    else if (gymState.activeTab === 'warmup') renderWarmup(stage);
    else if (gymState.activeTab === 'switcher') renderSwitcher(stage);
    else if (gymState.activeTab === 'sniper') renderSniper(stage);
    else if (gymState.activeTab === 'ear') renderEarTrainer(stage);
    else if (gymState.activeTab === 'speller') renderSpeller(stage);
    else if (gymState.activeTab === 'decoder') renderDecoder(stage);
    else if (gymState.activeTab === 'exams') renderExams(stage);
  }

  // =========================================================
  // A. CHROMATIC & MAJOR SCALE TRAINING LAB (Lessons 3, 14-16)
  // =========================================================
  function renderChromaticNeckSvg(pathObj, activeStepIdx = -1) {
    const leftHanded = AUG.app ? AUG.app.getState().leftHanded : false;
    const fretCount = Math.max(4, pathObj.maxFret - pathObj.minFret + 1);
    const strNames = ['E', 'A', 'D', 'G', 'B', 'e'];
    const frets = Array.from({ length: fretCount }, (_, i) => pathObj.minFret + i);
    const visFrets = leftHanded ? [...frets].reverse() : frets;
    const strIndices = [5, 4, 3, 2, 1, 0]; // High e on top row to match horizontal neck view

    const colW = 54;
    const padL = 56;
    const padT = 30;
    const rowH = 30;
    const w = padL + fretCount * colW + 24;
    const h = padT + 6 * rowH + 22;

    const activeStep = activeStepIdx >= 0 ? pathObj.allSteps[activeStepIdx] : null;
    let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:680px;height:auto;display:block;margin:0 auto;" aria-label="Chromatic Scale Box Fretboard">`;
    svg += `<rect x="${padL - 8}" y="${padT}" width="${fretCount * colW + 16}" height="${rowH * 5 + 22}" rx="8" fill="#181210" stroke="rgba(255,255,255,0.12)"/>`;

    // Highlight G <-> B string bridge zone when in diagonal mode
    if (pathObj.mode === 'diagonal') {
      const yTop = padT + 1 * rowH + 11; // B string row
      const yBot = padT + 2 * rowH + 11; // G string row
      svg += `<rect x="${padL - 4}" y="${yTop - 12}" width="${fretCount * colW + 8}" height="${(yBot - yTop) + 24}" rx="5" fill="rgba(56, 189, 248, 0.08)" stroke="rgba(56, 189, 248, 0.25)" stroke-dasharray="4 3"/>`;
    }

    // Fret vertical wires & top numbers
    visFrets.forEach((f, idx) => {
      const cx = padL + (idx + 0.5) * colW;
      const lineX = padL + idx * colW;
      svg += `<line x1="${lineX}" y1="${padT}" x2="${lineX}" y2="${padT + rowH * 5 + 22}" stroke="#475569" stroke-width="${f === 1 && !leftHanded ? 3 : 1.3}"/>`;
      svg += `<text x="${cx}" y="${padT - 10}" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700" font-family="monospace">Fret ${f}</text>`;
    });
    svg += `<line x1="${padL + fretCount * colW}" y1="${padT}" x2="${padL + fretCount * colW}" y2="${padT + rowH * 5 + 22}" stroke="#475569" stroke-width="1.3"/>`;

    // String wires & labels
    strIndices.forEach((sIdx, visRow) => {
      const cy = padT + visRow * rowH + 16;
      svg += `<text x="24" y="${cy + 4}" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="800">${strNames[sIdx]}</text>`;
      svg += `<line x1="${padL - 8}" y1="${cy}" x2="${padL + fretCount * colW + 8}" y2="${cy}" stroke="#94a3b8" stroke-width="${1 + (5 - sIdx) * 0.24}" opacity="0.65"/>`;
    });

    // Dots (asc steps represent all physical chromatic dots in this run)
    pathObj.stepsAsc.forEach((st, idx) => {
      const visRow = strIndices.indexOf(st.strIdx);
      const visCol = visFrets.indexOf(st.fret);
      if (visRow === -1 || visCol === -1) return;
      const cx = padL + (visCol + 0.5) * colW;
      const cy = padT + visRow * rowH + 16;
      const isActive = activeStep && activeStep.strIdx === st.strIdx && activeStep.fret === st.fret;
      const isRootNote = st.strIdx === 0 && st.finger === 1;
      const fill = isActive ? '#fbbf24' : (isRootNote ? '#ef4444' : '#1f2937');
      const stroke = isActive ? '#ffffff' : (st.shiftTag === 'gb-bridge' ? '#38bdf8' : (st.shiftTag === 'index-shift' ? '#f59e0b' : '#64748b'));

      svg += `<g data-chrom-midi="${st.midi}" style="cursor:pointer;">`;
      if (isActive) {
        svg += `<circle cx="${cx}" cy="${cy}" r="14.5" fill="none" stroke="#fbbf24" stroke-width="2" opacity="0.8"/>`;
      }
      svg += `<circle cx="${cx}" cy="${cy}" r="${isActive ? 11.5 : 10}" fill="${fill}" stroke="${stroke}" stroke-width="${isActive ? 2.5 : 1.6}"/>`;
      svg += `<text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="${isActive ? '#111827' : '#f8fafc'}" font-size="10" font-weight="800">${st.finger}</text>`;
      svg += `<title>${st.noteName} · ${st.strName} Fret ${st.fret} (Finger ${st.finger})</title>`;
      svg += `</g>`;
    });

    svg += `</svg>`;
    return svg;
  }

  function buildScaleGroupOptions(selectedId, excludeChromatic = false) {
    const T = AUG.theory;
    const groups = [
      { label: 'Core, Minor, Pentatonic & Blues (pp. 29, 49)', list: T.MUST_KNOW_SCALES.filter(s => !excludeChromatic || s.id !== 'chromatic') },
      { label: '7 Melodic Minor Modes (p. 40)', list: T.MELODIC_MINOR_MODES },
      { label: 'Exotic & World Scales (p. 41)', list: T.EXOTIC_SCALES }
    ];
    return groups.map(g =>
      `<optgroup label="${g.label}">${g.list.map(s => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>${s.name} (${s.roman})</option>`).join('')}</optgroup>`
    ).join('');
  }

  function renderScalesLab(stage) {
    const T = AUG.theory;
    const subNav = `
      <div class="sequence-pill-bar" style="margin-bottom:14px;">
        <button class="gym-tab ${gymState.scaleStage === 'chromatic' ? 'active' : ''}" data-scale-stage="chromatic">1. Chromatic "Dumb Machine" (p. 7)</button>
        <button class="gym-tab ${gymState.scaleStage === 'boxes' ? 'active' : ''}" data-scale-stage="boxes">2. All Scales: 12 Boxes &amp; Sequences</button>
        <button class="gym-tab ${gymState.scaleStage === 'horizontal' ? 'active' : ''}" data-scale-stage="horizontal">3. Single-String W-W-H &amp; Octaves</button>
        <button class="gym-tab ${gymState.scaleStage === 'iq' ? 'active' : ''}" data-scale-stage="iq">4. Fretboard IQ Challenge</button>
      </div>
    `;

    let body = '';
    let postBind = () => {};

    if (gymState.scaleStage === 'chromatic') {
      const cPath = T.buildChromaticBoxPath(gymState.chromStartFret, gymState.chromMode);
      const curStep = gymState.pacerStepIdx >= 0 ? cPath.allSteps[gymState.pacerStepIdx % cPath.allSteps.length] : null;
      const shiftLabelMap = {
        'none': { text: 'Stay in 4-Finger Box (1 Finger = 1 Fret)', cls: 'shift-0' },
        'index-shift': { text: 'INDEX SHIFT (-1 Fret Left on String Cross)', cls: 'shift-1' },
        'pinky-shift': { text: 'PINKY SHIFT (+1 Fret Right Ascending Back)', cls: 'shift-1' },
        'gb-bridge': { text: 'G <-> B BRIDGE: ZERO SHIFT (Major 3rd Tuning)', cls: 'shift-2' }
      };
      const curShift = curStep ? shiftLabelMap[curStep.shiftTag] : { text: 'Press Start Live Guide or click any dot to hear note', cls: 'shift-0' };

      body = `
        <div class="card card-elevated">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0 0 4px;">${AUG.icon('neck', 16)} Chromatic Scale Trainer — "4 Fingers = 4 Frets" (Lesson 3, p. 7)</h3>
              <p style="margin:0;font-size:12.5px;color:var(--text-secondary);">Master the neck mechanics first: play strict <strong>Down-Up</strong> alternate picking and call note names <strong>Sharp (#) ascending</strong> and <strong>Flat (b) descending</strong>.</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <label class="ctrl-label"><span>Pattern</span>
                <select id="chModeSel">
                  <option value="diagonal" ${gymState.chromMode === 'diagonal' ? 'selected' : ''}>Full 24-Note Shift Run (Index / Pinky Shifts)</option>
                  <option value="stationary" ${gymState.chromMode === 'stationary' ? 'selected' : ''}>Stationary 4-Fret Spider Box</option>
                </select>
              </label>
              <label class="ctrl-label"><span>Start Fret (Low E)</span>
                <select id="chFretSel">
                  ${[5, 6, 7, 8, 9, 10].map(f => `<option value="${f}" ${gymState.chromStartFret === f ? 'selected' : ''}>Fret ${f} (${T.CHROMATIC_SHARP[(4 + f) % 12]})</option>`).join('')}
                </select>
              </label>
              <label class="ctrl-label"><span>Speed</span>
                <select id="chSubdivSel">
                  <option value="1" ${gymState.pacerSubdiv === 1 ? 'selected' : ''}>Quarter Notes (1x)</option>
                  <option value="2" ${gymState.pacerSubdiv === 2 ? 'selected' : ''}>Eighth Notes (2x)</option>
                </select>
              </label>
            </div>
          </div>

          <div class="live-beat-pacer" id="chromReadout">
            <div class="pacer-main-pill">
              <small>${curStep ? (curStep.dir === 'asc' ? 'ASCENDING (#)' : 'DESCENDING (b)') : 'READY'}</small>
              <strong id="chromStepLabel">${curStep ? `${curStep.noteName} · ${curStep.strName} Fr ${curStep.fret} (Finger ${curStep.finger} · ${curStep.pick})` : '48 Steps (2 Octaves Up & Down)'}</strong>
            </div>
            <span class="shift-pill ${curShift.cls}" id="chromShiftBadge">${curShift.text}</span>
          </div>

          <div class="fretboard-wrap" style="margin:12px 0;" id="chromSvgHost">
            ${renderChromaticNeckSvg(cPath, gymState.pacerStepIdx)}
          </div>

          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-primary btn-sm" id="chromPacerBtn">${gymState.pacerRunning ? `${AUG.icon('stop', 13)} Stop Live Guide` : `${AUG.icon('play', 13)} Start Live Guide (${AUG.audio.getState().bpm} BPM)`}</button>
              <button class="btn-secondary btn-sm" id="chromDemoBtn">${AUG.icon('volume', 13)} Hear 1-Octave Chromatic</button>
            </div>
            <div style="font-size:12px;color:var(--text-muted);">
              Cyan outline = <strong>G &lt;-&gt; B Zero-Shift Bridge</strong> · Amber ring = <strong>Index/Pinky Shift (-1/+1)</strong>
            </div>
          </div>
        </div>
      `;

      postBind = () => {
        stage.querySelector('#chModeSel').addEventListener('change', e => { stopAllPacers(); gymState.chromMode = e.target.value; renderScalesLab(stage); });
        stage.querySelector('#chFretSel').addEventListener('change', e => { stopAllPacers(); gymState.chromStartFret = Number(e.target.value); renderScalesLab(stage); });
        stage.querySelector('#chSubdivSel').addEventListener('change', e => { gymState.pacerSubdiv = Number(e.target.value); });
        stage.querySelectorAll('[data-chrom-midi]').forEach(el => el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.chromMidi))));
        stage.querySelector('#chromDemoBtn').addEventListener('click', () => {
          AUG.audio.playScaleMidis(cPath.stepsAsc.slice(0, 13).map(s => s.midi), 0.16);
        });
        stage.querySelector('#chromPacerBtn').addEventListener('click', () => {
          if (gymState.pacerRunning) {
            stopAllPacers();
            renderScalesLab(stage);
            return;
          }
          startStepPacer(cPath.allSteps.length, (idx) => {
            const st = cPath.allSteps[idx];
            AUG.audio.playMidi(st.midi, null, 0.36, 0.24);
            const host = stage.querySelector('#chromSvgHost');
            const lbl = stage.querySelector('#chromStepLabel');
            const badge = stage.querySelector('#chromShiftBadge');
            if (host) {
              host.innerHTML = renderChromaticNeckSvg(cPath, idx);
              host.querySelectorAll('[data-chrom-midi]').forEach(el => el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.chromMidi))));
            }
            if (lbl) lbl.textContent = `${st.noteName} · ${st.strName} Fr ${st.fret} (Finger ${st.finger} · ${st.pick})`;
            if (badge) {
              const sm = shiftLabelMap[st.shiftTag];
              badge.className = 'shift-pill ' + sm.cls;
              badge.textContent = sm.text;
            }
          });
          const btn = stage.querySelector('#chromPacerBtn');
          if (btn) btn.innerHTML = `${AUG.icon('stop', 13)} Stop Live Guide`;
        });
      };
    } else if (gymState.scaleStage === 'boxes') {
      const effectiveBoxNum = gymState.boxMode === 'inposition'
        ? T.findBoxNumAtFret(gymState.boxScaleId, gymState.boxKey, gymState.boxAnchorFret, false)
        : gymState.boxNum;
      const chart = T.buildModeBoxChart(gymState.boxScaleId, gymState.boxKey, effectiveBoxNum, false);
      const seq = T.buildBoxSequence(chart, gymState.boxPattern);
      const curDot = gymState.pacerStepIdx >= 0 ? seq[gymState.pacerStepIdx % seq.length] : null;
      const activeKey = curDot ? `${curDot.strIdx}-${curDot.row}` : null;

      const seqLabels = {
        stepwise: 'Stepwise (Up & Down)',
        triad: 'Primary-Color Arpeggio (1-3-5 / 1-b3-5)',
        thirds: 'Broken 3rds / Skips',
        groups4: 'Melodic Groups of 4',
        pendulum: 'Root Pivot Pendulum (1-x-1-y...)'
      };

      const boxChoices = Array.from({ length: 12 }, (_, i) => T.buildModeBoxChart(gymState.boxScaleId, gymState.boxKey, i + 1, false))
        .filter(c => gymState.boxFilter === 'all' || String(c.shiftCount) === gymState.boxFilter);

      body = `
        <div class="grid-2">
          <div class="card card-elevated">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:10px;">
              <div>
                <h3 style="margin:0 0 3px;">${AUG.icon('grid', 16)} ${gymState.boxKey} ${chart.mode.name} · Box ${chart.boxNum}</h3>
                <span class="mode-fret-span">Frets ${chart.startFret}–${chart.endFret} · ${chart.shiftTag}</span>
              </div>
              <span class="shift-pill shift-${chart.shiftCount}">${chart.shiftCount === 0 ? '0 Shifts Core' : chart.shiftCount + ' Shift(s)'}</span>
            </div>

            <div id="majBoxSvgHost" style="padding:8px 0;">
              ${AUG.diagrams.renderModeBoxSvg(chart, gymState.boxLabel, true, { activeDotKey: activeKey, maxWidth: '250px' })}
            </div>

            <div class="live-beat-pacer" style="margin:10px 0;">
              <div class="pacer-main-pill">
                <small>${seqLabels[gymState.boxPattern]}</small>
                <strong id="majStepLabel">${curDot ? `${curDot.noteName} · Degree ${curDot.degLabel} (${curDot.meta.name}) · Finger ${curDot.finger} · Fret ${curDot.actualFret}` : `${seq.length} Notes in Pattern — Ready to pace`}</strong>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn-primary btn-sm" id="majPacerBtn">${gymState.pacerRunning ? `${AUG.icon('stop', 13)} Stop Pacer` : `${AUG.icon('play', 13)} Follow Live Pacer`}</button>
              <button class="btn-secondary btn-sm" id="majHearTriadBtn">${AUG.icon('chord', 13)} Hear Embedded Triad</button>
              <button class="btn-ghost btn-sm" id="majNextBoxBtn">${gymState.boxMode === 'inposition' ? 'Next Key' : 'Next Box'} ${AUG.icon('arrowRight', 13)}</button>
            </div>
          </div>

          <div class="card card-elevated">
            <h3 style="margin:0 0 10px;">${AUG.icon('sliders', 16)} Configure Scale, Key &amp; Training Way</h3>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <label class="ctrl-label"><span>Scale (All 42 AUG Scales)</span>
                <select id="mbScaleSel">${buildScaleGroupOptions(gymState.boxScaleId, true)}</select>
              </label>
              <label class="ctrl-label"><span>Key</span>
                <select id="mbTrainKey">${T.CIRCLE_OF_FIFTHS.map(c => `<option value="${c.key}" ${gymState.boxKey === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}</select>
              </label>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <label class="ctrl-label"><span>Training Approach</span>
                <select id="mbModeSel">
                  <option value="boxes" ${gymState.boxMode === 'boxes' ? 'selected' : ''}>1 Key Across All 12 Boxes (Neck Freedom)</option>
                  <option value="inposition" ${gymState.boxMode === 'inposition' ? 'selected' : ''}>1 Fret Zone, Switch Keys (In-Position Agility)</option>
                </select>
              </label>
              ${gymState.boxMode === 'boxes' ? `
                <label class="ctrl-label"><span>Box #</span>
                  <select id="mbTrainBox">
                    ${boxChoices.map(c => `<option value="${c.boxNum}" ${effectiveBoxNum === c.boxNum ? 'selected' : ''}>Box ${c.boxNum} (Fr ${c.startFret}-${c.endFret} · ${c.shiftCount} sh)</option>`).join('')}
                  </select>
                </label>
                <label class="ctrl-label"><span>Shift Level</span>
                  <select id="mbFilterLvl">
                    <option value="all" ${gymState.boxFilter === 'all' ? 'selected' : ''}>All 12 Boxes</option>
                    <option value="0" ${gymState.boxFilter === '0' ? 'selected' : ''}>Level 1: 0 Shifts (No Index Reach)</option>
                    <option value="1" ${gymState.boxFilter === '1' ? 'selected' : ''}>Level 2: 1 Shift Only</option>
                    <option value="2" ${gymState.boxFilter === '2' ? 'selected' : ''}>Level 3: 2 Shifts</option>
                  </select>
                </label>
              ` : `
                <label class="ctrl-label"><span>Locked Fret Window</span>
                  <select id="mbAnchorSel">
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(f => `<option value="${f}" ${gymState.boxAnchorFret === f ? 'selected' : ''}>Frets ${f}–${f + 4}</option>`).join('')}
                  </select>
                </label>
              `}
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
              <label class="ctrl-label"><span>Sequence Pattern</span>
                <select id="mbPatSel">
                  ${Object.entries(seqLabels).map(([k, v]) => `<option value="${k}" ${gymState.boxPattern === k ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </label>
              <label class="ctrl-label"><span>Dot Labels</span>
                <select id="mbLabSel">
                  <option value="degrees" ${gymState.boxLabel === 'degrees' ? 'selected' : ''}>Degrees (1–7)</option>
                  <option value="fingers" ${gymState.boxLabel === 'fingers' ? 'selected' : ''}>Fingers (1–4)</option>
                  <option value="notes" ${gymState.boxLabel === 'notes' ? 'selected' : ''}>Note Names</option>
                  <option value="color" ${gymState.boxLabel === 'color' ? 'selected' : ''}>Rainbow Colors Only</option>
                </select>
              </label>
            </div>

            <div style="padding:12px;border-radius:10px;background:var(--bg-inset);border:1px solid var(--border-subtle);font-size:12.5px;color:var(--text-secondary);">
              <strong style="color:var(--accent-bright);display:block;margin-bottom:4px;">Formula &amp; Scotty’s Drill Blueprint (${chart.mode.labels.join(' – ')}):</strong>
              ${gymState.boxMode === 'boxes'
                ? 'Start with <strong>0-Shift core boxes</strong> using <em>Root Pendulum</em> and <em>Primary-Color Arpeggio</em> so your ear locks Red (1), Yellow (3/b3), and Blue (5/b5), then move through all 12 positions.'
                : `You are locked to <strong>Frets ${gymState.boxAnchorFret}–${gymState.boxAnchorFret + 4}</strong>! Switch Scale or Key above and watch Box numbers update automatically (currently <strong>Box ${chart.boxNum}</strong>) without sliding your hand.`}
            </div>
          </div>
        </div>
      `;

      postBind = () => {
        const bindSel = (sel, key, cast) => {
          const el = stage.querySelector(sel);
          if (el) el.addEventListener('change', e => { stopAllPacers(); gymState[key] = cast ? cast(e.target.value) : e.target.value; renderScalesLab(stage); });
        };
        bindSel('#mbScaleSel', 'boxScaleId');
        bindSel('#mbModeSel', 'boxMode');
        bindSel('#mbTrainKey', 'boxKey');
        bindSel('#mbTrainBox', 'boxNum', Number);
        bindSel('#mbFilterLvl', 'boxFilter');
        bindSel('#mbAnchorSel', 'boxAnchorFret', Number);
        bindSel('#mbPatSel', 'boxPattern');
        bindSel('#mbLabSel', 'boxLabel');

        stage.querySelectorAll('#majBoxSvgHost [data-play-midi]').forEach(el => {
          el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.playMidi)));
        });
        stage.querySelector('#majHearTriadBtn').addEventListener('click', () => {
          const tNotes = T.buildBoxSequence(chart, 'triad').slice(0, 4).map(d => d.midi);
          AUG.audio.playChordMidis(tNotes, true);
        });
        stage.querySelector('#majNextBoxBtn').addEventListener('click', () => {
          stopAllPacers();
          if (gymState.boxMode === 'inposition') {
            const keys = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb'];
            gymState.boxKey = keys[(keys.indexOf(gymState.boxKey) + 1) % keys.length];
          } else {
            gymState.boxNum = (gymState.boxNum % 12) + 1;
          }
          renderScalesLab(stage);
        });
        stage.querySelector('#majPacerBtn').addEventListener('click', () => {
          if (gymState.pacerRunning) {
            stopAllPacers();
            renderScalesLab(stage);
            return;
          }
          startStepPacer(seq.length, (idx) => {
            const d = seq[idx];
            AUG.audio.playMidi(d.midi, null, 0.42, 0.24);
            const host = stage.querySelector('#majBoxSvgHost');
            const lbl = stage.querySelector('#majStepLabel');
            if (host) {
              host.innerHTML = AUG.diagrams.renderModeBoxSvg(chart, gymState.boxLabel, true, { activeDotKey: `${d.strIdx}-${d.row}`, maxWidth: '250px' });
              host.querySelectorAll('[data-play-midi]').forEach(el => el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.playMidi))));
            }
            if (lbl) lbl.textContent = `${d.noteName} · Degree ${d.degLabel} (${d.meta.name}) · Finger ${d.finger} · Fret ${d.actualFret}`;
          });
          const btn = stage.querySelector('#majPacerBtn');
          if (btn) btn.innerHTML = `${AUG.icon('stop', 13)} Stop Pacer`;
        });
      };
    } else if (gymState.scaleStage === 'horizontal') {
      const hPath = T.buildHorizontalScalePath(gymState.horizMode, gymState.horizKey, gymState.horizString);
      const curNode = gymState.pacerStepIdx >= 0 ? hPath.notes[gymState.pacerStepIdx % hPath.notes.length] : null;
      const frets = Array.from({ length: 16 }, (_, i) => i);

      body = `
        <div class="card card-elevated">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0 0 4px;">${AUG.icon('ruler', 16)} Single-String W-W-H Linear Explorer &amp; Octave Bridges</h3>
              <p style="margin:0;font-size:12.5px;color:var(--text-secondary);">Break out of vertical boxes! See the exact Whole (<code>W = 2f</code>) and Half (<code>H = 1f</code>) steps along one string, then learn the <strong>G–B Octave Exception</strong>.</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <label class="ctrl-label"><span>Key</span>
                <select id="hzKeySel">${T.CIRCLE_OF_FIFTHS.map(c => `<option value="${c.key}" ${gymState.horizKey === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>Scale / Mode</span>
                <select id="hzModeSel">${buildScaleGroupOptions(gymState.horizMode, false)}</select>
              </label>
              <label class="ctrl-label"><span>String</span>
                <select id="hzStrSel">${[6,5,4,3,2,1].map(sn => { const so = T.STRINGS.find(x => x.num === sn); return `<option value="${sn}" ${gymState.horizString === sn ? 'selected' : ''}>String ${sn} (${so.name})</option>`; }).join('')}</select>
              </label>
            </div>
          </div>

          <div class="horiz-string-strip" id="horizStripHost">
            ${frets.map(f => {
              const n = hPath.notes.find(x => x.fret === f);
              const isAct = curNode && curNode.fret === f;
              return `<div class="horiz-fret-slot ${n ? 'has-note' : ''} ${isAct ? 'active-step' : ''}">
                <span class="horiz-fret-num">${f === 0 ? 'Open' : f}</span>
                ${n ? `<button class="degree-chip ${n.meta.cls} horiz-note-btn" data-hz-midi="${n.midi}" title="${n.noteName} (${n.degLabel})">${n.degLabel}<small style="font-size:9px;margin-left:2px;">${n.noteName}</small></button>
                ${n.stepLabel ? `<span class="step-gap-tag ${n.stepLabel === 'H' ? 'is-half' : ''}">${n.stepLabel}</span>` : ''}` : '<span class="horiz-empty-dot">·</span>'}
              </div>`;
            }).join('')}
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:14px 0;">
            <button class="btn-primary btn-sm" id="hzPacerBtn">${gymState.pacerRunning ? `${AUG.icon('stop', 13)} Stop Linear Walk` : `${AUG.icon('play', 13)} Pace String ${gymState.horizString} Linearly`}</button>
            <button class="btn-secondary btn-sm" id="hzPlayAllBtn">${AUG.icon('volume', 13)} Sweep String Notes</button>
          </div>

          <div class="grid-2" style="margin-top:8px;">
            <div style="padding:12px;border-radius:10px;background:var(--bg-inset);border:1px solid var(--border-subtle);font-size:12.5px;color:var(--text-secondary);">
              <strong style="color:var(--accent-bright);">Normal Octave Rule (E-&gt;D &amp; A-&gt;G):</strong><br/>Skip 1 string down (towards thin strings) and move <strong>+2 Frets Right</strong>. Example: Low E Fret 5 (A) = D String Fret 7 (A).
            </div>
            <div style="padding:12px;border-radius:10px;background:var(--bg-inset);border:1px solid rgba(56,189,248,0.35);font-size:12.5px;color:var(--text-secondary);">
              <strong style="color:var(--info);">G–B Tuning Warp Rule (D-&gt;B &amp; G-&gt;e):</strong><br/>Crossing the G–B Major 3rd tuning shifts octaves <strong>+3 Frets Right</strong>! Example: D String Fret 7 (A) = B String Fret 10 (A).
            </div>
          </div>
        </div>
      `;

      postBind = () => {
        const bindH = (sel, key, cast) => stage.querySelector(sel).addEventListener('change', e => { stopAllPacers(); gymState[key] = cast ? cast(e.target.value) : e.target.value; renderScalesLab(stage); });
        bindH('#hzKeySel', 'horizKey');
        bindH('#hzModeSel', 'horizMode');
        bindH('#hzStrSel', 'horizString', Number);
        stage.querySelectorAll('[data-hz-midi]').forEach(b => b.addEventListener('click', () => AUG.audio.playMidi(Number(b.dataset.hzMidi))));
        stage.querySelector('#hzPlayAllBtn').addEventListener('click', () => AUG.audio.playScaleMidis(hPath.notes.map(n => n.midi), 0.18));
        stage.querySelector('#hzPacerBtn').addEventListener('click', () => {
          if (gymState.pacerRunning) { stopAllPacers(); renderScalesLab(stage); return; }
          startStepPacer(hPath.notes.length, (idx) => {
            const n = hPath.notes[idx];
            AUG.audio.playMidi(n.midi, null, 0.4, 0.25);
            const slots = stage.querySelectorAll('.horiz-fret-slot');
            slots.forEach((sl, i) => sl.classList.toggle('active-step', i === n.fret));
          });
          const btn = stage.querySelector('#hzPacerBtn');
          if (btn) btn.innerHTML = `${AUG.icon('stop', 13)} Stop Linear Walk`;
        });
      };
    } else {
      // Stage 4: Fretboard IQ Challenge (Masked Dots — All Scales)
      const chart = T.buildModeBoxChart(gymState.iqScaleId, gymState.iqKey, gymState.iqBoxNum, false);
      if (!gymState.iqTargetDeg) pickFretboardIQTarget(chart);
      const t = gymState.iqTargetDeg;
      const doneAll = gymState.iqFoundKeys.size >= t.expectedKeys.length;

      body = `
        <div class="stat-bar">
          <div class="stat-box"><small>IQ Score</small><strong>${gymState.iqScore} / ${gymState.iqTotal}</strong></div>
          <div class="stat-box"><small>Found in Box</small><strong>${gymState.iqFoundKeys.size} / ${t.expectedKeys.length}</strong></div>
          <div class="stat-box" style="flex:1;"><small>Fretboard Target (Colors Only — Text Masked)</small><strong>${t.prompt}</strong></div>
        </div>

        <div class="grid-2">
          <div class="card card-elevated" style="text-align:center;" id="iqSvgHost">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">${gymState.iqKey} ${chart.mode.name} · Box ${gymState.iqBoxNum} (Frets ${chart.startFret}–${chart.endFret})</div>
            ${AUG.diagrams.renderModeBoxSvg(chart, 'color', false, { selectable: true, targetDotKeys: gymState.iqFoundKeys, maxWidth: '260px' })}
          </div>
          <div class="card card-elevated">
            <h3>${AUG.icon('target', 16)} Blind Rainbow Comprehension</h3>
            <p style="font-size:13px;color:var(--text-secondary);">Test your neck vision across any scale family! Use <strong>Rainbow Color &amp; Interval Geometry</strong> without text labels to click every instance of the requested interval.</p>
            <div style="padding:12px;border-radius:10px;background:var(--bg-inset);border:1px solid var(--border-subtle);font-weight:700;color:var(--accent-bright);margin:12px 0;">${gymState.iqMsg}</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
              <label class="ctrl-label"><span>Scale</span>
                <select id="iqScaleSel">${buildScaleGroupOptions(gymState.iqScaleId, true)}</select>
              </label>
              <label class="ctrl-label"><span>Key</span>
                <select id="iqKeySel">${['C', 'G', 'D', 'A', 'E', 'F'].map(k => `<option value="${k}" ${gymState.iqKey === k ? 'selected' : ''}>${k}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>Box #</span>
                <select id="iqBoxSel">${[1, 3, 5, 8, 10].map(b => `<option value="${b}" ${gymState.iqBoxNum === b ? 'selected' : ''}>Box ${b}</option>`).join('')}</select>
              </label>
            </div>
            <button class="btn-primary btn-sm" id="iqNextBtn">${doneAll ? 'Next Target' : 'New Random Target'} ${AUG.icon('arrowRight', 13)}</button>
          </div>
        </div>
      `;

      postBind = () => {
        const resetTarget = () => {
          const ch = T.buildModeBoxChart(gymState.iqScaleId, gymState.iqKey, gymState.iqBoxNum, false);
          pickFretboardIQTarget(ch);
          renderScalesLab(stage);
        };
        stage.querySelector('#iqScaleSel').addEventListener('change', e => { gymState.iqScaleId = e.target.value; resetTarget(); });
        stage.querySelector('#iqKeySel').addEventListener('change', e => { gymState.iqKey = e.target.value; resetTarget(); });
        stage.querySelector('#iqBoxSel').addEventListener('change', e => { gymState.iqBoxNum = Number(e.target.value); resetTarget(); });
        stage.querySelector('#iqNextBtn').addEventListener('click', resetTarget);

        stage.querySelectorAll('[data-box-dot]').forEach(el => {
          el.addEventListener('click', () => {
            const [dotKey, degLabel, noteName, , , midiStr] = el.dataset.boxDot.split('|');
            AUG.audio.playMidi(Number(midiStr));
            if (degLabel === t.label) {
              if (!gymState.iqFoundKeys.has(dotKey)) {
                gymState.iqFoundKeys.add(dotKey);
                gymState.iqScore++;
                gymState.iqTotal++;
                gymState.iqMsg = `Found ${noteName} (${degLabel})! ${gymState.iqFoundKeys.size === t.expectedKeys.length ? 'All instances found!' : 'Find remaining ' + (t.expectedKeys.length - gymState.iqFoundKeys.size) + '.'}`;
              }
            } else {
              gymState.iqTotal++;
              gymState.iqMsg = `That is ${noteName} (Degree ${degLabel}), looking for ${t.label} (${t.name}).`;
            }
            renderScalesLab(stage);
          });
        });
      };
    }

    stage.innerHTML = subNav + body;
    stage.querySelectorAll('[data-scale-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopAllPacers();
        gymState.scaleStage = btn.dataset.scaleStage;
        renderScalesLab(stage);
      });
    });
    postBind();
  }

  function pickFretboardIQTarget(chart) {
    const flatDots = chart.dotsByString.flat();
    const availLabels = Array.from(new Set(flatDots.map(d => d.degLabel)));
    const labelNameMap = {
      '1': 'Red Root (1)', 'b2': 'Orange Flat 2nd (b2)', '2': 'Orange 2nd (2)',
      'b3': 'Yellow Minor 3rd (b3)', '3': 'Yellow Major 3rd (3)', '4': 'Green 4th (4)',
      '#4': 'Blue Sharp 4th (#4)', 'b5': 'Blue Flat 5th / Blue Note (b5)', '5': 'Blue Perfect 5th (5)',
      'b6': 'Indigo Flat 6th (b6)', '6': 'Indigo 6th (6)', 'b7': 'Violet Flat 7th (b7)', '7': 'Violet Major 7th (7)'
    };
    const candidates = availLabels.filter(l => l && l !== '?').map(l => ({
      label: l,
      name: labelNameMap[l] || `Degree ${l}`
    }));
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || { label: '1', name: 'Red Root (1)' };
    const expectedKeys = flatDots.filter(d => d.degLabel === chosen.label).map(d => `${d.strIdx}-${d.row}`);
    gymState.iqTargetDeg = { ...chosen, expectedKeys, prompt: `Find ALL ${expectedKeys.length}x ${chosen.name}` };
    gymState.iqFoundKeys = new Set();
    gymState.iqMsg = `Click all ${expectedKeys.length} dots matching ${chosen.name}.`;
  }

  // =========================================================
  // B. MODE & JAM TRACKER GYM (Lessons 17-19, pp. 34-39)
  // =========================================================
  function pickModeEarQ() {
    const T = AUG.theory;
    const pool = T.DIATONIC_MODES.slice(0, 6); // Ionian..Aeolian
    const target = pool[Math.floor(Math.random() * pool.length)];
    gymState.modeEarQ = { target, rootMidi: 45, answered: false }; // A2 pedal
  }

  function renderModesGym(stage) {
    const T = AUG.theory;
    const subNav = `
      <div class="sequence-pill-bar" style="margin-bottom:14px;">
        <button class="gym-tab ${gymState.modeDrill === 'colorshift' ? 'active' : ''}" data-mdrill="colorshift">A. Fixed Box, Rotating Red Root (p. 38)</button>
        <button class="gym-tab ${gymState.modeDrill === 'morph' ? 'active' : ''}" data-mdrill="morph">B. Parallel 1-Note Morph Over Drone</button>
        <button class="gym-tab ${gymState.modeDrill === 'jamtracker' ? 'active' : ''}" data-mdrill="jamtracker">C. Live Chord-Changes Solo Tracker (p. 39)</button>
        <button class="gym-tab ${gymState.modeDrill === 'earquiz' ? 'active' : ''}" data-mdrill="earquiz">D. Modal Drone Ear Quiz</button>
      </div>
    `;

    let body = '';
    let postBind = () => {};

    if (gymState.modeDrill === 'colorshift') {
      const chart = T.buildModeBoxChart(gymState.mjModeId, gymState.mjParentKey, gymState.mjBoxNum, true);
      const modeButtons = T.DIATONIC_MODES.map(m => {
        const ch = T.buildModeBoxChart(m.id, gymState.mjParentKey, gymState.mjBoxNum, true);
        return `<button class="key-btn ${gymState.mjModeId === m.id ? 'active' : ''}" data-mj-mode="${m.id}">${m.roman} · ${ch.modeRootName} ${m.name}</button>`;
      }).join('');

      body = `
        <div class="grid-2">
          <div class="card card-elevated" style="text-align:center;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong>${chart.modeRootName} ${chart.mode.name} (${chart.mode.roman}) · Box ${chart.boxNum}</strong>
              <span class="shift-pill shift-${chart.shiftCount}">Parent: ${chart.parentRootName} Maj · Fr ${chart.startFret}–${chart.endFret}</span>
            </div>
            <div id="mjSvgHost">${AUG.diagrams.renderModeBoxSvg(chart, gymState.mjLabel, true, { maxWidth: '250px' })}</div>
            <div style="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap;">
              <button class="btn-primary btn-sm" id="mjHearDroneBtn">${AUG.icon('volume', 13)} Hear Over ${chart.modeRootName} Bass Drone</button>
              <button class="btn-secondary btn-sm" id="mjCycleBtn">${gymState.pacerRunning ? `${AUG.icon('stop', 13)} Stop Auto-Rotate` : `${AUG.icon('play', 13)} Auto-Rotate Modes`}</button>
            </div>
          </div>

          <div class="card card-elevated">
            <h3>${AUG.icon('grid', 16)} 7 Modes, 1 Finger Pattern Drill</h3>
            <p style="font-size:12.5px;color:var(--text-secondary);">Parent Major <strong>${gymState.mjParentKey}</strong> in <strong>Box ${gymState.mjBoxNum}</strong> stays anchored at <strong>Frets ${chart.startFret}–${chart.endFret}</strong>. Click any Mode below and watch ONLY the Rainbow Degree Colors shift around the new chord root!</p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px;">${modeButtons}</div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <label class="ctrl-label"><span>Parent Key</span>
                <select id="mjPKeySel">${T.CIRCLE_OF_FIFTHS.map(c => `<option value="${c.key}" ${gymState.mjParentKey === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>Box #</span>
                <select id="mjBoxSel">${Array.from({length:12},(_,i)=>i+1).map(b => `<option value="${b}" ${gymState.mjBoxNum === b ? 'selected' : ''}>Box ${b}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>Labels</span>
                <select id="mjLabSel">
                  <option value="degrees" ${gymState.mjLabel === 'degrees' ? 'selected' : ''}>Degrees</option>
                  <option value="fingers" ${gymState.mjLabel === 'fingers' ? 'selected' : ''}>Fingers (1–4)</option>
                  <option value="notes" ${gymState.mjLabel === 'notes' ? 'selected' : ''}>Notes</option>
                </select>
              </label>
            </div>
            <div style="padding:11px;border-radius:10px;background:var(--bg-inset);border:1px solid var(--border-subtle);font-size:12.5px;">
              <strong>Target Focus for ${chart.modeRootName} ${chart.mode.name}:</strong>
              <span style="color:var(--accent-bright);"> ${chart.mode.charNote}</span> · Embedded Triad: <strong>${chart.mode.chordQual}</strong>
            </div>
          </div>
        </div>
      `;

      postBind = () => {
        stage.querySelectorAll('[data-mj-mode]').forEach(b => b.addEventListener('click', () => { gymState.mjModeId = b.dataset.mjMode; renderModesGym(stage); }));
        stage.querySelector('#mjPKeySel').addEventListener('change', e => { gymState.mjParentKey = e.target.value; renderModesGym(stage); });
        stage.querySelector('#mjBoxSel').addEventListener('change', e => { gymState.mjBoxNum = Number(e.target.value); renderModesGym(stage); });
        stage.querySelector('#mjLabSel').addEventListener('change', e => { gymState.mjLabel = e.target.value; renderModesGym(stage); });
        stage.querySelectorAll('[data-play-midi]').forEach(el => el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.playMidi))));
        stage.querySelector('#mjHearDroneBtn').addEventListener('click', () => {
          const droneMidi = 48 + T.noteToPc(chart.modeRootName) - 12;
          AUG.audio.playDroneNote(droneMidi, 4.5, 0.16);
          AUG.audio.playScaleMidis(chart.allMidis.slice(0, 9), 0.22);
        });
        stage.querySelector('#mjCycleBtn').addEventListener('click', () => {
          if (gymState.pacerRunning) { stopAllPacers(); renderModesGym(stage); return; }
          startStepPacer(7, (idx) => {
            gymState.mjModeId = T.DIATONIC_MODES[idx].id;
            const cNext = T.buildModeBoxChart(gymState.mjModeId, gymState.mjParentKey, gymState.mjBoxNum, true);
            AUG.audio.playDroneNote(48 + T.noteToPc(cNext.modeRootName) - 12, 2.5, 0.14);
            renderModesGym(stage);
          });
        });
      };
    } else if (gymState.modeDrill === 'morph') {
      const morphPools = {
        diatonic: ['lydian', 'major', 'mixolydian', 'dorian', 'aeolian', 'phrygian', 'locrian'],
        minor: ['minor_pentatonic', 'blues_std', 'aeolian', 'dorian', 'harmonic_minor', 'melodic_minor'],
        melodic: ['mm1', 'mm2', 'mm3', 'mm4', 'mm5', 'mm6', 'mm7']
      };
      const activePool = morphPools[gymState.morphFamily] || morphPools.diatonic;
      const cmp = T.getParallelMorphComparison(gymState.morphFromId, gymState.morphToId, gymState.morphTonic, gymState.morphAnchorFret);

      body = `
        <div class="grid-2">
          <div class="card card-elevated" style="text-align:center;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong>${gymState.morphTonic} ${cmp.chartTo.mode.name} (vs ${cmp.chartFrom.mode.name})</strong>
              <span class="morph-delta-badge">${cmp.changedDegrees.length ? `${cmp.changedDegrees.length} Note Diff` : 'Identical'}</span>
            </div>
            <div id="morphSvgHost">
              ${AUG.diagrams.renderModeBoxSvg(cmp.chartTo, 'degrees', true, { changedKeys: cmp.changedKeys, ghostDots: cmp.ghostDots, maxWidth: '250px' })}
            </div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:8px;">
              Dashed hollow ring = previous ${cmp.chartFrom.mode.name} note · Cyan ring = new/shifted ${cmp.chartTo.mode.name} fret
            </div>
          </div>

          <div class="card card-elevated">
            <h3>${AUG.icon('sliders', 16)} Parallel Scale &amp; Mode Morph Over ${gymState.morphTonic} Drone</h3>
            <p style="font-size:12.5px;color:var(--text-secondary);">Compare ANY two parallel scales or modes holding the SAME Tonic and fret zone (<code>Frets ${cmp.chartTo.startFret}–${cmp.chartTo.endFret}</code>)—e.g. <strong>Minor Pentatonic -&gt; Blues</strong>, <strong>Natural -&gt; Harmonic Minor</strong>, or <strong>7 Diatonic/Melodic Minor Modes</strong>.</p>

            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              <button class="gym-tab ${gymState.morphFamily === 'diatonic' ? 'active' : ''}" data-mfam="diatonic">Diatonic Modes</button>
              <button class="gym-tab ${gymState.morphFamily === 'minor' ? 'active' : ''}" data-mfam="minor">Minor / Pent / Blues Family</button>
              <button class="gym-tab ${gymState.morphFamily === 'melodic' ? 'active' : ''}" data-mfam="melodic">Melodic Minor Modes</button>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px;">
              ${activePool.map(id => {
                const m = T.ALL_SCALES.find(x => x.id === id) || T.DIATONIC_MODES.find(x => x.id === id);
                return `<button class="key-btn ${gymState.morphToId === id ? 'active' : ''}" data-morph-to="${id}">${m ? m.name : id}</button>`;
              }).join('')}
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <label class="ctrl-label"><span>Locked Tonic</span>
                <select id="mpTonicSel">${['A', 'G', 'C', 'D', 'E'].map(k => `<option value="${k}" ${gymState.morphTonic === k ? 'selected' : ''}>${k}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>Compare Against</span>
                <select id="mpFromSel">${buildScaleGroupOptions(gymState.morphFromId, true)}</select>
              </label>
              <label class="ctrl-label"><span>Fret Zone</span>
                <select id="mpFretSel">${[1, 3, 4, 5, 7].map(f => `<option value="${f}" ${gymState.morphAnchorFret === f ? 'selected' : ''}>Fr ${f}–${f+4}</option>`).join('')}</select>
              </label>
            </div>

            <div style="padding:11px;border-radius:10px;background:var(--bg-inset);border:1px solid var(--border-subtle);margin-bottom:12px;font-size:12.5px;">
              ${cmp.changedDegrees.length
                ? cmp.changedDegrees.map(cd => `<div><strong>${cd.from} -&gt; ${cd.to}</strong> <span style="color:var(--info);">(${cd.dir})</span></div>`).join('')
                : '<span style="color:var(--text-muted);">Pick a different target button above to visualize the exact interval changes!</span>'}
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn-primary btn-sm" id="mpHearBtn">${AUG.icon('volume', 13)} Play ${gymState.morphTonic} Drone + Scale</button>
              <button class="btn-secondary btn-sm" id="mpStopDroneBtn">${AUG.icon('stop', 13)} Stop Drone</button>
            </div>
          </div>
        </div>
      `;

      postBind = () => {
        stage.querySelectorAll('[data-mfam]').forEach(b => b.addEventListener('click', () => {
          gymState.morphFamily = b.dataset.mfam;
          if (gymState.morphFamily === 'minor') { gymState.morphFromId = 'minor_pentatonic'; gymState.morphToId = 'blues_std'; }
          else if (gymState.morphFamily === 'melodic') { gymState.morphFromId = 'mm1'; gymState.morphToId = 'mm4'; }
          else { gymState.morphFromId = 'major'; gymState.morphToId = 'mixolydian'; }
          renderModesGym(stage);
        }));
        stage.querySelectorAll('[data-morph-to]').forEach(b => b.addEventListener('click', () => { gymState.morphToId = b.dataset.morphTo; renderModesGym(stage); }));
        stage.querySelector('#mpTonicSel').addEventListener('change', e => { gymState.morphTonic = e.target.value; renderModesGym(stage); });
        stage.querySelector('#mpFromSel').addEventListener('change', e => { gymState.morphFromId = e.target.value; renderModesGym(stage); });
        stage.querySelector('#mpFretSel').addEventListener('change', e => { gymState.morphAnchorFret = Number(e.target.value); renderModesGym(stage); });
        stage.querySelectorAll('[data-play-midi]').forEach(el => el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.playMidi))));
        stage.querySelector('#mpHearBtn').addEventListener('click', () => {
          AUG.audio.playDroneNote(48 + T.noteToPc(gymState.morphTonic) - 12, 5.5, 0.17);
          AUG.audio.playScaleMidis(cmp.chartTo.allMidis.slice(0, 9), 0.22);
        });
        stage.querySelector('#mpStopDroneBtn').addEventListener('click', () => AUG.audio.stopDrone());
      };
    } else if (gymState.modeDrill === 'jamtracker') {
      const activeModeId = getJamModeForChord(gymState.liveJamChord);
      const chart = T.buildModeBoxChart(activeModeId, gymState.jamKey, gymState.jamBoxNum, true);
      const isPlaying = AUG.audio.getState().isPlaying && AUG.audio.getState().jamTrack !== 'off';

      body = `
        <div class="grid-2">
          <div class="card card-elevated" style="text-align:center;" id="gymLiveJamCard">
            <div class="jam-live-banner ${gymState.liveJamChord ? 'is-live' : ''}">
              <span>LIVE CHORD &amp; TARGET MODE</span>
              <strong id="ljChordBanner">${gymState.liveJamChord ? `${gymState.liveJamChord.label} · ${chart.modeRootName} ${chart.mode.name} (${chart.mode.charNote})` : `${gymState.jamKey} ${chart.mode.name} (Press Start Jam Tracker)`}</strong>
            </div>
            <div id="ljBoxSvgHost" style="margin:10px 0;">
              ${AUG.diagrams.renderModeBoxSvg(chart, 'degrees', true, { maxWidth: '250px' })}
            </div>
            <div style="font-size:12px;color:var(--text-secondary);">Parent Key <strong>${gymState.jamKey}</strong> locked in <strong>Box ${gymState.jamBoxNum} (Fr ${chart.startFret}–${chart.endFret})</strong> — watch Red (1) &amp; White Triads chase the chord!</div>
          </div>

          <div class="card card-elevated">
            <h3>${AUG.icon('waveform', 16)} Lesson 19 Chord-Changes Mode Tracker (p. 39)</h3>
            <p style="font-size:12.5px;color:var(--text-secondary);">When the backing track switches chords, this live diagram <strong>keeps the physical box static</strong> and instantly rotates your Red Root &amp; White Triad target notes!</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0;">
              <label class="ctrl-label"><span>Mode Jam Track</span>
                <select id="ljProgSel">
                  <option value="prog1" ${gymState.jamProg === 'prog1' ? 'selected' : ''}>Prog 1: I -&gt; IV (Ionian &lt;-&gt; Lydian)</option>
                  <option value="prog2" ${gymState.jamProg === 'prog2' ? 'selected' : ''}>Prog 2: I -&gt; V (Ionian &lt;-&gt; Mixolydian)</option>
                  <option value="prog3" ${gymState.jamProg === 'prog3' ? 'selected' : ''}>Prog 3: I -&gt; vi (Ionian &lt;-&gt; Aeolian)</option>
                  <option value="prog4" ${gymState.jamProg === 'prog4' ? 'selected' : ''}>Prog 4: vi -&gt; ii (Aeolian &lt;-&gt; Dorian)</option>
                </select>
              </label>
              <label class="ctrl-label"><span>Parent Key</span>
                <select id="ljKeySel">${['A', 'G', 'C', 'D', 'E'].map(k => `<option value="${k}" ${gymState.jamKey === k ? 'selected' : ''}>${k}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>Neck Box #</span>
                <select id="ljBoxSel">${[1, 3, 5, 8, 10].map(b => `<option value="${b}" ${gymState.jamBoxNum === b ? 'selected' : ''}>Box ${b}</option>`).join('')}</select>
              </label>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              <button class="btn-primary btn-sm" id="ljToggleBtn">${isPlaying ? `${AUG.icon('stop', 13)} Stop Jam Tracker` : `${AUG.icon('play', 13)} Start Jam Tracker`}</button>
            </div>
          </div>
        </div>
      `;

      postBind = () => {
        const syncTransport = () => {
          AUG.audio.setJamKey(gymState.jamKey);
          AUG.audio.setJamTrack(gymState.jamProg);
          const jtSel = document.getElementById('jamTrackSelect');
          const jkSel = document.getElementById('jamKeySelect');
          if (jtSel) jtSel.value = gymState.jamProg;
          if (jkSel) jkSel.value = gymState.jamKey;
        };
        stage.querySelector('#ljProgSel').addEventListener('change', e => { gymState.jamProg = e.target.value; syncTransport(); renderModesGym(stage); });
        stage.querySelector('#ljKeySel').addEventListener('change', e => { gymState.jamKey = e.target.value; syncTransport(); renderModesGym(stage); });
        stage.querySelector('#ljBoxSel').addEventListener('change', e => { gymState.jamBoxNum = Number(e.target.value); renderModesGym(stage); });
        stage.querySelectorAll('[data-play-midi]').forEach(el => el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.playMidi))));
        stage.querySelector('#ljToggleBtn').addEventListener('click', () => {
          syncTransport();
          if (AUG.app) AUG.app.toggleDrums();
          renderModesGym(stage);
        });
      };
    } else {
      // Drill D: Modal Drone Ear Quiz
      if (!gymState.modeEarQ) pickModeEarQ();
      const q = gymState.modeEarQ;
      const choices = T.DIATONIC_MODES.slice(0, 6);

      body = `
        <div class="stat-bar">
          <div class="stat-box"><small>Modal Ear Accuracy</small><strong>${gymState.modeEarScore} / ${gymState.modeEarTotal}</strong></div>
          <div class="stat-box" style="flex:1;"><small>Tonic Drone</small><strong>Locked to Low A2 — Hear the Mode Color against A!</strong></div>
        </div>

        <div class="card card-elevated">
          <h3 style="margin:0 0 8px;">${AUG.icon('ear', 16)} Listen to the Scale Over the A2 Drone &amp; Name the Mode:</h3>
          <p style="margin:0;color:var(--accent-bright);font-weight:700;">${gymState.modeEarMsg}</p>
          <div style="display:flex;gap:8px;margin:12px 0;flex-wrap:wrap;">
            <button class="btn-primary btn-sm" id="mePlayBtn">${AUG.icon('volume', 13)} Play A2 Drone + Mode</button>
            <button class="btn-secondary btn-sm" id="meNextBtn">Next Mystery Mode ${AUG.icon('arrowRight', 13)}</button>
          </div>
          <div class="quiz-options">
            ${choices.map(m => `<button class="quiz-opt-btn" data-me-ans="${m.id}">${m.name} (${m.charNote})</button>`).join('')}
          </div>
        </div>
      `;

      postBind = () => {
        stage.querySelector('#mePlayBtn').addEventListener('click', () => {
          AUG.audio.playDroneNote(45, 4.2, 0.18);
          const seqMidis = [...q.target.intervals, 12, ...q.target.intervals.slice().reverse()].map(iv => 57 + iv);
          AUG.audio.playScaleMidis(seqMidis.slice(0, 9), 0.28);
        });
        stage.querySelector('#meNextBtn').addEventListener('click', () => {
          AUG.audio.stopDrone();
          pickModeEarQ();
          gymState.modeEarMsg = 'Press "Play A2 Drone + Mode" to listen.';
          renderModesGym(stage);
        });
        stage.querySelectorAll('[data-me-ans]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (q.answered) return;
            q.answered = true;
            gymState.modeEarTotal++;
            if (btn.dataset.meAns === q.target.id) {
              gymState.modeEarScore++;
              gymState.modeEarMsg = `Correct — ${q.target.name} (${q.target.charNote})!`;
            } else {
              gymState.modeEarMsg = `Incorrect — It was ${q.target.name} (${q.target.charNote}).`;
            }
            renderModesGym(stage);
          });
        });
      };
    }

    stage.innerHTML = subNav + body;
    stage.querySelectorAll('[data-mdrill]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopAllPacers();
        gymState.modeDrill = btn.dataset.mdrill;
        renderModesGym(stage);
      });
    });
    postBind();
  }

  function getJamModeForChord(chordObj) {
    if (!chordObj || !chordObj.modeLabel) return 'major';
    const lbl = chordObj.modeLabel.toLowerCase();
    for (const m of AUG.theory.DIATONIC_MODES) {
      if (lbl.includes(m.name.toLowerCase())) return m.id;
    }
    return 'major';
  }

  // Keep Live Jam Tracker synchronized when bottom audio transport switches bars
  if (AUG.audio && AUG.audio.onJamChord) {
    AUG.audio.onJamChord((chordObj) => {
      gymState.liveJamChord = chordObj;
      if (gymState.activeTab !== 'modes_gym' || gymState.modeDrill !== 'jamtracker') return;
      const svgHost = document.getElementById('ljBoxSvgHost');
      const banner = document.getElementById('ljChordBanner');
      if (!svgHost || !banner) return;
      const activeModeId = getJamModeForChord(chordObj);
      const chart = AUG.theory.buildModeBoxChart(activeModeId, gymState.jamKey, gymState.jamBoxNum, true);
      svgHost.innerHTML = AUG.diagrams.renderModeBoxSvg(chart, 'degrees', true, { maxWidth: '250px' });
      svgHost.querySelectorAll('[data-play-midi]').forEach(el => el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.playMidi))));
      banner.textContent = chordObj
        ? `${chordObj.label} · ${chart.modeRootName} ${chart.mode.name} (${chart.mode.charNote})`
        : `${gymState.jamKey} ${chart.mode.name} (Stopped)`;
    });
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
    stopAllPacers,
    openExam: (examType) => {
      stopAllPacers();
      gymState.activeTab = 'exams';
      gymState.examType = examType;
    },
    openTab: (tabId, opts = {}) => {
      stopAllPacers();
      gymState.activeTab = tabId || 'scales';
      if (opts && typeof opts === 'object') {
        Object.keys(opts).forEach(k => {
          if (k in gymState) gymState[k] = opts[k];
        });
      }
    }
  };
})();
