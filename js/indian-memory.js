const INDIAN_MEMORY_TASK = {
  culturalColours: [
    { id: 'IC01', name: 'Kumkum red',              L: 45, a: 65,  b: 50,  hex: '#D01F18' },
    { id: 'IC02', name: 'Haldi yellow',             L: 85, a: -15, b: 85,  hex: '#F2C230' },
    { id: 'IC03', name: 'Kesari / saffron',         L: 65, a: 35,  b: 70,  hex: '#FF8C1A' },
    { id: 'IC04', name: 'Marigold orange',          L: 75, a: 40,  b: 65,  hex: '#F59E18' },
    { id: 'IC05', name: 'Mehendi green-brown',      L: 40, a: -25, b: 30,  hex: '#6B7B3A' },
    { id: 'IC06', name: 'Indigo / neel',            L: 25, a: 15,  b: -45, hex: '#263B8C' },
    { id: 'IC07', name: 'Peacock blue-green',       L: 45, a: -20, b: -35, hex: '#008C8C' },
    { id: 'IC08', name: 'Chandan beige',            L: 70, a: 10,  b: 25,  hex: '#D8B782' },
    { id: 'IC09', name: 'Terracotta / mitti brown', L: 50, a: 30,  b: 35,  hex: '#A75C36' },
    { id: 'IC10', name: 'Jasmine white',            L: 95, a: -2,  b: 5,   hex: '#F6F0DD' }
  ],
  categories: [
    'Family/person', 'Friend/community', 'Home', 'Village/town', 'Temple/religious place',
    'Hospital/clinic', 'School/workplace', 'Festival', 'Marriage/family ceremony', 'Religious ritual',
    'Childhood event', 'Clothing/textile', 'Jewellery/decoration', 'Household object', 'Art/media',
    'Food/spice/kitchen', 'Cosmetics/body decoration', 'Medicine/health', 'Flowers/plants', 'Animals/birds',
    'Water/pond/river/sea', 'Sky/night', 'Land/soil', 'Summer', 'Monsoon/rain', 'Winter',
    'Morning/evening/night', 'No memory', 'Not sure', 'Other'
  ],
  index: 0,
  start: null,
  responses: {},

  init() {
    this.index     = 0;
    this.responses = {};
    STATE.logEvent(CONFIG.EVENT_TYPES.RESPONSE, {
      task_name: CONFIG.TASKS.MEMORY,
      event: 'task_initialized'
    });
    this.renderCurrentItem();
  },

  // ── CHANGE 3: Likert familiarity scale 1–5 ──
  likertFamiliarity() {
    const labels = [
      { v: 1, short: 'Not at all',   long: 'Not familiar at all' },
      { v: 2, short: 'Slightly',     long: 'Slightly familiar' },
      { v: 3, short: 'Moderately',   long: 'Moderately familiar' },
      { v: 4, short: 'Very',         long: 'Very familiar' },
      { v: 5, short: 'Extremely',    long: 'Extremely familiar' }
    ];
    const selected = this.responses['familiarity'];
    return `
      <div class="likert-wrap">
        <div class="likert-row">
          ${labels.map(l => `
            <button type="button"
              class="likert-btn ${selected == l.v ? 'likert-selected' : ''}"
              data-group="familiarity" data-value="${l.v}"
              onclick="INDIAN_MEMORY_TASK.selectLikert('familiarity', ${l.v}, this)"
              title="${l.long}">
              <span class="likert-num">${l.v}</span>
              <span class="likert-word">${l.short}</span>
            </button>
          `).join('')}
        </div>
        <div class="likert-axis-labels">
          <span>Not familiar at all</span>
          <span>Extremely familiar</span>
        </div>
      </div>`;
  },

  selectLikert(group, value, button) {
    this.responses[group] = String(value);
    document.querySelectorAll(`.likert-btn[data-group="${group}"]`).forEach(b => b.classList.remove('likert-selected'));
    button.classList.add('likert-selected');
  },

  // ── CHANGE 4: SAM Pleasantness 1–9 for valence ──
  samPleasantness() {
    const selected = this.responses['valence'];
    return `
      <div class="sam-scale-wrap">
        <div class="sam-emoji-row">
          ${renderEmoji('😟', 'sam-emoji sam-emoji-min')}
          <div class="sam-track">
            ${[1,2,3,4,5,6,7,8,9].map(v => `
              <button type="button"
                class="sam-btn ${selected == v ? 'sam-selected' : ''}"
                data-group="valence" data-value="${v}"
                onclick="INDIAN_MEMORY_TASK.selectSAM('valence', ${v}, this)">${v}</button>
            `).join('')}
          </div>
          ${renderEmoji('😊', 'sam-emoji sam-emoji-max')}
        </div>
        <div class="sam-labels-row">
          <span class="sam-label-min">Very Unpleasant</span>
          <span class="sam-label-mid">Neutral</span>
          <span class="sam-label-max">Very Pleasant</span>
        </div>
      </div>`;
  },

  selectSAM(group, value, button) {
    this.responses[group] = String(value);
    document.querySelectorAll(`.sam-btn[data-group="${group}"]`).forEach(b => b.classList.remove('sam-selected'));
    button.classList.add('sam-selected');
  },

  optionButtons(group, options) {
    return `<div class="response-button-grid memory-button-grid ${group === 'memoryCategory' ? 'memory-category-grid-wide' : ''}">
      ${options.map(value => {
        const inner = (group === 'memoryCategory' && CATEGORY_ICONS[value])
          ? `<img src="${CATEGORY_ICONS[value]}" alt="${value}" class="category-icon-img"
               onerror="this.style.display='none';">
             <span class="category-option-label">${value}</span>`
          : value;
        return `
        <button type="button" class="response-option ${group === 'memoryCategory' ? 'category-option' : ''}" data-group="${group}" data-value="${value}"
          onclick="INDIAN_MEMORY_TASK.selectOption('${group}', '${value.replace(/'/g, "\\'")}', this)">${inner}</button>
      `;
      }).join('')}
    </div>`;
  },

  selectOption(group, value, button) {
    this.responses[group] = value;
    document.querySelectorAll(`.response-option[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
    button.classList.add('selected');
    if (group === 'memoryCategory') {
      const wrap = document.getElementById('otherMemoryWrap');
      if (wrap) wrap.style.display = value === 'Other' ? 'block' : 'none';
    }
  },

  renderCurrentItem() {
    if (this.index >= this.culturalColours.length) return this.completeTask();
    this.responses = {};
    const c = this.culturalColours[this.index];
    this.start = new Date().toISOString();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const pct = Math.round(((this.index + 1) / this.culturalColours.length) * 100);

    document.getElementById('mainContent').innerHTML = `
      <section class="memory-task-page">

        <div class="rating-header">
          <div class="rating-header-left">
            <span class="rating-task-badge memory-badge">🪔 Indian Chromatic Memory</span>
          </div>
          <div class="rating-header-right">
            <span class="trial-counter">Colour ${this.index + 1} <span class="trial-total">/ ${this.culturalColours.length}</span></span>
          </div>
        </div>

        <div class="progress-shell">
          <div class="progress-fill progress-fill-memory" style="width:${pct}%"></div>
          <span class="progress-label">${pct}% complete</span>
        </div>

        <div class="colour-swatch-row">
          <div class="large-colour-box cultural-colour-box colour-reveal-animate"
               style="background:${c.hex};" aria-label="${c.name}"></div>
          <div class="stimulus-code-line">
            <strong>${c.id}: ${c.name}</strong><br>
            <span class="stim-meta">Provisional CIELAB: L*=${c.L}, a*=${c.a}, b*=${c.b} &nbsp;|&nbsp; HEX ${c.hex}</span>
          </div>
        </div>

        <p class="rating-instruction">Look at this colour and answer the questions below.</p>

        <!-- Q1: Likert Familiarity 1–5 -->
        <div class="question-card qcard-valence">
          <div class="qcard-num">1</div>
          <div class="qcard-body">
            <h3>Familiarity <span class="qcard-scale-tag">Likert · 1–5</span></h3>
            <p class="qcard-hint">How familiar is this colour to you from your life and culture?</p>
            ${this.likertFamiliarity()}
          </div>
        </div>

        <!-- Q2: Does it remind you of anything? -->
        <div class="question-card qcard-arousal">
          <div class="qcard-num">2</div>
          <div class="qcard-body">
            <h3>Does this colour remind you of anything?</h3>
            <p class="qcard-hint">Think of places, people, events, or objects.</p>
            ${this.optionButtons('reminds', ['Yes', 'No', 'Not sure'])}
          </div>
        </div>

        <!-- Q3: What does it remind you of? -->
        <div class="question-card qcard-emotion">
          <div class="qcard-num">3</div>
          <div class="qcard-body">
            <h3>What does it remind you of?</h3>
            <p class="qcard-hint">Select the closest category.</p>
            ${this.optionButtons('memoryCategory', this.categories)}
            <div id="otherMemoryWrap" class="other-text-wrap" style="display:none;">
              <label for="otherMemory">Please describe the memory or association:</label>
              <input id="otherMemory" type="text" placeholder="Type here">
            </div>
          </div>
        </div>

        <!-- Q4: SAM Pleasantness 1–9 -->
        <div class="question-card qcard-intensity">
          <div class="qcard-num">4</div>
          <div class="qcard-body">
            <h3>Pleasantness <span class="qcard-scale-tag">SAM Valence · 1–9</span></h3>
            <p class="qcard-hint">How pleasant or unpleasant does this colour feel to you?</p>
            ${this.samPleasantness()}
          </div>
        </div>

        <div class="task-controls-bottom">
          <button class="btn-success btn-submit-main" onclick="INDIAN_MEMORY_TASK.submitResponse()">
            ✓ Submit
          </button>
          <button class="btn-warning" onclick="INDIAN_MEMORY_TASK.skipColour()">Skip Colour</button>
          <button class="btn-secondary" onclick="INDIAN_MEMORY_TASK.skipTask()">Skip Task</button>
          <button class="btn-danger" onclick="NAVIGATION.stopTest()">Stop Test</button>
        </div>

      </section>`;
  },

  submitResponse() {
    const required = ['familiarity', 'reminds', 'memoryCategory', 'valence'];
    const missing  = required.filter(key => !this.responses[key]);
    if (missing.length) {
      alert('Please answer all questions or skip this colour.');
      return;
    }
    const c   = this.culturalColours[this.index];
    const now = new Date().toISOString();
    STATE.logEvent(CONFIG.EVENT_TYPES.RESPONSE, {
      task_name:              CONFIG.TASKS.MEMORY,
      colour_number:          this.index + 1,
      stimulus_id:            c.id,
      stimulus_name:          c.name,
      cielab_L:               c.L,
      cielab_a:               c.a,
      cielab_b:               c.b,
      hex_value:              c.hex,
      familiarity_likert_1_5: this.responses.familiarity,
      reminds:                this.responses.reminds,
      memory_category:        this.responses.memoryCategory,
      memory_other_text:      document.getElementById('otherMemory') ? document.getElementById('otherMemory').value : '',
      sam_valence_1_9:        this.responses.valence,
      response_time_ms:       new Date(now) - new Date(this.start),
      trial_status:           'completed'
    });
    this.index += 1;
    this.renderCurrentItem();
  },

  skipColour() {
    const c = this.culturalColours[this.index];
    STATE.logEvent(CONFIG.EVENT_TYPES.SKIP, {
      task_name:    CONFIG.TASKS.MEMORY,
      colour_number: this.index + 1,
      stimulus_id:  c.id,
      stimulus_name: c.name,
      trial_status: 'skipped',
      skip_status:  'skipped',
      skip_reason:  NAVIGATION.askSkipReason()
    });
    STORAGE.autoSave();
    this.index += 1;
    this.renderCurrentItem();
  },

  skipTask() {
    STATE.logSkip(CONFIG.TASKS.MEMORY, NAVIGATION.askSkipReason());
    this.completeTask();
  },

  pause()  { NAVIGATION.pause(); },
  resume() { NAVIGATION.resume(); },

  completeTask() {
    STATE.logEvent(CONFIG.EVENT_TYPES.COMPLETE, { task_name: CONFIG.TASKS.MEMORY });
    STORAGE.autoSave();
    NAVIGATION.nextPage();
  }
};
