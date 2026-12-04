(function () {
  const AUG = (window.AUG = window.AUG || {});

  const STORAGE_KEY = 'aug_studio_progress_v1';
  const appState = {
    activeTab: 'lessons',     // lessons | exercises | diagrams
    currentWeek: 1,
    completedWeeks: [],
    completedTasks: {},       // { "w1_0": true }
    notes: {},                // { 1: "..." }
    leftHanded: false,
    drawerOpen: false,
    practiceSeconds: 0,
    sessionRunning: false,
    sessionSecs: 0,
    sessionInterval: null,
    searchQuery: ''
  };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        Object.assign(appState, {
          currentWeek: parsed.currentWeek || 1,
          completedWeeks: Array.isArray(parsed.completedWeeks) ? parsed.completedWeeks : [],
          completedTasks: parsed.completedTasks || {},
          notes: parsed.notes || {},
          leftHanded: !!parsed.leftHanded,
          practiceSeconds: Number(parsed.practiceSeconds) || 0
        });
      }
    } catch {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentWeek: appState.currentWeek,
        completedWeeks: appState.completedWeeks,
        completedTasks: appState.completedTasks,
        notes: appState.notes,
        leftHanded: appState.leftHanded,
        practiceSeconds: appState.practiceSeconds
      }));
    } catch {}
  }

  // =========================================================
  // RENDER 32-WEEK SYLLABUS SIDEBAR (1 Lesson per Week)
  // =========================================================
  function renderSidebar() {
    const listEl = document.getElementById('syllabusList');
    const q = appState.searchQuery.trim().toLowerCase();
    const lessons = AUG.curriculum.LESSONS.filter(l => {
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.tagline.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q) ||
        ('week ' + l.week).includes(q)
      );
    });

    const grouped = {};
    lessons.forEach(l => {
      if (!grouped[l.module]) grouped[l.module] = [];
      grouped[l.module].push(l);
    });

    listEl.innerHTML = Object.entries(grouped).map(([modName, items]) => `
      <div class="module-group">
        <div class="module-header"><span>${modName}</span><span>${items.length}w</span></div>
        ${items.map(l => {
          const isDone = appState.completedWeeks.includes(l.week);
          const isActive = appState.currentWeek === l.week;
          return `<button class="week-item ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}" data-week-btn="${l.week}">
            <span class="week-num">${isDone ? '✓' : 'W' + l.week}</span>
            <span class="week-info">
              <span class="week-title">${l.title}</span>
              <span class="week-sub">Lesson ${l.week} · ${l.pages}</span>
            </span>
          </button>`;
        }).join('')}
      </div>
    `).join('');

    listEl.querySelectorAll('[data-week-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        goToWeek(Number(btn.dataset.weekBtn));
        document.getElementById('syllabusSidebar').classList.remove('mobile-open');
      });
    });
  }

  // =========================================================
  // RENDER CURRENT WEEKLY LESSON WORKSPACE
  // =========================================================
  function renderLessonView() {
    const container = document.getElementById('lessonViewContainer');
    const lesson = AUG.curriculum.LESSONS.find(l => l.week === appState.currentWeek) || AUG.curriculum.LESSONS[0];
    const isDone = appState.completedWeeks.includes(lesson.week);

    const quickBtns = (lesson.quickTools || []).map((qt, idx) => {
      const icoName = qt.gymTab ? 'target' : (qt.tool === 'modes' ? 'grid' : 'compass');
      return `<button class="btn-secondary btn-sm" data-lesson-qt="${idx}">${AUG.icon(icoName, 13)} ${qt.label}</button>`;
    }).join('');

    const specialExamBtn = lesson.week === 11
      ? `<button class="btn-primary btn-sm" id="openL11ExamBtn">${AUG.icon('grad', 14)} Launch Lesson 11 Part 1 Quiz (29 Qs)</button>`
      : (lesson.week === 32 ? `<button class="btn-primary btn-sm" id="openL32ExamBtn">${AUG.icon('grad', 14)} Launch Lesson 32 Final Exam (${AUG.curriculum.FINAL_EXAM.length} Qs)</button>` : '');

    const tasksHtml = lesson.practice.map((task, idx) => {
      const taskKey = `w${lesson.week}_${idx}`;
      const checked = !!appState.completedTasks[taskKey];
      return `<label class="check-row ${checked ? 'done' : ''}">
        <input type="checkbox" data-task-key="${taskKey}" ${checked ? 'checked' : ''} />
        <span>${task}</span>
      </label>`;
    }).join('');

    container.innerHTML = `
      <div class="lesson-hero">
        <div class="lesson-hero-top">
          <div>
            <div class="lesson-eyebrow">
              <span class="pill">Week ${lesson.week} of 32</span>
              <span class="pill pill-blue">${lesson.module}</span>
              <span class="pill pill-green">Handbook ${lesson.pages}</span>
            </div>
            <h1>Lesson ${lesson.week}: ${lesson.title}</h1>
            <p class="lesson-lead">${lesson.tagline}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button class="btn-ghost btn-sm" id="prevWeekBtn" ${lesson.week === 1 ? 'disabled' : ''}>${AUG.icon('chevLeft', 13)} Prev</button>
            <button class="btn-ghost btn-sm" id="nextWeekBtn" ${lesson.week === 32 ? 'disabled' : ''}>Next ${AUG.icon('chevRight', 13)}</button>
          </div>
        </div>

        <div class="lesson-actions-row">
          <div class="lesson-quick-links">
            ${quickBtns}
            ${specialExamBtn}
          </div>
          <button class="${isDone ? 'btn-secondary' : 'btn-primary'}" id="toggleCompleteBtn">
            ${AUG.icon('check', 14)}
            ${isDone ? 'Completed (Click to Undo)' : 'Mark Week ' + lesson.week + ' Complete'}
          </button>
        </div>
      </div>

      <div class="card teacher-box" style="margin-bottom:18px;">
        <h3>${AUG.icon('grad', 16)} Expert Guitar Teacher’s Focus</h3>
        <p style="margin:0;font-size:13.5px;">${lesson.teacherNote}</p>
      </div>

      <div class="grid-4">
        <div class="four-ways-card"><div class="four-ways-tag">1. THINK</div><strong>Concepts / Theory</strong><p>${lesson.fourWays.think}</p></div>
        <div class="four-ways-card"><div class="four-ways-tag">2. READ</div><strong>Notation / Charts</strong><p>${lesson.fourWays.read}</p></div>
        <div class="four-ways-card"><div class="four-ways-tag">3. HEAR</div><strong>Ear Training</strong><p>${lesson.fourWays.hear}</p></div>
        <div class="four-ways-card"><div class="four-ways-tag">4. SPEAK</div><strong>Fretboard Fingers</strong><p>${lesson.fourWays.speak}</p></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>${AUG.icon('book', 16)} Key Concept Revision</h3>
          <ul class="concept-list">
            ${lesson.concepts.map(c => `<li><strong>${c.term}:</strong> ${c.desc}</li>`).join('')}
          </ul>
        </div>
        <div class="card">
          <h3>${AUG.icon('target', 16)} Weekly Practice Checklist</h3>
          <div class="checklist" style="margin-bottom:14px;">${tasksHtml}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:12.5px;">Personal Practice Notes (Week ${lesson.week})</strong>
            <button class="btn-ghost btn-sm" id="goExercisesFromLesson">${AUG.icon('target', 13)} Practice in Exercises Gym</button>
          </div>
          <textarea class="notes-area" id="lessonNotesInput" placeholder="Write BPM targets, tough chord changes, or epiphanies from Lesson ${lesson.week}...">${appState.notes[lesson.week] || ''}</textarea>
        </div>
      </div>
    `;

    container.querySelector('#prevWeekBtn').addEventListener('click', () => goToWeek(Math.max(1, lesson.week - 1)));
    container.querySelector('#nextWeekBtn').addEventListener('click', () => goToWeek(Math.min(32, lesson.week + 1)));

    container.querySelector('#toggleCompleteBtn').addEventListener('click', () => {
      if (isDone) appState.completedWeeks = appState.completedWeeks.filter(w => w !== lesson.week);
      else appState.completedWeeks.push(lesson.week);
      saveProgress();
      updateHeaderStats();
      renderSidebar();
      renderLessonView();
    });

    container.querySelectorAll('[data-task-key]').forEach(cb => {
      cb.addEventListener('change', () => {
        appState.completedTasks[cb.dataset.taskKey] = cb.checked;
        saveProgress();
        renderLessonView();
      });
    });

    container.querySelector('#lessonNotesInput').addEventListener('input', (e) => {
      appState.notes[lesson.week] = e.target.value;
      saveProgress();
    });

    container.querySelectorAll('[data-lesson-qt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qt = lesson.quickTools[Number(btn.dataset.lessonQt)];
        if (qt.gymTab) {
          AUG.exercises.openTab(qt.gymTab, qt.preset || {});
          switchTab('exercises');
          return;
        }
        if (qt.preset) AUG.diagrams.setState(qt.preset);
        openQuickDrawer(qt.tool);
      });
    });

    container.querySelector('#goExercisesFromLesson').addEventListener('click', () => {
      switchTab('exercises');
    });

    const l11Btn = container.querySelector('#openL11ExamBtn');
    if (l11Btn) l11Btn.addEventListener('click', () => { AUG.exercises.openExam('l11'); switchTab('exercises'); });
    const l32Btn = container.querySelector('#openL32ExamBtn');
    if (l32Btn) l32Btn.addEventListener('click', () => { AUG.exercises.openExam('l32'); switchTab('exercises'); });
  }

  // =========================================================
  // TAB SWITCHING & QUICK-ACCESS DRAWER
  // =========================================================
  function switchTab(tabName) {
    if (tabName !== 'exercises' && AUG.exercises && AUG.exercises.stopAllPacers) {
      AUG.exercises.stopAllPacers();
    }
    appState.activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
    document.getElementById('syllabusSidebar').classList.toggle('hidden-for-tab', tabName !== 'lessons');

    if (tabName === 'lessons') renderLessonView();
    else if (tabName === 'exercises') AUG.exercises.render(document.getElementById('exercisesViewContainer'));
    else if (tabName === 'diagrams') refreshActiveDiagramHosts();
  }

  function goToWeek(weekNum) {
    appState.currentWeek = weekNum;
    saveProgress();
    document.getElementById('navWeekBadge').textContent = 'Wk ' + weekNum;
    renderSidebar();
    switchTab('lessons');
  }

  function openQuickDrawer(toolName) {
    if (toolName) AUG.diagrams.setState({ activeTool: toolName });
    if (appState.activeTab === 'diagrams') {
      refreshActiveDiagramHosts();
      return;
    }
    appState.drawerOpen = true;
    document.getElementById('quickDrawer').classList.add('open');
    document.getElementById('quickDrawerBackdrop').classList.add('open');
    document.getElementById('quickDrawer').setAttribute('aria-hidden', 'false');
    refreshActiveDiagramHosts();
  }

  function closeQuickDrawer() {
    appState.drawerOpen = false;
    document.getElementById('quickDrawer').classList.remove('open');
    document.getElementById('quickDrawerBackdrop').classList.remove('open');
    document.getElementById('quickDrawer').setAttribute('aria-hidden', 'true');
  }

  function refreshActiveDiagramHosts() {
    const tool = AUG.diagrams.getState().activeTool;
    document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === tool));
    document.querySelectorAll('[data-quick-tool]').forEach(b => b.classList.toggle('active', b.dataset.quickTool === tool && (appState.drawerOpen || appState.activeTab === 'diagrams')));

    if (appState.drawerOpen) {
      AUG.diagrams.renderTool(document.getElementById('quickDrawerBody'), tool);
    }
    if (appState.activeTab === 'diagrams') {
      const fullHost = document.getElementById('diagramsFullContainer');
      fullHost.innerHTML = `
        <div class="gym-tabs" id="fullDiagramTabs" style="margin-bottom:16px;">
          <button class="gym-tab ${tool === 'slide-rule' ? 'active' : ''}" data-ftool="slide-rule">${AUG.icon('ruler', 14)} Scotty’s Music Slide Rule</button>
          <button class="gym-tab ${tool === 'modes' ? 'active' : ''}" data-ftool="modes">${AUG.icon('grid', 14)} 12 Mode Box Charts</button>
          <button class="gym-tab ${tool === 'fretboard' ? 'active' : ''}" data-ftool="fretboard">${AUG.icon('neck', 14)} Rainbow Fretboard &amp; Scales</button>
          <button class="gym-tab ${tool === 'chords' ? 'active' : ''}" data-ftool="chords">${AUG.icon('chord', 14)} CAGED, Triads &amp; 38 Chords</button>
          <button class="gym-tab ${tool === 'circle' ? 'active' : ''}" data-ftool="circle">${AUG.icon('circle', 14)} Circle of 4ths/5ths</button>
          <button class="gym-tab ${tool === 'rhythm' ? 'active' : ''}" data-ftool="rhythm">${AUG.icon('waveform', 14)} Rhythm, Notation &amp; Intervals</button>
        </div>
        <div id="fullDiagramBody"></div>
      `;
      fullHost.querySelectorAll('[data-ftool]').forEach(b => {
        b.addEventListener('click', () => {
          AUG.diagrams.setState({ activeTool: b.dataset.ftool });
          refreshActiveDiagramHosts();
        });
      });
      AUG.diagrams.renderTool(fullHost.querySelector('#fullDiagramBody'), tool);
    }
  }

  function updateHeaderStats() {
    const doneCount = appState.completedWeeks.length;
    const pct = Math.round((doneCount / 32) * 100);
    const circ = 97.4;
    document.getElementById('headerProgressCircle').style.strokeDashoffset = String(circ - (circ * pct) / 100);
    document.getElementById('headerProgressPct').textContent = pct + '%';
    document.getElementById('headerProgressCount').textContent = `${doneCount} / 32`;
    document.getElementById('headerPracticeMins').textContent = `${Math.floor(appState.practiceSeconds / 60)}m practiced`;
    document.getElementById('navWeekBadge').textContent = 'Wk ' + appState.currentWeek;

    const handBtn = document.getElementById('handednessToggle');
    handBtn.classList.toggle('left-handed', appState.leftHanded);
    document.getElementById('handednessLabel').textContent = appState.leftHanded ? 'Left-Handed' : 'Right-Handed';
  }

  // =========================================================
  // TRANSPORT BAR (DRUM MACHINE, METRONOME, JAM LOOPER, TIMER)
  // =========================================================
  function initTransportBar() {
    const playBtn = document.getElementById('drumPlayBtn');
    const playIcon = document.getElementById('drumPlayIcon');
    const playText = document.getElementById('drumPlayText');
    const bpmSlider = document.getElementById('bpmSlider');
    const bpmValue = document.getElementById('bpmValue');
    const leds = document.querySelectorAll('#beatLeds .led');
    const jamPill = document.getElementById('liveJamChordPill');
    const jamLabel = document.getElementById('liveJamChordLabel');
    let tapTimes = [];

    function syncPlayBtn(playing) {
      playBtn.classList.toggle('playing', playing);
      playIcon.innerHTML = playing ? AUG.icon('stop', 13) : AUG.icon('play', 13);
      playText.textContent = playing ? 'Stop' : 'Drums';
      if (!playing) {
        leds.forEach(l => l.classList.remove('lit', 'lit-downbeat'));
      }
    }

    function setBpm(v) {
      const clamped = Math.max(40, Math.min(220, Math.round(v)));
      AUG.audio.setBpm(clamped);
      bpmSlider.value = clamped;
      bpmValue.textContent = clamped;
    }

    playBtn.addEventListener('click', () => syncPlayBtn(AUG.audio.toggleTransport()));
    bpmSlider.addEventListener('input', e => setBpm(e.target.value));
    document.getElementById('bpmDownBtn').addEventListener('click', () => setBpm(AUG.audio.getState().bpm - 5));
    document.getElementById('bpmStepDown').addEventListener('click', () => setBpm(AUG.audio.getState().bpm - 1));
    document.getElementById('bpmStepUp').addEventListener('click', () => setBpm(AUG.audio.getState().bpm + 1));
    document.getElementById('bpmUpBtn').addEventListener('click', () => setBpm(AUG.audio.getState().bpm + 5));

    document.getElementById('tapTempoBtn').addEventListener('click', () => {
      const now = performance.now();
      tapTimes = tapTimes.filter(t => now - t < 2200);
      tapTimes.push(now);
      if (tapTimes.length >= 2) {
        const diffs = [];
        for (let i = 1; i < tapTimes.length; i++) diffs.push(tapTimes[i] - tapTimes[i - 1]);
        const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
        setBpm(60000 / avg);
      }
    });

    document.getElementById('grooveSelect').addEventListener('change', e => AUG.audio.setGroove(e.target.value));
    document.getElementById('jamTrackSelect').addEventListener('change', e => AUG.audio.setJamTrack(e.target.value));
    document.getElementById('jamKeySelect').addEventListener('change', e => AUG.audio.setJamKey(e.target.value));
    document.getElementById('masterVolSlider').addEventListener('input', e => AUG.audio.setVolume(Number(e.target.value) / 100));

    AUG.audio.onBeat((beatNum) => {
      leds.forEach((l, idx) => {
        l.classList.remove('lit', 'lit-downbeat');
        if (idx + 1 === beatNum) {
          l.classList.add(beatNum === 1 ? 'lit-downbeat' : 'lit');
        }
      });
    });

    AUG.audio.onJamChord((chordObj) => {
      if (!chordObj) {
        jamPill.classList.remove('active');
        jamLabel.textContent = 'Ready';
      } else {
        jamPill.classList.add('active');
        jamLabel.textContent = `${chordObj.label} · ${chordObj.modeLabel}`;
      }
    });

    // Session practice logger
    const timerBtn = document.getElementById('sessionTimerBtn');
    const timerDisp = document.getElementById('sessionTimerDisplay');
    timerBtn.addEventListener('click', () => {
      if (appState.sessionRunning) {
        clearInterval(appState.sessionInterval);
        appState.sessionRunning = false;
        timerBtn.textContent = 'Start Log';
      } else {
        appState.sessionRunning = true;
        timerBtn.textContent = 'Pause Log';
        appState.sessionInterval = setInterval(() => {
          appState.sessionSecs++;
          appState.practiceSeconds++;
          const m = String(Math.floor(appState.sessionSecs / 60)).padStart(2, '0');
          const s = String(appState.sessionSecs % 60).padStart(2, '0');
          timerDisp.textContent = `${m}:${s}`;
          if (appState.sessionSecs % 10 === 0) {
            saveProgress();
            updateHeaderStats();
          }
        }, 1000);
      }
    });
  }

  // =========================================================
  // BOOTSTRAP
  // =========================================================
  document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    updateHeaderStats();
    renderSidebar();
    renderLessonView();
    initTransportBar();

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('brandHomeBtn').addEventListener('click', () => switchTab('lessons'));
    document.getElementById('sidebarToggleBtn').addEventListener('click', () => {
      document.getElementById('syllabusSidebar').classList.toggle('mobile-open');
    });
    document.getElementById('lessonSearchInput').addEventListener('input', (e) => {
      appState.searchQuery = e.target.value;
      renderSidebar();
    });

    // Quick-Access Dock & Drawer
    document.querySelectorAll('[data-quick-tool]').forEach(btn => {
      btn.addEventListener('click', () => openQuickDrawer(btn.dataset.quickTool));
    });
    document.querySelectorAll('#drawerToolTabs [data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        AUG.diagrams.setState({ activeTool: btn.dataset.tool });
        refreshActiveDiagramHosts();
      });
    });
    document.getElementById('drawerCloseBtn').addEventListener('click', closeQuickDrawer);
    document.getElementById('quickDrawerBackdrop').addEventListener('click', closeQuickDrawer);
    document.getElementById('drawerExpandBtn').addEventListener('click', () => {
      closeQuickDrawer();
      switchTab('diagrams');
    });

    // Right / Left-Handed Toggle
    document.getElementById('handednessToggle').addEventListener('click', () => {
      appState.leftHanded = !appState.leftHanded;
      saveProgress();
      updateHeaderStats();
      refreshActiveDiagramHosts();
      if (appState.activeTab === 'exercises') {
        AUG.exercises.render(document.getElementById('exercisesViewContainer'));
      }
    });
  });

  AUG.app = {
    getState: () => appState,
    goToWeek,
    switchTab,
    openQuickDrawer,
    refreshActiveDiagramHosts,
    toggleDrums: () => {
      const playing = AUG.audio.toggleTransport();
      const btn = document.getElementById('drumPlayBtn');
      btn.classList.toggle('playing', playing);
      document.getElementById('drumPlayIcon').innerHTML = playing ? AUG.icon('stop', 13) : AUG.icon('play', 13);
      document.getElementById('drumPlayText').textContent = playing ? 'Stop' : 'Drums';
    }
  };
})();
