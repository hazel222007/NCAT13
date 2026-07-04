const SCIENTIFIC_TASK = {
  trials: [],
  index: 0,
  current: null,
  currentTimes: {},
  ratingOnset: null,
  paused: false,
  responses: {},

  timings() {
    return STATE.version === 'demo' ? CONFIG.DEMO_TIMINGS : CONFIG.RESEARCH_TIMINGS;
  },

  init(version) {
    STATE.version = ['full', 'short', 'demo'].includes(version) ? version : 'demo';
    const ids = STATE.version === 'full'
      ? TRIAL_SEQUENCES.generateFullVersion()
      : TRIAL_SEQUENCES.SHORT_VERSION;

    this.trials = TRIAL_SEQUENCES.randomizeTrials(ids).map((id, i) => ({
      ...SCIENTIFIC_STIMULI.enrichStimulus(SCIENTIFIC_STIMULI.getStimulusById(id)),
      trialNumber: i + 1
    }));

    this.index   = 0;
    this.paused  = false;
    this.responses = {};
    STATE.pageState.scientificBreakDone = false;

    STATE.logEvent(CONFIG.EVENT_TYPES.RESPONSE, {
      task_name: CONFIG.TASKS.SCIENTIFIC,
      event: 'task_initialized',
      test_version: STATE.version,
      total_trials: this.trials.length
    });
  },

  async startFullscreen() {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) await el.requestFullscreen();
    } catch (error) {
      console.warn('Fullscreen unavailable:', error);
      STATE.logEvent(CONFIG.EVENT_TYPES.RESPONSE, {
        task_name: CONFIG.TASKS.SCIENTIFIC, event: 'fullscreen_unavailable', error: String(error)
      });
    }
  },

  async exitFullscreenSafe() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
    } catch (error) { console.warn('Could not exit fullscreen:', error); }
  },

  delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); },

  // ── CHANGE 1: No text/timer/label shown during any colour-exposure screen ──
  // Only a fixation cross or small dot is shown; nothing readable.
  renderTimedScreen({ color, ms, fixation = false, dot = false }) {
    const marker = fixation
      ? '<div class="fixation-cross">+</div>'
      : (dot ? '<div class="fixation-dot" aria-hidden="true"></div>' : '');
    document.getElementById('mainContent').innerHTML = `
      <div class="fullscreen-passive" style="background:${color};">${marker}</div>`;
  },

  // Colour exposure: the AFT module already handles full-screen, pupil-
  // calibrated colour exposure separately, so this task only needs a
  // brief, clearly visible colour swatch — shown centred in a wide box
  // on a neutral background, not as a full-screen flood.
  renderColourBox(color) {
    document.getElementById('mainContent').innerHTML = `
      <div class="colour-box-screen">
        <div class="colour-box-wide" style="background:${color};" aria-hidden="true"></div>
      </div>`;
  },

  async runTrial() {
    if (this.index >= this.trials.length) return this.completeTask();

    if (STATE.version === 'full' && this.index === 8 && !STATE.pageState.scientificBreakDone) {
      return this.showBreak();
    }

    this.current   = this.trials[this.index];
    this.responses = {};
    const t = this.timings();

    // Grey baseline — clean, no text
    const baselineOn = new Date().toISOString();
    this.renderTimedScreen({ color: '#ABABAB', ms: t.baseline });
    await this.delay(t.baseline);
    if (this.paused) return;

    // Fixation cross — cross only, no labels
    const fixationOn = new Date().toISOString();
    this.renderTimedScreen({ color: '#ABABAB', ms: t.fixation, fixation: true });
    await this.delay(t.fixation);
    if (this.paused) return;

    // Colour exposure — shown as a centred, wide colour box (not full-screen
    // flood), since AFT handles longer full-exposure separately.
    const stimOn = new Date().toISOString();
    this.renderColourBox(this.current.hex);
    await this.delay(t.exposure);
    if (this.paused) return;

    const stimOff = new Date().toISOString();
    this.currentTimes = {
      baseline_onset_time: baselineOn,
      fixation_onset_time: fixationOn,
      stimulus_onset_time: stimOn,
      stimulus_offset_time: stimOff
    };
    this.showRating();
  },

  showBreak() {
    STATE.pageState.scientificBreakDone = true;
    const t = this.timings();
    document.getElementById('mainContent').innerHTML = `
      <section class="break-screen">
        <div class="break-icon">☕</div>
        <h2>Mandatory Break</h2>
        <p>Please rest your eyes before continuing.</p>
        <div class="break-timer" id="breakTimer">${Math.ceil(t.break / 1000)}</div>
        <p class="break-sub">The task will resume automatically.</p>
        <button class="btn-success" onclick="SCIENTIFIC_TASK.runTrial()">Continue Now</button>
        <button class="btn-danger" onclick="NAVIGATION.stopTest()">Stop Test</button>
      </section>`;
    let rem = Math.ceil(t.break / 1000);
    const int = setInterval(() => {
      rem -= 1;
      const el = document.getElementById('breakTimer');
      if (el) el.textContent = rem;
      if (rem <= 0) { clearInterval(int); this.runTrial(); }
    }, 1000);
  },

  // ── CHANGE 2: SAM Valence 1–9 and SAM Arousal 1–9 (Russell's circumplex) ──
  samScale(group, minLabel, maxLabel, minEmoji, maxEmoji) {
    const selected = this.responses[group];
    return `
      <div class="sam-scale-wrap">
        <div class="sam-emoji-row">
          ${renderEmoji(minEmoji, 'sam-emoji sam-emoji-min')}
          <div class="sam-track">
            ${[1,2,3,4,5,6,7,8,9].map(v => `
              <button type="button"
                class="sam-btn ${selected == v ? 'sam-selected' : ''}"
                data-group="${group}" data-value="${v}"
                onclick="SCIENTIFIC_TASK.selectSAM('${group}', ${v}, this)">${v}</button>
            `).join('')}
          </div>
          ${renderEmoji(maxEmoji, 'sam-emoji sam-emoji-max')}
        </div>
        <div class="sam-labels-row">
          <span class="sam-label-min">${minLabel}</span>
          <span class="sam-label-mid">Neutral</span>
          <span class="sam-label-max">${maxLabel}</span>
        </div>
      </div>`;
  },

  selectSAM(group, value, button) {
    this.responses[group] = String(value);
    document.querySelectorAll(`.sam-btn[data-group="${group}"]`).forEach(b => b.classList.remove('sam-selected'));
    button.classList.add('sam-selected');
  },

  optionButtons(group, options) {
    const extraClass = group === 'emotion'   ? 'emotion-grid'
                     : group === 'intensity' ? 'intensity-scale-row'
                     : '';
    return `<div class="response-button-grid ${extraClass}">${options.map(opt => {
      const val   = opt.value || opt;
      const label = opt.label || opt;
      let inner;
      if (group === 'intensity') {
        inner = `<span class="intensity-num">${val}</span>${label.replace(/^\d+ ?— ?/, '')}`;
      } else if (group === 'emotion' && EMOTION_ICONS[label]) {
        inner = `<img src="${EMOTION_ICONS[label]}" alt="${label}" class="emotion-icon-img"
                   onerror="this.style.display='none';">
                 <span class="emotion-option-label">${label}</span>`;
      } else {
        inner = label;
      }
      return `<button type="button" class="response-option" data-group="${group}" data-value="${val}"
        onclick="SCIENTIFIC_TASK.selectOption('${group}', '${val.replace(/'/g, "\\'")}', this)">${inner}</button>`;
    }).join('')}</div>`;
  },

  selectOption(group, value, button) {
    this.responses[group] = value;
    document.querySelectorAll(`.response-option[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
    button.classList.add('selected');
    if (group === 'emotion') {
      const wrap = document.getElementById('emotionOtherWrap');
      if (wrap) wrap.style.display = value === 'Other' ? 'block' : 'none';
    }
  },

  showRating() {
    this.ratingOnset = new Date().toISOString();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const s    = this.current;
    const pct  = Math.round(((this.index + 1) / this.trials.length) * 100);

    document.getElementById('mainContent').innerHTML = `
      <section class="scientific-response-page">

        <div class="rating-header">
          <div class="rating-header-left">
            <span class="rating-task-badge">🎨 Scientific Colour Task</span>
          </div>
          <div class="rating-header-right">
            <span class="trial-counter">Trial ${this.index + 1} <span class="trial-total">/ ${this.trials.length}</span></span>
          </div>
        </div>

        <div class="progress-shell">
          <div class="progress-fill" style="width:${pct}%"></div>
          <span class="progress-label">${pct}% complete</span>
        </div>

        <div class="colour-swatch-row">
          <div class="large-colour-box rating-swatch colour-reveal-animate"
               style="background:${s.hex};" aria-label="Colour stimulus: ${s.name}"></div>
          <div class="stimulus-code-line">
            <strong>${s.id}</strong> · ${s.name}<br>
            <span class="stim-meta">CIELCh L*=${s.L} C*=${s.C} h=${s.h}° &nbsp;|&nbsp; CIELAB L*=${s.cielab.L.toFixed(1)} a*=${s.cielab.a.toFixed(1)} b*=${s.cielab.b.toFixed(1)} &nbsp;|&nbsp; HEX ${s.hex}</span>
            <span class="provisional-notice-inline">Provisional until monitor calibration.</span>
          </div>
        </div>

        <p class="rating-instruction">Please rate how this colour makes you feel right now.</p>

        <!-- Q1: SAM Valence 1–9 -->
        <div class="question-card qcard-valence">
          <div class="qcard-num">1</div>
          <div class="qcard-body">
            <h3>Pleasantness <span class="qcard-scale-tag">SAM Valence · 1–9</span></h3>
            <p class="qcard-hint">How pleasant or unpleasant does this colour feel?</p>
            ${this.samScale('valence', 'Very Unpleasant', 'Very Pleasant', '😟', '😊')}
          </div>
        </div>

        <!-- Q2: SAM Arousal 1–9 -->
        <div class="question-card qcard-arousal">
          <div class="qcard-num">2</div>
          <div class="qcard-body">
            <h3>Activation <span class="qcard-scale-tag">SAM Arousal · 1–9</span></h3>
            <p class="qcard-hint">How calm or excited does this colour make you feel?</p>
            ${this.samScale('arousal', 'Very Calm', 'Very Excited', '😴', '⚡')}
          </div>
        </div>

        <!-- Q3: Closest emotional response -->
        <div class="question-card qcard-emotion">
          <div class="qcard-num">3</div>
          <div class="qcard-body">
            <h3>Closest emotional response</h3>
            <p class="qcard-hint">Select the emotion that best describes your reaction.</p>
            ${this.optionButtons('emotion', [
              'Joy / Happy', 'Calm / Content', 'Excited / Interested', 'Love / Warmth',
              'Sad', 'Angry', 'Fearful / Anxious', 'Disgusted', 'Surprised',
              'Bored / Tired', 'No emotion', 'Other'
            ])}
            <div id="emotionOtherWrap" class="other-text-wrap" style="display:none;">
              <label for="emotionOther">Please type the other feeling:</label>
              <input id="emotionOther" type="text" placeholder="Type here">
            </div>
          </div>
        </div>

        <!-- Q4: Intensity 0–4 -->
        <div class="question-card qcard-intensity">
          <div class="qcard-num">4</div>
          <div class="qcard-body">
            <h3>Intensity of feeling</h3>
            <p class="qcard-hint">How strong is the feeling this colour evokes?</p>
            ${this.optionButtons('intensity', [
              { value: '0', label: '0 — None' },
              { value: '1', label: '1 — Mild' },
              { value: '2', label: '2 — Moderate' },
              { value: '3', label: '3 — High' },
              { value: '4', label: '4 — Severe' }
            ])}
          </div>
        </div>

        <div class="task-controls-bottom">
          <button class="btn-success btn-submit-main" onclick="SCIENTIFIC_TASK.submitRating()">
            ✓ Submit Response
          </button>
          <button class="btn-warning" onclick="SCIENTIFIC_TASK.skipTrial()">Skip Trial</button>
          <button class="btn-secondary" onclick="SCIENTIFIC_TASK.skipTask()">Skip Task</button>
          <button class="btn-secondary" onclick="SCIENTIFIC_TASK.pause()">Pause</button>
          <button class="btn-danger" onclick="NAVIGATION.stopTest()">Stop Test</button>
        </div>

      </section>`;
  },

  submitRating() {
    const required = ['valence', 'arousal', 'emotion', 'intensity'];
    const missing  = required.filter(key => !this.responses[key]);
    if (missing.length) {
      alert('Please answer all questions, or use Skip Trial.');
      return;
    }
    this.logTrial('completed', {
      sam_valence_1_9:     this.responses.valence,
      sam_arousal_1_9:     this.responses.arousal,
      emotion_response:    this.responses.emotion,
      emotion_other_text:  document.getElementById('emotionOther') ? document.getElementById('emotionOther').value : '',
      intensity_score:     this.responses.intensity
    });
    this.nextAfterWashout();
  },

  skipTrial() {
    this.logTrial('skipped', { skip_status: 'skipped', skip_reason: NAVIGATION.askSkipReason() });
    this.nextAfterWashout();
  },

  async skipTask() {
    STATE.logSkip(CONFIG.TASKS.SCIENTIFIC, NAVIGATION.askSkipReason());
    await this.completeTask();
  },

  logTrial(status, extra = {}) {
    const s   = this.current;
    const now = new Date().toISOString();
    STATE.logEvent(status === 'skipped' ? CONFIG.EVENT_TYPES.SKIP : CONFIG.EVENT_TYPES.RESPONSE, {
      task_name:          CONFIG.TASKS.SCIENTIFIC,
      trial_number:       this.index + 1,
      stimulus_id:        s.id,
      stimulus_name:      s.name,
      cielab_L:           s.cielab.L,
      cielab_a:           s.cielab.a,
      cielab_b:           s.cielab.b,
      cielch_L:           s.L,
      cielch_C:           s.C,
      cielch_h:           s.h,
      rgb_r:              s.rgb.r,
      rgb_g:              s.rgb.g,
      rgb_b:              s.rgb.b,
      hex_value:          s.hex,
      gamut_status:       s.gamutStatus,
      ...this.currentTimes,
      rating_onset_time:  this.ratingOnset,
      response_time_ms:   new Date(now) - new Date(this.ratingOnset),
      trial_status:       status,
      skip_status:        status === 'skipped' ? 'skipped' : 'not_skipped',
      skip_reason:        '',
      ...extra
    });
  },

  async nextAfterWashout() {
    this.index += 1;
    // Grey washout — no text at all
    this.renderTimedScreen({ color: '#ABABAB', ms: this.timings().washout });
    await this.delay(this.timings().washout);
    this.runTrial();
  },

  pause()  { this.paused = true; NAVIGATION.pause(); this.paused = false; this.showRating(); },
  resume() { this.paused = false; this.runTrial(); },

  async completeTask() {
    await this.exitFullscreenSafe();
    STATE.logEvent(CONFIG.EVENT_TYPES.COMPLETE, {
      task_name: CONFIG.TASKS.SCIENTIFIC, total_trials: this.trials.length
    });
    STORAGE.autoSave();
    NAVIGATION.nextPage();
  }
};
