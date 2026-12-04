(function () {
  const AUG = (window.AUG = window.AUG || {});

  const state = {
    activeTool: 'slide-rule',
    key: 'A',
    harm: 'major',
    scaleId: 'major',
    labelMode: 'degrees', // degrees | notes | color
    boxFret: null,        // null or 0..10 (6-fret chromatic box)
    highlightChord: false,
    modeId: 'major',
    modeView: 'boxes',    // boxes | compare | alignment
    modeLabel: 'degrees', // degrees | fingers | notes | color
    modeFilter: 'all',    // all | 0 | 1 | 2
    modeTriadGlow: true,
    compareBox: 1,
    compareSameTonic: false,
    chordSubTab: 'caged', // caged | decoder | triads | formulas
    chordRoot: 'C',
    decoderForm: 'E',
    decoderType: 'Major',
    decoderRoot: 'G',
    circleKey: 'C',
    rhythmSub: 'intervals' // intervals | strumming | notation
  };

  function setState(patch) {
    Object.assign(state, patch);
  }

  // Build crisp SVG Chord Diagram (respects Left-Handed flip!)
  function renderChordSvg(frets, fingers, baseFret = 1, title = '') {
    const leftHanded = AUG.app ? AUG.app.getState().leftHanded : false;
    const order = leftHanded ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5];
    const w = 128, h = 138;
    const padL = 20, padT = 24, strGap = 17, fretGap = 20;
    let svg = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-label="${title}">`;

    // Nut or base fret label
    if (baseFret <= 1) {
      svg += `<rect x="${padL}" y="${padT - 3}" width="${strGap * 5}" height="5" fill="#e2e8f0" rx="1"/>`;
    } else {
      svg += `<text x="${leftHanded ? w - 12 : 6}" y="${padT + 14}" fill="#fbbf24" font-size="11" font-weight="800">${baseFret}fr</text>`;
    }

    // Frets (5 spaces)
    for (let f = 0; f <= 5; f++) {
      const y = padT + f * fretGap;
      svg += `<line x1="${padL}" y1="${y}" x2="${padL + strGap * 5}" y2="${y}" stroke="#64748b" stroke-width="${f === 0 ? 1.5 : 1}" />`;
    }

    // Strings
    order.forEach((strIdx, visIdx) => {
      const x = padL + visIdx * strGap;
      svg += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + fretGap * 5}" stroke="#cbd5e1" stroke-width="${1 + (5 - strIdx) * 0.2}" />`;
      const fVal = frets[strIdx];
      const fLabel = fingers ? fingers[strIdx] : '';

      if (fVal < 0) {
        svg += `<text x="${x}" y="${padT - 8}" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">X</text>`;
      } else if (fVal === 0) {
        const isRoot = fLabel === 'R';
        svg += `<circle cx="${x}" cy="${padT - 11}" r="5.5" fill="${isRoot ? '#ef4444' : 'none'}" stroke="${isRoot ? '#ef4444' : '#e2e8f0'}" stroke-width="1.6"/>`;
        if (isRoot) svg += `<text x="${x}" y="${padT - 8}" text-anchor="middle" fill="#fff" font-size="8" font-weight="800">R</text>`;
      } else {
        const relF = baseFret > 1 ? (fVal - baseFret + 1) : fVal;
        if (relF >= 1 && relF <= 5) {
          const cy = padT + (relF - 0.5) * fretGap;
          const isRoot = fLabel === 'R';
          svg += `<circle cx="${x}" cy="${cy}" r="7.5" fill="${isRoot ? '#ef4444' : '#3b82f6'}" stroke="#fff" stroke-width="1.2"/>`;
          svg += `<text x="${x}" y="${cy + 3.2}" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">${fLabel || relF}</text>`;
        }
      }
    });

    svg += `</svg>`;
    return svg;
  }

  function chordShapeToMidis(frets, shift = 0) {
    // frets ordered Low E (5) -> High E (0 in STRINGS)
    const lowToHigh = [...AUG.theory.STRINGS].reverse();
    const midis = [];
    frets.forEach((f, idx) => {
      if (f >= 0) midis.push(lowToHigh[idx].midi + f + shift);
    });
    return midis;
  }

  // =========================================================
  // 1. SCOTTY'S INTERACTIVE MUSIC SLIDE RULE
  // =========================================================
  function renderSlideRule(container) {
    const T = AUG.theory;
    const rootPc = T.noteToPc(state.key);
    const harm = T.HARMONIZATIONS[state.harm] || T.HARMONIZATIONS.major;
    const harmChords = T.buildHarmonizedChords(state.key, state.harm);

    // Build 12 chromatic columns starting from Root (1)
    const cols = [];
    for (let s = 0; s < 12; s++) {
      const pc = (rootPc + s) % 12;
      cols.push({
        semitone: s,
        pc,
        note: T.pcToNote(pc, state.key),
        meta: T.DEGREE_INFO[s]
      });
    }

    const keysHtml = T.CIRCLE_OF_FIFTHS.map(c =>
      `<button class="key-btn ${state.key === c.key ? 'active' : ''}" data-sr-key="${c.key}">${c.key}</button>`
    ).join('');

    const harmOpts = Object.entries(T.HARMONIZATIONS).map(([id, obj]) =>
      `<option value="${id}" ${state.harm === id ? 'selected' : ''}>${obj.name}</option>`
    ).join('');

    // Build mode rows matching the current harmonization
    const modeRowsHtml = harm.degrees.map((degObj, idx) => {
      const modeOffset = harm.baseIntervals[idx];
      const modeRootPc = (rootPc + modeOffset) % 12;
      const modeRootName = T.pcToNote(modeRootPc, state.key);
      // Compute mode intervals relative to its own tonic
      const modeIntervals = [];
      for (let k = 0; k < 7; k++) {
        const nextIdx = (idx + k) % 7;
        const iv = (harm.baseIntervals[nextIdx] - modeOffset + 12) % 12;
        modeIntervals.push(iv);
      }

      const cells = cols.map((col, colIdx) => {
        // What interval is this column relative to modeRootPc?
        const rel = (col.pc - modeRootPc + 12) % 12;
        const inScale = modeIntervals.includes(rel);
        const mMeta = T.DEGREE_INFO[rel];
        if (!inScale) {
          return `<td><span class="degree-chip dimmed">·</span></td>`;
        }
        return `<td class="slide-note-cell" data-play-midi="${48 + col.pc}" title="${col.note} (${mMeta.name} of ${modeRootName} ${degObj.mode})">
          <span class="degree-chip ${mMeta.cls}">${col.note}<small style="font-size:9px;opacity:.85;margin-left:2px;">${mMeta.label}</small></span>
        </td>`;
      }).join('');

      const chordLabel = harmChords[idx].triadName;
      const seventhLabel = harmChords[idx].seventhName;

      return `<tr class="${idx === 0 ? 'mode-row-active' : ''}">
        <td class="row-label">
          <span class="roman-badge">${degObj.roman}</span>
          <strong style="margin-left:6px;">${modeRootName} ${degObj.mode}</strong>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
            Triad: <span style="color:var(--accent-bright);font-weight:700;">${chordLabel}</span> · 7th: ${seventhLabel}
          </div>
        </td>
        ${cells}
      </tr>`;
    }).join('');

    const spellerCards = T.CHORD_FORMULAS.slice(0, 12).map(cf => {
      const notes = cf.intervals.map(iv => T.pcToNote((rootPc + iv) % 12, state.key)).join(' – ');
      return `<div class="chord-card" data-sr-chord="${cf.intervals.join(',')}">
        <h4>${state.key}${cf.suffix}</h4>
        <div class="chord-mood">${cf.name}</div>
        <div style="font-family:var(--font-mono);font-size:12px;color:var(--accent-bright);font-weight:700;">${notes}</div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${cf.formula}</div>
      </div>`;
    }).join('');

    container.innerHTML = `
      <div class="slide-rule-shell">
        <div class="slide-controls">
          <div>
            <h2 style="margin:0 0 4px;">${AUG.icon('ruler', 18)} Scotty’s Interactive Music Slide Rule</h2>
            <p style="margin:0;font-size:12.5px;color:var(--text-secondary);">
              Slide the Root (Red <strong>1</strong>) to any of the 12 keys. Click any note to hear it or click any mode row to sync the Rainbow Fretboard.
            </p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <label class="ctrl-label">
              <span>Harmonization</span>
              <select id="srHarmSelect">${harmOpts}</select>
            </label>
            <button class="btn-primary btn-sm" id="srSendToFretboard">${AUG.icon('neck', 14)} Open Key of ${state.key} on Fretboard</button>
          </div>
        </div>

        <div style="margin-bottom:12px;">
          <div style="font-size:11px;color:var(--text-muted);margin-bottom:5px;font-weight:700;">SLIDE ROOT TO KEY:</div>
          <div class="key-selector-strip">${keysHtml}</div>
        </div>

        <div class="slide-rule-frame">
          <table class="slide-table">
            <thead>
              <tr>
                <th class="row-label">Scale Degree / Interval</th>
                ${cols.map(c => `<th>
                  <div class="degree-chip ${c.meta.cls}">${c.meta.label}</div>
                </th>`).join('')}
              </tr>
              <tr>
                <th class="row-label">Key of ${state.key} Notes</th>
                ${cols.map(c => `<th class="slide-note-cell" data-play-midi="${48 + c.pc}" style="font-size:14px;color:var(--text-primary);">${c.note}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${modeRowsHtml}
            </tbody>
          </table>
        </div>

        <div style="margin-top:18px;">
          <h3 style="margin:0 0 10px;font-size:14px;">Key of ${state.key} — Core Chord Spellings (Click to Hear)</h3>
          <div class="chord-grid-cards">${spellerCards}</div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-sr-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.key = btn.dataset.srKey;
        renderSlideRule(container);
      });
    });

    container.querySelector('#srHarmSelect').addEventListener('change', (e) => {
      state.harm = e.target.value;
      renderSlideRule(container);
    });

    container.querySelector('#srSendToFretboard').addEventListener('click', () => {
      const map = { major: 'major', natural_minor: 'aeolian', harmonic_minor: 'harmonic_minor', dorian: 'dorian', mixolydian: 'mixolydian' };
      state.scaleId = map[state.harm] || 'major';
      switchToolInCurrentHost('fretboard');
    });

    container.querySelectorAll('[data-play-midi]').forEach(el => {
      el.addEventListener('click', () => {
        AUG.audio.playMidi(Number(el.dataset.playMidi));
      });
    });

    container.querySelectorAll('[data-sr-chord]').forEach(card => {
      card.addEventListener('click', () => {
        const ivs = card.dataset.srChord.split(',').map(Number);
        const midis = ivs.map(iv => 48 + ((rootPc + iv) % 12));
        AUG.audio.playChordMidis(midis, false);
      });
    });
  }

  // =========================================================
  // 2. COLOR-CODED 24-FRET RAINBOW FRETBOARD
  // =========================================================
  function renderFretboard(container) {
    const T = AUG.theory;
    const leftHanded = AUG.app ? AUG.app.getState().leftHanded : false;
    const scale = T.ALL_SCALES.find(s => s.id === state.scaleId) || T.MUST_KNOW_SCALES[1];
    const rootPc = T.noteToPc(state.key);

    const keyOptions = T.CIRCLE_OF_FIFTHS.map(c =>
      `<option value="${c.key}" ${state.key === c.key ? 'selected' : ''}>${c.key}</option>`
    ).join('');

    const groupOpts = [
      { label: '14 Must-Know + Blues Scales (p. 29 & 49)', list: T.MUST_KNOW_SCALES },
      { label: '7 Melodic Minor Modes (p. 40)', list: T.MELODIC_MINOR_MODES },
      { label: 'Exotic Scales Catalog (p. 41)', list: T.EXOTIC_SCALES }
    ].map(g => `<optgroup label="${g.label}">${g.list.map(s => `<option value="${s.id}" ${s.id === scale.id ? 'selected' : ''}>${s.name} (${s.roman})</option>`).join('')}</optgroup>`).join('');

    const fretsRange = Array.from({ length: 16 }, (_, i) => i); // 0..15

    const fretNumbersHtml = `<div class="fret-numbers-row">
      <span>Str</span>
      ${fretsRange.map(f => `<span>${f === 0 ? 'Open' : f}</span>`).join('')}
    </div>`;

    const stringsHtml = T.STRINGS.map(str => {
      const cells = fretsRange.map(fret => {
        const pc = (str.pc + fret) % 12;
        const rel = (pc - rootPc + 12) % 12;
        const scaleIdx = scale.intervals.indexOf(rel);
        const inScale = scaleIdx !== -1;
        const inBox = state.boxFret !== null && fret >= state.boxFret && fret <= state.boxFret + 5;
        const inlayCls = (str.num === 3 && [3,5,7,9,15].includes(fret)) ? 'inlay-single' : ((str.num === 2 || str.num === 4) && fret === 12 ? 'inlay-double' : '');

        let dotHtml = '';
        if (inScale) {
          const degLabel = scale.labels[scaleIdx];
          const meta = T.getDegreeMeta(rel, degLabel);
          const noteName = T.pcToNote(pc, state.key);
          const isChordTone = [0, 3, 4, 7, 10, 11].includes(rel) && (rel === 0 || rel === 3 || rel === 4 || rel === 7);
          const mutedOut = state.boxFret !== null && !inBox;

          let txt = degLabel;
          if (state.labelMode === 'notes') txt = noteName;
          else if (state.labelMode === 'color') txt = '';

          dotHtml = `<div class="fret-note-dot ${meta.cls} ${state.highlightChord && isChordTone ? 'is-chord-tone' : ''} ${mutedOut ? 'is-muted-scale' : ''}"
            title="${noteName} — Degree ${degLabel} (${meta.name})">
            ${txt}
          </div>`;
        }

        return `<div class="fret-cell ${fret === 0 ? 'nut-cell' : ''} ${inBox ? 'in-box' : ''} ${inlayCls}"
          data-fret-midi="${str.midi + fret}">
          ${dotHtml}
        </div>`;
      }).join('');

      return `<div class="string-row">
        <div style="font-weight:800;font-size:11.5px;text-align:center;color:var(--text-secondary);background:var(--bg-elevated);height:100%;display:grid;place-items:center;border-right:1px solid var(--border-subtle);z-index:2;">${str.name}</div>
        <div class="string-wire" style="height:${str.gauge}px;"></div>
        ${cells}
      </div>`;
    }).join('');

    // Formula display chips
    const formulaChips = scale.intervals.map((iv, i) => {
      const m = T.getDegreeMeta(iv, scale.labels[i]);
      const note = T.pcToNote((rootPc + iv) % 12, state.key);
      return `<span class="degree-chip ${m.cls}" style="gap:4px;padding:0 9px;">${m.label} <small style="opacity:.85;">${note}</small></span>`;
    }).join(' ');

    container.innerHTML = `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
          <div>
            <h2 style="margin:0 0 3px;">${AUG.icon('neck', 18)} Color-Coded Rainbow Fretboard</h2>
            <p style="margin:0;font-size:12.5px;color:var(--text-secondary);">Click any fret to hear it. Toggle the <strong>6-Fret Chromatic Box</strong> to isolate movable shapes or highlight embedded <strong>Primary-Color Triads (1-3-5)</strong>.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary btn-sm" id="fbPlayScaleBtn">${AUG.icon('play', 13)} Hear Scale</button>
            <button class="btn-secondary btn-sm" id="fbPlayTriadBtn">${AUG.icon('play', 13)} Hear Embedded Triad</button>
          </div>
        </div>

        <div class="fretboard-toolbar">
          <label class="ctrl-label"><span>Key</span><select id="fbKeySelect">${keyOptions}</select></label>
          <label class="ctrl-label"><span>Scale / Mode</span><select id="fbScaleSelect">${groupOpts}</select></label>
          <label class="ctrl-label"><span>Labels</span>
            <select id="fbLabelMode">
              <option value="degrees" ${state.labelMode === 'degrees' ? 'selected' : ''}>Degree Numbers (1, b3, 5)</option>
              <option value="notes" ${state.labelMode === 'notes' ? 'selected' : ''}>Note Letters (A, C, E)</option>
              <option value="color" ${state.labelMode === 'color' ? 'selected' : ''}>Colors Only (Ear/Visual)</option>
            </select>
          </label>
          <label class="ctrl-label"><span>6-Fret Box</span>
            <select id="fbBoxSelect">
              <option value="all" ${state.boxFret === null ? 'selected' : ''}>Full Neck (0–15)</option>
              ${[0,1,2,3,4,5,6,7,8,9,10].map(f => `<option value="${f}" ${state.boxFret === f ? 'selected' : ''}>Box @ Fret ${f}–${f+5}</option>`).join('')}
            </select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="fbHighlightChord" ${state.highlightChord ? 'checked' : ''} style="accent-color:var(--accent);" />
            <span>Glow Embedded Triad (1-3-5)</span>
          </label>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:12px;">
          <strong style="font-size:12px;color:var(--text-muted);margin-right:4px;">${state.key} ${scale.name}:</strong>
          ${formulaChips}
        </div>

        <div class="fretboard-wrap">
          <div class="fretboard-grid ${leftHanded ? 'left-handed' : ''}">
            ${fretNumbersHtml}
            ${stringsHtml}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#fbKeySelect').addEventListener('change', (e) => {
      state.key = e.target.value;
      renderFretboard(container);
    });
    container.querySelector('#fbScaleSelect').addEventListener('change', (e) => {
      state.scaleId = e.target.value;
      renderFretboard(container);
    });
    container.querySelector('#fbLabelMode').addEventListener('change', (e) => {
      state.labelMode = e.target.value;
      renderFretboard(container);
    });
    container.querySelector('#fbBoxSelect').addEventListener('change', (e) => {
      state.boxFret = e.target.value === 'all' ? null : Number(e.target.value);
      renderFretboard(container);
    });
    container.querySelector('#fbHighlightChord').addEventListener('change', (e) => {
      state.highlightChord = e.target.checked;
      renderFretboard(container);
    });

    container.querySelector('#fbPlayScaleBtn').addEventListener('click', () => {
      const base = 48 + rootPc;
      const midis = [...scale.intervals.map(iv => base + iv), base + 12];
      AUG.audio.playScaleMidis(midis, 0.22);
    });

    container.querySelector('#fbPlayTriadBtn').addEventListener('click', () => {
      const hasMin3 = scale.intervals.includes(3) && !scale.intervals.includes(4);
      const hasDim5 = scale.intervals.includes(6) && !scale.intervals.includes(7);
      const triad = [0, hasMin3 ? 3 : 4, hasDim5 ? 6 : 7];
      AUG.audio.playChordMidis(triad.map(iv => 48 + rootPc + iv), false);
    });

    container.querySelectorAll('[data-fret-midi]').forEach(cell => {
      cell.addEventListener('click', () => {
        AUG.audio.playMidi(Number(cell.dataset.fretMidi));
      });
    });
  }

  // =========================================================
  // 3. CHORDS, CAGED, TRIADS & 38-FORMULA ENCYCLOPEDIA
  // =========================================================
  function renderChordsLab(container) {
    const T = AUG.theory;

    const subTabsHtml = `
      <div class="gym-tabs" style="margin-bottom:14px;">
        <button class="gym-tab ${state.chordSubTab === 'caged' ? 'active' : ''}" data-csub="caged">5 Forms × 6 Moods (p. 9)</button>
        <button class="gym-tab ${state.chordSubTab === 'decoder' ? 'active' : ''}" data-csub="decoder">Work Backwards Decoder (p. 10)</button>
        <button class="gym-tab ${state.chordSubTab === 'triads' ? 'active' : ''}" data-csub="triads">Triad Inversions &amp; Arpeggios (p. 57–58)</button>
        <button class="gym-tab ${state.chordSubTab === 'formulas' ? 'active' : ''}" data-csub="formulas">All 38 Chord Formulas (p. 55)</button>
      </div>
    `;

    let bodyHtml = '';

    if (state.chordSubTab === 'caged') {
      const qualities = ['Major', 'Minor', '7', 'Min7', 'Maj7', '5'];
      bodyHtml = Object.entries(T.CAGED_FORMS).map(([formKey, formObj]) => {
        const cards = qualities.map(q => {
          const sh = formObj.shapes[q];
          return `<div class="chord-card" data-play-shape="${sh.frets.join(',')}">
            <h4>${formKey} Form — ${q}</h4>
            <div class="chord-mood">Mood: ${sh.mood}</div>
            ${renderChordSvg(sh.frets, sh.fingers, 1, `${formKey} ${q}`)}
          </div>`;
        }).join('');
        return `<div style="margin-bottom:20px;">
          <h3 style="margin:0 0 10px;">${formObj.name} (Root on String ${6 - formObj.rootStringIdx} — Open ${formObj.openRootNote})</h3>
          <div class="chord-grid-cards" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));">${cards}</div>
        </div>`;
      }).join('');
    } else if (state.chordSubTab === 'decoder') {
      const formObj = T.CAGED_FORMS[state.decoderForm];
      const sh = formObj.shapes[state.decoderType];
      const targetPc = T.noteToPc(state.decoderRoot);
      const shift = (targetPc - formObj.openRootPc + 12) % 12;
      const actualFrets = sh.frets.map(f => (f < 0 ? -1 : f + shift));
      const baseFret = shift === 0 ? 1 : shift;
      const chordLabel = `${state.decoderRoot} ${state.decoderType} in the ${state.decoderForm} Form`;

      bodyHtml = `
        <div class="grid-2">
          <div class="card card-elevated">
            <h3>${AUG.icon('search', 16)} Work Backwards Through The Chord Name (p. 10)</h3>
            <p style="font-size:13px;color:var(--text-secondary);">Scotty’s 3-step trick: Pick the <strong>Finger Form</strong>, pick the <strong>Type</strong>, then slide the bar until the Red <strong>R</strong> lands on your <strong>Root Note</strong>!</p>
            <div style="display:grid;gap:10px;margin-top:12px;">
              <label class="ctrl-label"><span>1. Root Note</span>
                <select id="decRootSel">${T.CIRCLE_OF_FIFTHS.map(c => `<option value="${c.key}" ${state.decoderRoot === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>2. Type of Chord</span>
                <select id="decTypeSel">${['Major','Minor','7','Min7','Maj7','5'].map(t => `<option value="${t}" ${state.decoderType === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
              </label>
              <label class="ctrl-label"><span>3. Finger Form</span>
                <select id="decFormSel">${['E','A','D','G','C'].map(f => `<option value="${f}" ${state.decoderForm === f ? 'selected' : ''}>${f} Form</option>`).join('')}</select>
              </label>
            </div>
            <div style="margin-top:14px;padding:12px;border-radius:10px;background:var(--bg-inset);border:1px solid var(--border-subtle);">
              <div style="font-size:12px;color:var(--text-muted);">Resulting Bar Shift:</div>
              <strong style="color:var(--accent-bright);font-size:15px;">${chordLabel}</strong>
              <p style="margin:5px 0 0;font-size:12.5px;color:var(--text-secondary);">
                Open ${formObj.openRootNote} ${state.decoderType} moved up <strong>${shift} fret${shift === 1 ? '' : 's'}</strong> (Root on String ${6 - formObj.rootStringIdx}, Fret ${shift}).
              </p>
            </div>
          </div>
          <div class="card card-elevated" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <h3 style="margin-bottom:4px;">${chordLabel}</h3>
            <div class="chord-mood">Mood: ${sh.mood}</div>
            ${renderChordSvg(actualFrets, sh.fingers, baseFret, chordLabel)}
            <div style="display:flex;gap:8px;margin-top:12px;">
              <button class="btn-primary btn-sm" id="decStrumBtn">${AUG.icon('chord', 14)} Strum</button>
              <button class="btn-secondary btn-sm" id="decArpBtn">${AUG.icon('waveform', 14)} Arpeggiate</button>
            </div>
          </div>
        </div>
      `;
    } else if (state.chordSubTab === 'triads') {
      const triadShapes = [
        { name: 'C Major — Root Pos (1-3-5)', sub: 'Strings 3-2-1 · Fret 3–5', frets: [-1,-1,-1,5,5,3], fingers: ['x','x','x','R','3','5'], base: 3 },
        { name: 'C Major — 1st Inv (3-5-1)',  sub: 'Strings 3-2-1 · Fret 5–8', frets: [-1,-1,-1,9,8,8], fingers: ['x','x','x','3','5','R'], base: 7 },
        { name: 'C Major — 2nd Inv (5-1-3)',  sub: 'Strings 3-2-1 · Fret 12–13', frets: [-1,-1,-1,12,13,12], fingers: ['x','x','x','5','R','3'], base: 11 },
        { name: 'C Minor — Root Pos (1-b3-5)', sub: 'Strings 3-2-1 · Fret 3–5', frets: [-1,-1,-1,5,4,3], fingers: ['x','x','x','R','b3','5'], base: 3 },
        { name: 'C Minor — 1st Inv (b3-5-1)', sub: 'Strings 3-2-1 · Fret 8',   frets: [-1,-1,-1,8,8,8], fingers: ['x','x','x','b3','5','R'], base: 7 },
        { name: 'C Minor — 2nd Inv (5-1-b3)', sub: 'Strings 3-2-1 · Fret 11–13', frets: [-1,-1,-1,12,13,11], fingers: ['x','x','x','5','R','b3'], base: 11 },
        { name: 'Open Voicing (C Root Pos)', sub: 'Uses 6ths (Inverted 3rds! p.57)', frets: [-1,3,-1,5,5,-1], fingers: ['x','R','x','5','3','x'], base: 2 },
        { name: 'Open Voicing (C 1st Inv)',  sub: 'Mute middle strings (p. 57)', frets: [0,-1,5,-1,5,-1], fingers: ['3','x','5','x','R','x'], base: 1 }
      ];
      bodyHtml = `
        <p style="font-size:13px;color:var(--text-secondary);margin-top:0;">
          Handbook pp. 57–58: Compact 3-string Triads derive straight from CAGED forms. Click any diagram to hear it! Remember: when playing <strong>Arpeggios</strong> sequentially, you can play two notes on the same string (like 3 and 5 on the A string).
        </p>
        <div class="chord-grid-cards">
          ${triadShapes.map(t => `<div class="chord-card" data-play-shape="${t.frets.join(',')}" data-arp="1">
            <h4>${t.name}</h4>
            <div class="chord-mood">${t.sub}</div>
            ${renderChordSvg(t.frets, t.fingers, t.base, t.name)}
          </div>`).join('')}
        </div>
      `;
    } else if (state.chordSubTab === 'formulas') {
      const rootPc = T.noteToPc(state.chordRoot);
      const cards = T.CHORD_FORMULAS.map(cf => {
        const notes = cf.intervals.map(iv => T.pcToNote((rootPc + iv) % 12, state.chordRoot)).join(' – ');
        return `<div class="chord-card" data-formula-ivs="${cf.intervals.join(',')}">
          <h4>${state.chordRoot}${cf.suffix}</h4>
          <div class="chord-mood">${cf.name}</div>
          <div style="font-family:var(--font-mono);font-size:12px;color:var(--accent-bright);font-weight:700;">${notes}</div>
          <div style="font-size:11px;color:var(--text-muted);margin:4px 0 6px;">Formula: ${cf.formula}</div>
          <div style="font-size:10.5px;color:var(--text-secondary);">${cf.mood}</div>
        </div>`;
      }).join('');
      bodyHtml = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
          <p style="margin:0;font-size:13px;color:var(--text-secondary);">All 38 Chord Formulas from Handbook p. 55. Click any chord card to hear it!</p>
          <label class="ctrl-label"><span>Root Key</span>
            <select id="cfRootSel">${T.CIRCLE_OF_FIFTHS.map(c => `<option value="${c.key}" ${state.chordRoot === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}</select>
          </label>
        </div>
        <div class="chord-grid-cards">${cards}</div>
      `;
    }

    container.innerHTML = `
      <div class="card">
        <h2 style="margin:0 0 8px;">${AUG.icon('chord', 18)} Chords, CAGED, Triads &amp; 38-Formula Matrix</h2>
        ${subTabsHtml}
        ${bodyHtml}
      </div>
    `;

    container.querySelectorAll('[data-csub]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.chordSubTab = btn.dataset.csub;
        renderChordsLab(container);
      });
    });

    container.querySelectorAll('[data-play-shape]').forEach(card => {
      card.addEventListener('click', () => {
        const frets = card.dataset.playShape.split(',').map(Number);
        AUG.audio.playChordMidis(chordShapeToMidis(frets), card.dataset.arp === '1');
      });
    });

    if (state.chordSubTab === 'decoder') {
      const formObj = T.CAGED_FORMS[state.decoderForm];
      const sh = formObj.shapes[state.decoderType];
      const shift = (T.noteToPc(state.decoderRoot) - formObj.openRootPc + 12) % 12;
      const midis = chordShapeToMidis(sh.frets, shift);

      container.querySelector('#decRootSel').addEventListener('change', e => { state.decoderRoot = e.target.value; renderChordsLab(container); });
      container.querySelector('#decTypeSel').addEventListener('change', e => { state.decoderType = e.target.value; renderChordsLab(container); });
      container.querySelector('#decFormSel').addEventListener('change', e => { state.decoderForm = e.target.value; renderChordsLab(container); });
      container.querySelector('#decStrumBtn').addEventListener('click', () => AUG.audio.playChordMidis(midis, false));
      container.querySelector('#decArpBtn').addEventListener('click', () => AUG.audio.playChordMidis(midis, true));
    }

    if (state.chordSubTab === 'formulas') {
      const rootPc = T.noteToPc(state.chordRoot);
      container.querySelector('#cfRootSel').addEventListener('change', e => { state.chordRoot = e.target.value; renderChordsLab(container); });
      container.querySelectorAll('[data-formula-ivs]').forEach(card => {
        card.addEventListener('click', () => {
          const ivs = card.dataset.formulaIvs.split(',').map(Number);
          const midis = ivs.map((iv, i) => 48 + ((rootPc + iv) % 12) + (i > 3 ? 12 : 0));
          AUG.audio.playChordMidis(midis, true);
        });
      });
    }
  }

  // =========================================================
  // 4. CIRCLE OF 4THS / 5THS & MODULATION MAP (p. 62-64)
  // =========================================================
  function renderCircleLab(container) {
    const T = AUG.theory;
    const keys = T.CIRCLE_OF_FIFTHS;
    const selIdx = keys.findIndex(k => k.key === state.circleKey);
    const active = keys[selIdx >= 0 ? selIdx : 0];

    const cx = 200, cy = 200, rOuter = 175, rMid = 112, rInner = 62;
    let wedges = '';
    keys.forEach((kObj, idx) => {
      const a0 = ((idx * 30 - 105) * Math.PI) / 180;
      const a1 = (((idx + 1) * 30 - 105) * Math.PI) / 180;
      const midA = (a0 + a1) / 2;
      const isSel = kObj.key === active.key;
      const isNeighbor = ((idx - selIdx + 12) % 12 === 1) || ((idx - selIdx + 12) % 12 === 11);

      const arc = (r1, r2) => {
        const x0 = cx + r2 * Math.cos(a0), y0 = cy + r2 * Math.sin(a0);
        const x1 = cx + r2 * Math.cos(a1), y1 = cy + r2 * Math.sin(a1);
        const x2 = cx + r1 * Math.cos(a1), y2 = cy + r1 * Math.sin(a1);
        const x3 = cx + r1 * Math.cos(a0), y3 = cy + r1 * Math.sin(a0);
        return `M${x0},${y0} A${r2},${r2} 0 0,1 ${x1},${y1} L${x2},${y2} A${r1},${r1} 0 0,0 ${x3},${y3} Z`;
      };

      const fillOuter = isSel ? '#ef4444' : (isNeighbor ? '#334155' : '#1e293b');
      const fillInner = isSel ? '#991b1b' : (isNeighbor ? '#1e293b' : '#0f172a');

      const txO = cx + ((rMid + rOuter) / 2) * Math.cos(midA);
      const tyO = cy + ((rMid + rOuter) / 2) * Math.sin(midA);
      const txI = cx + ((rInner + rMid) / 2) * Math.cos(midA);
      const tyI = cy + ((rInner + rMid) / 2) * Math.sin(midA);

      wedges += `<g class="circle-wedge" data-circle-key="${kObj.key}">
        <path d="${arc(rMid, rOuter)}" fill="${fillOuter}" stroke="#475569" stroke-width="1.5"/>
        <path d="${arc(rInner, rMid)}" fill="${fillInner}" stroke="#475569" stroke-width="1.5"/>
        <text x="${txO}" y="${tyO + 5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">${kObj.key}</text>
        <text x="${txI}" y="${tyI + 4}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="700">${kObj.relMinor}</text>
      </g>`;
    });

    const cwKey = keys[(selIdx + 1) % 12];
    const ccwKey = keys[(selIdx + 11) % 12];
    const diatonic = T.buildHarmonizedChords(active.key, 'major');

    container.innerHTML = `
      <div class="card">
        <h2 style="margin:0 0 6px;">${AUG.icon('circle', 18)} Circle of 4ths &amp; 5ths + Modulation Map (pp. 20, 62, 64)</h2>
        <p style="margin:0 0 16px;font-size:13px;color:var(--text-secondary);">
          Clockwise = <strong>Circle of 5ths</strong> (each new sharp is the 7th degree). Counterclockwise = <strong>Circle of 4ths</strong> (each new flat is the 4th degree). Click any key to inspect its Key Signature, Relative Minor, and Pivot Modulation neighbors!
        </p>
        <div class="circle-layout">
          <svg class="circle-svg" viewBox="0 0 400 400">
            ${wedges}
            <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="#0c0e13" stroke="#f59e0b" stroke-width="2"/>
            <text x="${cx}" y="${cy - 10}" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="800">CIRCLE OF</text>
            <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="#f3f4f6" font-size="15" font-weight="800">4ths ◀ ▶ 5ths</text>
          </svg>

          <div class="card card-elevated">
            <h3 style="font-size:18px;margin-bottom:6px;">Key of ${active.key} Major / ${active.relMinor} Relative Minor</h3>
            <p style="margin:0 0 12px;font-size:13px;color:var(--text-secondary);">
              <strong>Key Signature:</strong> ${active.accCount === 0 ? '0 Sharps or Flats' : `${active.accCount} ${active.accType}${active.accCount > 1 ? 's' : ''} (${active.accNotes.join(', ')})`}
              ${active.enharmonic ? ` · Enharmonic: <strong>${active.enharmonic}</strong>` : ''}
            </p>
            <div style="margin-bottom:14px;">
              <div style="font-size:11.5px;color:var(--text-muted);font-weight:700;margin-bottom:6px;">DIATONIC CHORDS IN ${active.key.toUpperCase()} (Click to hear):</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${diatonic.map(d => `<button class="btn-secondary btn-sm" data-circle-chord="${d.rootPc}|${d.quality}">${d.roman}: ${d.triadName}</button>`).join('')}
              </div>
            </div>
            <div style="padding:12px;border-radius:10px;background:var(--bg-inset);border:1px solid var(--border-subtle);">
              <strong style="color:var(--accent-bright);font-size:13px;">Closely Related Pivot Keys (Lesson 31, p. 62)</strong>
              <p style="margin:6px 0 0;font-size:12.5px;color:var(--text-secondary);">
                <strong>${active.key}</strong> shares 7 notes with <strong>${active.relMinor}</strong>, and shares 6 notes + common pivot chords with
                <strong>${cwKey.key} / ${cwKey.relMinor}</strong> (5th clockwise) and <strong>${ccwKey.key} / ${ccwKey.relMinor}</strong> (4th counterclockwise).
              </p>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-circle-key]').forEach(g => {
      g.addEventListener('click', () => {
        state.circleKey = g.dataset.circleKey;
        renderCircleLab(container);
      });
    });

    container.querySelectorAll('[data-circle-chord]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [pcStr, qual] = btn.dataset.circleChord.split('|');
        const pc = Number(pcStr);
        const ivs = qual === 'Major' ? [0, 4, 7] : (qual === 'Minor' ? [0, 3, 7] : [0, 3, 6]);
        AUG.audio.playChordMidis(ivs.map(v => 48 + pc + v), false);
      });
    });
  }

  // =========================================================
  // 5. RHYTHM, NOTATION & 13 INTERVALS LAB
  // =========================================================
  function renderRhythmLab(container) {
    const T = AUG.theory;

    const tabs = `
      <div class="gym-tabs" style="margin-bottom:14px;">
        <button class="gym-tab ${state.rhythmSub === 'intervals' ? 'active' : ''}" data-rsub="intervals">13 Simple Intervals &amp; Rule of 9 (p. 25–27)</button>
        <button class="gym-tab ${state.rhythmSub === 'strumming' ? 'active' : ''}" data-rsub="strumming">Bail Strumming &amp; Pattern Player (p. 12–13)</button>
        <button class="gym-tab ${state.rhythmSub === 'notation' ? 'active' : ''}" data-rsub="notation">6 Areas, Staff/Tab &amp; Note Values (p. 3, 18–21)</button>
      </div>
    `;

    let body = '';
    if (state.rhythmSub === 'intervals') {
      const rows = T.INTERVALS_13.map(iv => {
        const meta = T.DEGREE_INFO[iv.semitones % 12];
        return `<tr>
          <td><span class="degree-chip ${meta.cls}">${iv.deg}</span></td>
          <td><strong>${iv.name}</strong><div style="font-size:11px;color:var(--text-muted);">${iv.alt}</div></td>
          <td style="font-family:var(--font-mono);">${iv.semitones} half (${iv.wholeSteps} whole)</td>
          <td>${iv.inverted}</td>
          <td style="font-size:12px;color:var(--text-secondary);">${iv.songCue}</td>
          <td>
            <button class="btn-secondary btn-sm" data-play-iv="${iv.semitones}|0">Melodic</button>
            <button class="btn-ghost btn-sm" data-play-iv="${iv.semitones}|1">Harmonic</button>
          </td>
        </tr>`;
      }).join('');
      body = `
        <p style="margin-top:0;font-size:13px;color:var(--text-secondary);">Click <strong>Melodic</strong> or <strong>Harmonic</strong> to hear any of the 13 Simple Intervals (from A3). Notice the <strong>Rule of 9</strong> inversions: Major ↔ Minor, Aug ↔ Dim, Perfect stays Perfect!</p>
        <div class="slide-rule-frame">
          <table class="slide-table">
            <thead><tr><th>Deg</th><th class="row-label">Interval Name</th><th>Distance</th><th>Inversion (Rule of 9)</th><th>Ear Cue</th><th>Listen</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    } else if (state.rhythmSub === 'strumming') {
      body = `
        <div class="grid-2">
          <div class="card card-elevated">
            <h3>Scotty’s Strumming Rates &amp; "Bail" Table (p. 13)</h3>
            <p style="font-size:12.5px;color:var(--text-secondary);">Start with <strong>1 Down</strong> per bar so you have 3 full beats to switch chords, then double the rate to cut your Bail window in half!</p>
            <table class="bail-grid">
              <thead><tr><th>Rate</th><th>Strums / Bar</th><th>Count (<code>*</code> = Bail)</th></tr></thead>
              <tbody>
                <tr><td>Whole</td><td>1 Down</td><td><strong>①*</strong> · 2 · 3 · 4 ·</td></tr>
                <tr><td>Half</td><td>2 Down</td><td><strong>①</strong> · 2 · <strong>③*</strong> · 4 ·</td></tr>
                <tr><td>Quarter</td><td>4 Down</td><td><strong>①</strong> <strong>②</strong> <strong>③</strong> <strong>④*</strong></td></tr>
                <tr><td>Eighth</td><td>Down / Up</td><td><strong>① + ② + ③ + ④ +*</strong></td></tr>
                <tr><td>16th</td><td>Double Time</td><td><strong>1 e + u 2 e + u 3 e + u 4 e + u*</strong></td></tr>
              </tbody>
            </table>
          </div>
          <div class="card card-elevated">
            <h3>Classic Strumming Pattern (p. 13)</h3>
            <p style="font-size:12.5px;color:var(--text-secondary);">Keep your picking hand moving like a pendulum on every 8th note, and miss the muted <code>•</code> strokes!</p>
            <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;text-align:center;margin:16px 0;font-family:var(--font-mono);">
              ${['1','+','2','+','3','+','4','+'].map((c,i) => {
                const act = ['D','•','D','U','•','U','D','U'][i];
                return `<div style="padding:10px 4px;border-radius:8px;background:var(--bg-inset);border:1px solid var(--border-subtle);">
                  <div style="font-size:11px;color:var(--text-muted);">${c}</div>
                  <div style="font-size:16px;font-weight:800;color:${act === '•' ? 'var(--text-muted)' : 'var(--accent-bright)'};">${act}</div>
                </div>`;
              }).join('')}
            </div>
            <button class="btn-primary btn-sm" id="playStrumPatternBtn">${AUG.icon('play', 13)} Hear Strumming Pattern (Am)</button>
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="grid-2">
          <div class="card card-elevated">
            <h3>The 6 Main Areas Checklist (p. 3)</h3>
            <ul class="concept-list">
              <li><strong>1. Pitch:</strong> High/low notes &amp; 50 patterns — <em>"Did I play the right notes?"</em></li>
              <li><strong>2. Rhythm:</strong> Beat, tempo, pulse — <em>"Did I keep with the beat?"</em></li>
              <li><strong>3. Timbre:</strong> Tone, EQ, distortion — <em>"How did I SOUND?"</em></li>
              <li><strong>4. Dynamics:</strong> Volume &amp; phrasing — <em>"Did I play at the right volume?"</em></li>
              <li><strong>5. Technique:</strong> Physical posture &amp; hands — <em>"Did I cooperate with the machine?"</em></li>
              <li><strong>6. Notation:</strong> Reading written music — <em>"How is my reading coming?"</em></li>
            </ul>
          </div>
          <div class="card card-elevated">
            <h3>Note &amp; Rest Values Across Time Signatures (p. 21)</h3>
            <table class="bail-grid">
              <thead><tr><th>Symbol</th><th>In 4/4</th><th>In 2/2</th><th>In 6/8</th></tr></thead>
              <tbody>
                <tr><td>Whole Note / Rest</td><td>4 beats</td><td>2 beats</td><td>8 beats</td></tr>
                <tr><td>Half Note / Rest</td><td>2 beats</td><td>1 beat</td><td>4 beats</td></tr>
                <tr><td>Quarter Note / Rest</td><td>1 beat</td><td>1/2 beat</td><td>2 beats</td></tr>
                <tr><td>Eighth Note / Rest</td><td>1/2 beat</td><td>1/4 beat</td><td>1 beat</td></tr>
                <tr><td>16th Note / Rest</td><td>1/4 beat</td><td>1/8 beat</td><td>1/2 beat</td></tr>
              </tbody>
            </table>
            <p style="font-size:12px;color:var(--text-muted);margin:10px 0 0;"><strong>Dot rule:</strong> Adds half the note’s value. <strong>Guitar Staff rule:</strong> Written on Treble (G) Clef 1 octave higher than sounding pitch.</p>
          </div>
        </div>
      `;
    }

    container.innerHTML = `<div class="card"><h2 style="margin:0 0 8px;">${AUG.icon('waveform', 18)} Rhythm, Notation &amp; Intervals Lab</h2>${tabs}${body}</div>`;

    container.querySelectorAll('[data-rsub]').forEach(btn => {
      btn.addEventListener('click', () => { state.rhythmSub = btn.dataset.rsub; renderRhythmLab(container); });
    });
    container.querySelectorAll('[data-play-iv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [semi, harm] = btn.dataset.playIv.split('|').map(Number);
        AUG.audio.playInterval(57, semi, harm === 1);
      });
    });
    const strumBtn = container.querySelector('#playStrumPatternBtn');
    if (strumBtn) {
      strumBtn.addEventListener('click', () => {
        const am = [45, 52, 57, 60, 64];
        const offsets = [0, 0.5, 0.75, 1.25, 1.5, 1.75]; // beats for D - D U - U D U
        const beatSec = 60 / Math.max(60, AUG.audio.getState().bpm);
        offsets.forEach((b, i) => {
          setTimeout(() => AUG.audio.playChordMidis(i % 2 === 1 ? [...am].reverse() : am, false), b * beatSec * 1000);
        });
      });
    }
  }

  // =========================================================
  // 6. SCOTTY'S 12 MODE BOX CHARTS & FLASH CARDS (pp. 30, 36, 38-39)
  // =========================================================
  function renderModeBoxSvg(chart, labelType = 'degrees', triadGlow = true, opts = {}) {
    const leftHanded = AUG.app ? AUG.app.getState().leftHanded : false;
    const strOrder = leftHanded ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5];
    const strLabels = ['E', 'A', 'D', 'G', 'B', 'e'];
    const w = 198, h = 210;
    const padL = 34, padT = 26, strGap = 25, fretGap = 32;
    const maxW = opts.maxWidth || '200px';
    const activeDotKey = opts.activeDotKey || null;
    const changedKeys = opts.changedKeys || null;
    const ghostDots = opts.ghostDots || [];
    const targetDotKeys = opts.targetDotKeys || null;

    let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${maxW};height:auto;display:block;margin:0 auto;" aria-label="${chart.mode.name} Box ${chart.boxNum}">`;
    // Fretboard wood inset background
    svg += `<rect x="${padL - 8}" y="${padT}" width="${strGap * 5 + 16}" height="${fretGap * 5}" rx="6" fill="#181210" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>`;

    // Highlight 4-fret finger core (rows 2..5) when index shift is active on row 1
    if (chart.hasIndexShift) {
      svg += `<rect x="${padL - 4}" y="${padT + fretGap}" width="${strGap * 5 + 8}" height="${fretGap * 4}" fill="rgba(245, 158, 11, 0.06)" rx="3"/>`;
      // Index shift chevron marker matching p. 38 IONIAN 1
      const arrowX = leftHanded ? (padL + strGap * 5 + 9) : (padL - 15);
      const arrowY = padT + fretGap * 0.5;
      svg += leftHanded
        ? `<polygon points="${arrowX},${arrowY} ${arrowX + 6},${arrowY - 3.5} ${arrowX + 6},${arrowY + 3.5}" fill="#f59e0b"/>`
        : `<polygon points="${arrowX + 6},${arrowY} ${arrowX},${arrowY - 3.5} ${arrowX},${arrowY + 3.5}" fill="#f59e0b"/>`;
    }

    // 6 horizontal fret lines framing 5 fret rows
    for (let r = 0; r <= 5; r++) {
      const y = padT + r * fretGap;
      svg += `<line x1="${padL - 8}" y1="${y}" x2="${padL + strGap * 5 + 8}" y2="${y}" stroke="${r === 0 ? '#94a3b8' : '#475569'}" stroke-width="${r === 0 ? 2 : 1}"/>`;
    }

    // Fret number markers (row 1..5 on margin)
    for (let r = 1; r <= 5; r++) {
      const cy = padT + (r - 0.5) * fretGap;
      const fretNum = chart.startFret + r - 1;
      const fx = leftHanded ? (padL + strGap * 5 + 24) : 10;
      if (r === 1 || r === 3 || r === 5) {
        svg += `<text x="${fx}" y="${cy + 3.5}" text-anchor="middle" fill="${r === 1 && chart.hasIndexShift ? '#fbbf24' : '#64748b'}" font-size="9.5" font-weight="700" font-family="monospace">${fretNum}</text>`;
      }
    }

    // String names & wires
    strOrder.forEach((sIdx, visIdx) => {
      const x = padL + visIdx * strGap;
      svg += `<text x="${x}" y="${padT - 9}" text-anchor="middle" fill="#7d879b" font-size="10" font-weight="700">${strLabels[sIdx]}</text>`;
      svg += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + fretGap * 5}" stroke="#94a3b8" stroke-width="${1 + (5 - sIdx) * 0.18}" opacity="0.65"/>`;

      // Optional ghost outlines showing where notes moved FROM in parallel morph
      ghostDots.filter(g => g.strIdx === sIdx).forEach(g => {
        const gcy = padT + (g.row - 0.5) * fretGap;
        svg += `<circle cx="${x}" cy="${gcy}" r="8" fill="rgba(148,163,184,0.08)" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="2.5 2"/>`;
        if (g.label) {
          svg += `<text x="${x}" y="${gcy + 3}" text-anchor="middle" fill="#94a3b8" font-size="7.5" font-weight="700">${g.label}</text>`;
        }
      });

      const dots = chart.dotsByString[sIdx] || [];
      dots.forEach(d => {
        const key = `${sIdx}-${d.row}`;
        const cy = padT + (d.row - 0.5) * fretGap;
        const isActive = activeDotKey === key;
        const isChanged = changedKeys && changedKeys.has(key);
        const isTargetFound = targetDotKeys && targetDotKeys.has(key);
        const isTriadTone = [1, 3, 5].includes(d.meta.deg);
        const textDark = (d.meta.deg === 3 || d.meta.deg === 4);
        let txt = d.degLabel;
        if (labelType === 'fingers') txt = String(d.finger);
        else if (labelType === 'notes') txt = d.noteName;
        else if (labelType === 'color') txt = '';

        const ring = isActive
          ? `stroke="#fbbf24" stroke-width="3"`
          : (isChanged
            ? `stroke="#38bdf8" stroke-width="2.6"`
            : (isTargetFound
              ? `stroke="#34d399" stroke-width="2.8"`
              : ((triadGlow && isTriadTone) ? `stroke="#ffffff" stroke-width="2"` : `stroke="rgba(12,14,19,0.85)" stroke-width="1.2"`)));

        const r = isActive ? 11 : (isChanged || (triadGlow && isTriadTone) ? 10 : 8.5);
        const dataAttrs = opts.selectable
          ? `data-box-dot="${key}|${d.degLabel}|${d.noteName}|${d.finger}|${d.actualFret}|${d.midi}|${d.meta.deg}"`
          : `data-play-midi="${d.midi}"`;

        svg += `<g class="mode-dot-hit" ${dataAttrs} style="cursor:pointer;">`;
        if (isActive) {
          svg += `<circle cx="${x}" cy="${cy}" r="14.5" fill="none" stroke="#fbbf24" stroke-width="1.6" opacity="0.7"/>`;
        } else if (isChanged) {
          svg += `<circle cx="${x}" cy="${cy}" r="13.5" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="3 2"/>`;
        }
        svg += `<circle cx="${x}" cy="${cy}" r="${r}" fill="${d.meta.color}" ${ring}/>`;
        if (txt) {
          svg += `<text x="${x}" y="${cy + 3.4}" text-anchor="middle" fill="${textDark ? '#0b1320' : '#ffffff'}" font-size="${txt.length > 2 ? 7.5 : 9.2}" font-weight="800" font-family="Inter, sans-serif">${txt}</text>`;
        }
        svg += `<title>${d.noteName} — Degree ${d.degLabel} (Finger ${d.finger}, Fret ${d.actualFret})</title>`;
        svg += `</g>`;
      });
    });

    svg += `</svg>`;
    return svg;
  }

  function renderModesLab(container) {
    const T = AUG.theory;
    const activeMode = T.DIATONIC_MODES.find(m => m.id === state.modeId) || T.DIATONIC_MODES[0];

    const subNav = `
      <div class="gym-tabs" style="margin-bottom:14px;">
        <button class="gym-tab ${state.modeView === 'boxes' ? 'active' : ''}" data-mview="boxes">All 12 Mode Boxes (Ionian–Locrian · pp. 30, 39)</button>
        <button class="gym-tab ${state.modeView === 'compare' ? 'active' : ''}" data-mview="compare">7 Modes, 1 Finger Pattern (Color Shift · p. 38)</button>
        <button class="gym-tab ${state.modeView === 'alignment' ? 'active' : ''}" data-mview="alignment">Interval Cascade &amp; Jam Tracks (pp. 36, 39)</button>
      </div>
    `;

    let body = '';

    if (state.modeView === 'boxes') {
      const modePills = T.DIATONIC_MODES.map(m =>
        `<button class="key-btn ${state.modeId === m.id ? 'active' : ''}" data-pick-mode="${m.id}" title="${m.roman} · ${m.charNote}">
          <span style="opacity:.65;font-size:10.5px;margin-right:3px;">${m.roman}</span>${m.name}
        </button>`
      ).join('');

      const keyOpts = T.CIRCLE_OF_FIFTHS.map(c =>
        `<option value="${c.key}" ${state.key === c.key ? 'selected' : ''}>${c.key}</option>`
      ).join('');

      const charts = Array.from({ length: 12 }, (_, i) => T.buildModeBoxChart(state.modeId, state.key, i + 1, false))
        .filter(c => state.modeFilter === 'all' || String(c.shiftCount) === state.modeFilter);

      const cardsHtml = charts.map(c => {
        const triadIntervals = activeMode.intervals[2] === 3
          ? (activeMode.intervals[4] === 6 ? [0, 3, 6] : [0, 3, 7])
          : [0, 4, 7];
        const rootPc = T.noteToPc(c.modeRootName);
        const triadMidis = triadIntervals.map(iv => 48 + rootPc + iv).join(',');

        return `<div class="mode-box-card">
          <div class="mode-box-head">
            <div>
              <strong>${c.modeRootName} ${c.mode.name} — Box ${c.boxNum}</strong>
              <span class="mode-fret-span">Frets ${c.startFret}–${c.endFret} · Parent: ${c.parentRootName} Maj</span>
            </div>
            <span class="shift-pill shift-${c.shiftCount}">${c.shiftCount === 0 ? '0 Shifts' : (c.shiftCount === 1 ? '1 Shift' : '2 Shifts')}</span>
          </div>
          ${renderModeBoxSvg(c, state.modeLabel, state.modeTriadGlow)}
          <div class="mode-box-actions">
            <button class="btn-secondary btn-sm" data-mbox-scale="${c.allMidis.join(',')}">${AUG.icon('play', 12)} Scale</button>
            <button class="btn-ghost btn-sm" data-mbox-triad="${triadMidis}">Triad</button>
            <button class="btn-ghost btn-sm" data-mbox-neck="${c.startFret - 1}">Neck</button>
          </div>
        </div>`;
      }).join('');

      body = `
        <div class="fretboard-toolbar" style="flex-direction:column;align-items:stretch;gap:10px;">
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <span style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.05em;margin-right:4px;">Mode:</span>
            ${modePills}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
            <label class="ctrl-label"><span>Tonic Key</span><select id="mbKeySel">${keyOpts}</select></label>
            <label class="ctrl-label"><span>Dot Labels</span>
              <select id="mbLabelSel">
                <option value="degrees" ${state.modeLabel === 'degrees' ? 'selected' : ''}>Scale Degrees (1, b3, 5)</option>
                <option value="fingers" ${state.modeLabel === 'fingers' ? 'selected' : ''}>Finger Numbers (1–2–3–4)</option>
                <option value="notes" ${state.modeLabel === 'notes' ? 'selected' : ''}>Note Names</option>
                <option value="color" ${state.modeLabel === 'color' ? 'selected' : ''}>Rainbow Colors Only</option>
              </select>
            </label>
            <label class="ctrl-label"><span>Filter by Shifts</span>
              <select id="mbFilterSel">
                <option value="all" ${state.modeFilter === 'all' ? 'selected' : ''}>All 12 Boxes</option>
                <option value="0" ${state.modeFilter === '0' ? 'selected' : ''}>0 Finger Shifts (Boxes 3 &amp; 10)</option>
                <option value="1" ${state.modeFilter === '1' ? 'selected' : ''}>1 Finger Shift (e.g. Box 5)</option>
                <option value="2" ${state.modeFilter === '2' ? 'selected' : ''}>2 Shifts / Reach</option>
              </select>
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;cursor:pointer;">
              <input type="checkbox" id="mbTriadGlow" ${state.modeTriadGlow ? 'checked' : ''} style="accent-color:var(--accent);" />
              <span>Outline Triad (1-3-5)</span>
            </label>
          </div>
        </div>
        <div class="mode-info-strip">
          <span><strong>${state.key} ${activeMode.name} (${activeMode.roman})</strong> · ${activeMode.chordQual} · <span style="color:var(--accent-bright);">${activeMode.charNote}</span></span>
          <span style="color:var(--text-muted);font-size:12px;">Click any dot to hear pitch · Amber triangle marks Index Shift column</span>
        </div>
        <div class="mode-boxes-grid">${cardsHtml}</div>
      `;
    } else if (state.modeView === 'compare') {
      const boxOpts = Array.from({ length: 12 }, (_, i) => i + 1)
        .map(b => `<option value="${b}" ${state.compareBox === b ? 'selected' : ''}>Box ${b}${(b === 3 || b === 10) ? ' (0 Shifts)' : (b === 5 ? ' (1 Shift)' : '')}</option>`).join('');
      const keyOpts = T.CIRCLE_OF_FIFTHS.map(c =>
        `<option value="${c.key}" ${state.key === c.key ? 'selected' : ''}>${c.key}</option>`
      ).join('');

      const modeCards = T.DIATONIC_MODES.map(m => {
        const c = T.buildModeBoxChart(m.id, state.key, state.compareBox, !state.compareSameTonic);
        return `<div class="mode-box-card">
          <div class="mode-box-head">
            <div>
              <strong>${c.modeRootName} ${m.name} · Box ${state.compareBox}</strong>
              <span class="mode-fret-span">${m.roman} · ${m.charNote} · Frets ${c.startFret}–${c.endFret}</span>
            </div>
          </div>
          ${renderModeBoxSvg(c, state.modeLabel, true)}
          <div class="mode-box-actions">
            <button class="btn-secondary btn-sm" data-mbox-scale="${c.allMidis.join(',')}">${AUG.icon('play', 12)} Scale</button>
          </div>
        </div>`;
      }).join('');

      body = `
        <div class="fretboard-toolbar">
          <label class="ctrl-label"><span>Compare Box #</span><select id="mcBoxSel">${boxOpts}</select></label>
          <label class="ctrl-label"><span>${state.compareSameTonic ? 'Tonic Key' : 'Parent Major Key'}</span><select id="mcKeySel">${keyOpts}</select></label>
          <label class="ctrl-label"><span>Labels</span>
            <select id="mcLabelSel">
              <option value="degrees" ${state.modeLabel === 'degrees' ? 'selected' : ''}>Degrees</option>
              <option value="fingers" ${state.modeLabel === 'fingers' ? 'selected' : ''}>Fingers (1–4)</option>
              <option value="notes" ${state.modeLabel === 'notes' ? 'selected' : ''}>Notes</option>
            </select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;cursor:pointer;">
            <input type="checkbox" id="mcSameTonic" ${state.compareSameTonic ? 'checked' : ''} style="accent-color:var(--accent);" />
            <span>Lock Same Tonic (${state.key} Ionian vs ${state.key} Dorian...)</span>
          </label>
        </div>
        <p style="margin:0 0 12px;font-size:12.5px;color:var(--text-secondary);">
          ${state.compareSameTonic
            ? `Comparing all 7 modes rooted on <strong>${state.key}</strong> in Box ${state.compareBox}. Notice how each mode shifts neck frets slightly as its signature degrees change.`
            : `<strong>Handbook p. 38 Modal Redundancy Proof:</strong> Using Parent Major <strong>${state.key}</strong> in <strong>Box ${state.compareBox}</strong>, notice how EVERY SINGLE DOT stays in the exact same fret—only the Rainbow Root &amp; Degree Colors rotate across all 7 modes!`}
        </p>
        <div class="mode-boxes-grid">${modeCards}</div>
      `;
    } else {
      // Page 36 Stacked W-W-H-W-W-W-H Cascade + Page 39 Jam Track Pairings
      const rootPc = T.noteToPc(state.key);
      const majorPcs = [0, 2, 4, 5, 7, 9, 11];
      const cascadeRows = T.DIATONIC_MODES.map((m, idx) => {
        const offset = majorPcs[idx];
        const mRootPc = (rootPc + offset) % 12;
        const mRoot = T.pcToNote(mRootPc, state.key);
        const cols = Array.from({ length: 14 }, (_, k) => {
          const degIdx = (k - idx + 14) % 7;
          if (k < idx || k >= idx + 8) return `<td style="opacity:0.12;">·</td>`;
          const relDeg = degIdx;
          const degLab = relDeg === 7 ? '1' : m.labels[relDeg];
          const semitone = relDeg === 7 ? 0 : m.intervals[relDeg];
          const meta = T.getDegreeMeta(semitone, degLab);
          const isTriad = [1, 3, 5].includes(meta.deg);
          const noteN = T.pcToNote((rootPc + majorPcs[k % 7]) % 12, state.key);
          return `<td class="slide-note-cell" data-play-midi="${48 + ((rootPc + majorPcs[k % 7] + (k >= 7 ? 12 : 0)))}" title="${noteN}">
            <span class="degree-chip ${meta.cls}" style="${isTriad ? 'box-shadow:0 0 0 2px #fff;' : 'opacity:0.78;'}">${degLab}<small style="font-size:9px;margin-left:2px;">${noteN}</small></span>
          </td>`;
        }).join('');
        return `<tr>
          <td class="row-label"><span class="roman-badge">${m.roman}</span> <strong>${mRoot} ${m.name}</strong></td>
          ${cols}
        </tr>`;
      }).join('');

      const jamCards = [
        { prog: 'prog1', title: 'Progression 1: I -> IV', sub: 'A Ionian <-> D Lydian', desc: 'Use the exact same Box Number for A Ionian and D Lydian (Dots stay identical, Red root jumps to the 4th).' },
        { prog: 'prog2', title: 'Progression 2: I -> V',  sub: 'A Ionian <-> E Mixolydian', desc: 'Switch focus cleanly between A Major and E Dominant 7 by spotlighting the b7 over the V chord.' },
        { prog: 'prog3', title: 'Progression 3: I -> vi', sub: 'A Ionian <-> F# Aeolian', desc: 'Classic Major-to-Relative-Minor shift keeping the same box dots while resting on F#.' },
        { prog: 'prog4', title: 'Progression 4: vi -> ii', sub: 'F# Aeolian <-> B Dorian', desc: 'Minor key groove (think i -> iv in F#m) alternating Aeolian b6 with Dorian natural 6.' }
      ].map(j => `<div class="card card-elevated" style="padding:14px;">
        <strong style="color:var(--accent-bright);font-size:13.5px;">${j.title}</strong>
        <div style="font-size:12px;font-weight:700;margin:2px 0 6px;">${j.sub}</div>
        <p style="font-size:12px;color:var(--text-secondary);margin:0 0 10px;">${j.desc}</p>
        <button class="btn-secondary btn-sm" data-launch-jam="${j.prog}">${AUG.icon('play', 12)} Load Jam in Key of A</button>
      </div>`).join('');

      body = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <p style="margin:0;font-size:12.5px;color:var(--text-secondary);"><strong>Two-Octave W-W-H-W-W-W-H Mode Cascade (pp. 36–37):</strong> White-ringed chips highlight each mode’s embedded <code>1-3-5</code> or <code>1-b3-5</code> chord!</p>
          <label class="ctrl-label"><span>Parent Key</span>
            <select id="maKeySel">${T.CIRCLE_OF_FIFTHS.map(c => `<option value="${c.key}" ${state.key === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}</select>
          </label>
        </div>
        <div class="slide-rule-frame" style="margin-bottom:18px;">
          <table class="slide-table">
            <thead>
              <tr><th class="row-label">Mode / Chord</th>${Array.from({ length: 14 }, (_, k) => `<th>${T.pcToNote((rootPc + majorPcs[k % 7]) % 12, state.key)}</th>`).join('')}</tr>
            </thead>
            <tbody>${cascadeRows}</tbody>
          </table>
        </div>
        <h3 style="margin:0 0 10px;font-size:14px;">Lesson 19 Mode Jam Progressions (p. 39)</h3>
        <div class="grid-2">${jamCards}</div>
      `;
    }

    container.innerHTML = `
      <div class="card">
        <div style="margin-bottom:10px;">
          <h2 style="margin:0 0 4px;">${AUG.icon('grid', 18)} Scotty’s Color-Coded Mode Charts (12 Boxes &times; 7 Modes)</h2>
          <p style="margin:0;font-size:12.5px;color:var(--text-secondary);">Master all 12 movable 5-fret positions for <strong>Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian &amp; Locrian</strong> and see how like box numbers share identical physical dot patterns.</p>
        </div>
        ${subNav}
        ${body}
      </div>
    `;

    // Wire events
    container.querySelectorAll('[data-mview]').forEach(b => b.addEventListener('click', () => { state.modeView = b.dataset.mview; renderModesLab(container); }));
    container.querySelectorAll('[data-pick-mode]').forEach(b => b.addEventListener('click', () => { state.modeId = b.dataset.pickMode; renderModesLab(container); }));

    const bindVal = (sel, prop, castFn) => {
      const el = container.querySelector(sel);
      if (el) el.addEventListener('change', e => { state[prop] = castFn ? castFn(e.target.value) : e.target.value; renderModesLab(container); });
    };
    bindVal('#mbKeySel', 'key');
    bindVal('#mbLabelSel', 'modeLabel');
    bindVal('#mbFilterSel', 'modeFilter');
    bindVal('#mcBoxSel', 'compareBox', Number);
    bindVal('#mcKeySel', 'key');
    bindVal('#mcLabelSel', 'modeLabel');
    bindVal('#maKeySel', 'key');

    const glowCb = container.querySelector('#mbTriadGlow');
    if (glowCb) glowCb.addEventListener('change', e => { state.modeTriadGlow = e.target.checked; renderModesLab(container); });
    const sameCb = container.querySelector('#mcSameTonic');
    if (sameCb) sameCb.addEventListener('change', e => { state.compareSameTonic = e.target.checked; renderModesLab(container); });

    container.querySelectorAll('[data-play-midi]').forEach(el => {
      el.addEventListener('click', () => AUG.audio.playMidi(Number(el.dataset.playMidi)));
    });
    container.querySelectorAll('[data-mbox-scale]').forEach(b => {
      b.addEventListener('click', () => {
        const midis = b.dataset.mboxScale.split(',').map(Number);
        AUG.audio.playScaleMidis(midis, 0.16);
      });
    });
    container.querySelectorAll('[data-mbox-triad]').forEach(b => {
      b.addEventListener('click', () => {
        const midis = b.dataset.mboxTriad.split(',').map(Number);
        AUG.audio.playChordMidis(midis, false);
      });
    });
    container.querySelectorAll('[data-mbox-neck]').forEach(b => {
      b.addEventListener('click', () => {
        state.scaleId = state.modeId;
        state.boxFret = Math.max(0, Math.min(10, Number(b.dataset.mboxNeck)));
        switchToolInCurrentHost('fretboard');
      });
    });
    container.querySelectorAll('[data-launch-jam]').forEach(b => {
      b.addEventListener('click', () => {
        AUG.audio.setJamKey('A');
        AUG.audio.setJamTrack(b.dataset.launchJam);
        const jtSel = document.getElementById('jamTrackSelect');
        const jkSel = document.getElementById('jamKeySelect');
        if (jtSel) jtSel.value = b.dataset.launchJam;
        if (jkSel) jkSel.value = 'A';
        if (!AUG.audio.getState().isPlaying && AUG.app) AUG.app.toggleDrums();
      });
    });
  }

  function switchToolInCurrentHost(toolName) {
    state.activeTool = toolName;
    if (AUG.app) AUG.app.refreshActiveDiagramHosts();
  }

  function renderTool(container, toolName) {
    if (!container) return;
    if (toolName === 'slide-rule') renderSlideRule(container);
    else if (toolName === 'fretboard') renderFretboard(container);
    else if (toolName === 'modes') renderModesLab(container);
    else if (toolName === 'chords') renderChordsLab(container);
    else if (toolName === 'circle') renderCircleLab(container);
    else if (toolName === 'rhythm') renderRhythmLab(container);
  }

  AUG.diagrams = {
    getState: () => state,
    setState,
    renderChordSvg,
    renderModeBoxSvg,
    chordShapeToMidis,
    renderTool
  };
})();
