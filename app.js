// app.js — Application logic for Prompt Builder
'use strict';

// ── 1. UTILITY FUNCTIONS ────────────────────────────────────────────

function $(id) { return document.getElementById(id); }

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.removeAttribute('hidden');
  clearTimeout(toastTimer);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { toast.classList.add('toast--show'); });
  });
  toastTimer = setTimeout(() => {
    toast.classList.remove('toast--show');
    setTimeout(() => toast.setAttribute('hidden', ''), 200);
  }, 2000);
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast('Copied to clipboard'))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    const ok = document.execCommand('copy');
    showToast(ok ? 'Copied to clipboard' : 'Copy failed');
  } catch (e) {
    showToast('Copy failed');
  }
  document.body.removeChild(ta);
}

// ── 2. CONSTANTS & STATE ────────────────────────────────────────────

const CATEGORY_CLASSES = {
  'Core Frameworks':            'badge-core-frameworks',
  'Technical Problem-Solving':  'badge-technical',
  'Business Analysis':          'badge-business',
  'Content Generation':         'badge-content',
  'Content Refinement':         'badge-content',
  'Technical Documentation':    'badge-documentation',
  'Business Reports':           'badge-business',
  'Narrative & Case Studies':   'badge-content',
  'Meta Patterns':              'badge-meta-patterns',
};

const CATEGORY_ORDER = [
  'Core Frameworks',
  'Technical Problem-Solving',
  'Business Analysis',
  'Content Generation',
  'Content Refinement',
  'Technical Documentation',
  'Business Reports',
  'Narrative & Case Studies',
  'Meta Patterns',
];

const state = {
  selected:     null,
  activeTab:    'about',
  generated:    null,
  focusedIndex: -1,
  filtered:     [],
  stepMode:     false,
  currentStep:  0,
  stepValues:   {},
  exampleIndex: 0,
};

function getCurrentTechnique() {
  return state.selected ? TECHNIQUES.find(x => x.id === state.selected) : null;
}

// ── 3. UI CONTROLS ──────────────────────────────────────────────────

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  if (isDark) {
    html.removeAttribute('data-theme');
    $('theme-toggle-btn').querySelector('.material-icons').textContent = 'dark_mode';
    localStorage.setItem('pb-theme', 'light');
  } else {
    html.setAttribute('data-theme', 'dark');
    $('theme-toggle-btn').querySelector('.material-icons').textContent = 'light_mode';
    localStorage.setItem('pb-theme', 'dark');
  }
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
    showToast('Fullscreen on');
  } else {
    document.exitFullscreen();
    showToast('Fullscreen off');
  }
}

function toggleSidebar() {
  $('sidebar').classList.toggle('sidebar--collapsed');
}

// ── 4. SIDEBAR ──────────────────────────────────────────────────────

function renderSidebar(techniques) {
  const nav = $('technique-list');

  // Group by CATEGORY_ORDER
  let html = '';
  let count = 0;
  for (const cat of CATEGORY_ORDER) {
    const items = techniques.filter(t => t.category === cat);
    if (!items.length) continue;
    count += items.length;
    html += `<div class="category-group">`;
    html += `<div class="category-label">${escapeHtml(cat)}</div>`;
    for (const t of items) {
      const isActive = state.selected === t.id;
      const fi = state.focusedIndex;
      const isFocused = fi >= 0 && state.filtered[fi] && state.filtered[fi].id === t.id;
      html += `<button class="technique-item${isActive ? ' technique-item--active' : ''}${isFocused ? ' focused' : ''}" data-id="${escapeAttr(t.id)}" title="${escapeAttr(t.name)}">`;
      html += `<span class="material-icons">${escapeHtml(t.icon)}</span>`;
      html += `<span class="technique-item-name">${escapeHtml(t.name)}</span>`;
      html += `</button>`;
    }
    html += `</div>`;
  }

  if (!html) {
    nav.innerHTML = '<p class="no-results" style="padding:16px;font-size:13px;color:var(--text-muted)">No techniques found</p>';
    $('technique-count').textContent = '0 techniques';
    return;
  }

  nav.innerHTML = html;
  $('technique-count').textContent = `${count} technique${count !== 1 ? 's' : ''}`;

  nav.querySelectorAll('[data-id]').forEach(btn => {
    btn.addEventListener('click', () => selectTechnique(btn.dataset.id));
  });
}

function updateFocusedItem() {
  const nav = $('technique-list');
  nav.querySelectorAll('.technique-item').forEach(btn => btn.classList.remove('focused'));
  if (state.focusedIndex < 0 || state.focusedIndex >= state.filtered.length) return;
  const target = state.filtered[state.focusedIndex];
  if (!target) return;
  const btn = nav.querySelector(`[data-id="${escapeAttr(target.id)}"]`);
  if (btn) {
    btn.classList.add('focused');
    btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

// ── 5. TECHNIQUE SELECTION ──────────────────────────────────────────

function getExamples(t) {
  if (t.examples && t.examples.length) return t.examples;
  if (t.example) return [t.example];
  return [{ inputs: {} }];
}

function selectTechnique(id) {
  const t = TECHNIQUES.find(x => x.id === id);
  if (!t) return;

  state.selected = id;
  state.generated = null;
  state.stepMode = false;
  state.currentStep = 0;
  state.stepValues = {};
  state.exampleIndex = 0;

  history.replaceState(null, '', '#' + id);

  $('empty-state').classList.add('hidden');
  $('detail-view').classList.remove('hidden');

  // Populate header
  $('detail-icon').textContent = t.icon;
  $('detail-title').textContent = t.name;
  $('detail-tagline').textContent = t.tagline;

  const badge = $('detail-badge');
  badge.className = 'badge ' + (CATEGORY_CLASSES[t.category] || '');
  badge.textContent = t.category;

  setTab('about');
  renderAboutTab(t);
  renderBuildTab(t);
  renderExampleTab(t);

  // Update active state in sidebar
  document.querySelectorAll('[data-id]').forEach(btn => {
    btn.classList.toggle('technique-item--active', btn.dataset.id === id);
  });
}

// ── 6. TAB SYSTEM ───────────────────────────────────────────────────

function setTab(name) {
  state.activeTab = name;

  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  const panel = $('panel-' + name);
  if (panel) panel.classList.remove('hidden');

  document.querySelectorAll('.tab').forEach(tab => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle('tab--active', active);
    tab.setAttribute('aria-selected', String(active));
    const kbd = tab.querySelector('.tab-kbd');
    if (kbd) kbd.classList.toggle('tab-kbd--active', active);
  });
}

function clearOutput() {
  state.generated = null;
  $('output-section').classList.add('hidden');
  $('output-text').textContent = '';
}

// ── 7. ABOUT TAB ────────────────────────────────────────────────────

function renderAboutTab(t) {
  const grid = $('about-grid');

  const scenarios = (t.scenarios || []).map(s =>
    `<li>${escapeHtml(s)}</li>`
  ).join('');

  const tips = (t.tips || []).map(tip =>
    `<div class="tip-item"><span class="material-icons tip-icon">lightbulb</span><span>${escapeHtml(tip)}</span></div>`
  ).join('');

  grid.innerHTML = `
    <div class="about-card">
      <div class="about-card-title"><span class="material-icons">description</span>Description</div>
      <p>${escapeHtml(t.description)}</p>
    </div>
    <div class="about-card">
      <div class="about-card-title"><span class="material-icons">help_outline</span>How It Helps</div>
      <p>${escapeHtml(t.howItHelps)}</p>
    </div>
    <div class="about-card about-card--full">
      <div class="about-card-title"><span class="material-icons">check_circle_outline</span>Use Case Scenarios</div>
      <ul class="scenario-list">${scenarios}</ul>
    </div>
    <div class="about-card about-card--full tips-card">
      <div class="about-card-title"><span class="material-icons">tips_and_updates</span>Tips</div>
      <div class="tips-list">${tips}</div>
    </div>`;
}

// ── 8. BUILD TAB ────────────────────────────────────────────────────

function buildFieldHTML(field) {
  const req = field.required
    ? '<span class="field-required">*</span>'
    : '';
  const hint = field.hint
    ? `<span class="field-hint">${escapeHtml(field.hint)}</span>`
    : '';

  let input;
  if (field.type === 'textarea') {
    input = `<textarea class="field-textarea" id="field-${escapeAttr(field.id)}" name="${escapeAttr(field.id)}" rows="4" placeholder="${escapeAttr(field.placeholder || '')}">${escapeHtml(field.default || '')}</textarea>`;
  } else if (field.type === 'select') {
    const opts = (field.options || []).map(o =>
      `<option value="${escapeAttr(o)}"${field.default === o ? ' selected' : ''}>${escapeHtml(o)}</option>`
    ).join('');
    input = `<div class="field-select-wrap"><select class="field-select" id="field-${escapeAttr(field.id)}" name="${escapeAttr(field.id)}">${opts}</select></div>`;
  } else if (field.type === 'number') {
    input = `<input class="field-input field-number" type="number" id="field-${escapeAttr(field.id)}" name="${escapeAttr(field.id)}" min="1" max="20" value="${escapeAttr(field.default || '5')}" placeholder="${escapeAttr(field.placeholder || '')}">`;
  } else {
    // text (default)
    input = `<input class="field-input" type="text" id="field-${escapeAttr(field.id)}" name="${escapeAttr(field.id)}" placeholder="${escapeAttr(field.placeholder || '')}" value="${escapeAttr(field.default || '')}">`;
  }

  return `<div class="form-field">
    <label class="field-label" for="field-${escapeAttr(field.id)}">${escapeHtml(field.label)}${req}</label>
    ${input}
    ${hint}
  </div>`;
}

function renderBuildTab(t) {
  const form = $('prompt-form');

  const fieldsHTML = (t.fields || []).map(buildFieldHTML).join('');

  form.innerHTML = `
    <div class="form-fields">${fieldsHTML}</div>
    <div class="form-actions">
      <button type="submit" class="btn-primary">
        <span class="material-icons">auto_awesome</span>
        Generate <kbd class="btn-kbd">Ctrl+↵</kbd>
      </button>
      <button type="button" class="btn-ghost" id="reset-btn">Reset</button>
    </div>`;

  // Remove output section from previous technique then re-add hidden
  clearOutput();

  form.onsubmit = (e) => {
    e.preventDefault();
    generatePrompt(t);
  };

  const resetBtn = $('reset-btn');
  if (resetBtn) resetBtn.onclick = () => resetForm(t);
}

// ── 9. EXAMPLE TAB ──────────────────────────────────────────────────

function renderExampleTab(t) {
  const container = $('example-content');
  const examples = getExamples(t);
  const ex = examples[state.exampleIndex] || {};

  let html = '';

  // Multi-example navigation
  if (examples.length > 1) {
    const label = ex.label || `Example ${state.exampleIndex + 1}`;
    html += `<div class="example-nav-bar">
      <button class="icon-btn" id="ex-prev-btn" ${state.exampleIndex === 0 ? 'disabled' : ''} title="Previous example">
        <span class="material-icons">chevron_left</span>
      </button>
      <span class="example-nav-label">${escapeHtml(label)} (${state.exampleIndex + 1} / ${examples.length})</span>
      <button class="icon-btn" id="ex-next-btn" ${state.exampleIndex === examples.length - 1 ? 'disabled' : ''} title="Next example">
        <span class="material-icons">chevron_right</span>
      </button>
    </div>`;
  }

  // Input cards
  const inputs = ex.inputs || {};
  const fields = t.fields || [];
  const visibleInputs = fields.filter(f => inputs[f.id] && String(inputs[f.id]).trim());

  if (visibleInputs.length > 0) {
    html += `<div class="example-inputs-grid">`;
    for (const field of visibleInputs) {
      html += `<div class="example-input-card">
        <span class="example-input-label">${escapeHtml(field.label)}</span>
        <div class="example-input-value">${escapeHtml(inputs[field.id])}</div>
      </div>`;
    }
    html += `</div>`;
  }

  // For multi-step techniques, render step blocks
  if (t.steps && t.steps.length) {
    html += `<div class="multi-step-example">`;
    let stepValues = { ...inputs };

    for (let i = 0; i < t.steps.length; i++) {
      const step = t.steps[i];
      let stepPrompt = '';
      try { stepPrompt = step.template(stepValues); } catch (e) { stepPrompt = ''; }

      html += `<div class="multi-step-block">
        <div class="multi-step-block-header">
          <div class="multi-step-block-num">${i + 1}</div>
          <div class="multi-step-block-label">${escapeHtml(step.label)}</div>
        </div>`;

      if (stepPrompt) {
        html += `<div class="output-section" style="margin-top:0">
          <div class="output-header">
            <span class="output-label">Generated Prompt</span>
            <div class="output-actions">
              <button class="icon-btn ex-copy-btn" data-text="${escapeAttr(stepPrompt)}" title="Copy">
                <span class="material-icons">content_copy</span>
              </button>
            </div>
          </div>
          <pre class="output-text">${escapeHtml(stepPrompt)}</pre>
        </div>`;
      }

      // Show AI response block if available
      const stepOutputs = ex.stepOutputs || {};
      if (step.capture && stepOutputs[step.capture.id]) {
        const response = stepOutputs[step.capture.id];
        html += `<div class="example-ai-response-block">
          <div class="example-ai-response-label">AI Response — ${escapeHtml(step.capture.label)}</div>
          <pre class="example-ai-response-pre">${escapeHtml(response)}</pre>
        </div>`;
        stepValues = { ...stepValues, [step.capture.id]: response };
      }

      html += `</div>`;
    }

    html += `</div>`;

  } else {
    // Single-pass technique: show generated output
    let generated = '';
    if (inputs && Object.keys(inputs).length > 0) {
      try { generated = t.template(inputs); } catch (e) { generated = ''; }
    }
    if (generated) {
      html += `<div class="output-section" style="margin-top:0">
        <div class="output-header">
          <span class="output-label">Generated Prompt</span>
          <div class="output-actions">
            <button class="icon-btn ex-copy-btn" data-text="${escapeAttr(generated)}" title="Copy">
              <span class="material-icons">content_copy</span>
            </button>
          </div>
        </div>
        <pre class="output-text">${escapeHtml(generated)}</pre>
      </div>`;
    }
  }

  container.innerHTML = html;

  // Wire example nav buttons
  const prevBtn = $('ex-prev-btn');
  const nextBtn = $('ex-next-btn');
  if (prevBtn) prevBtn.onclick = () => { state.exampleIndex--; renderExampleTab(t); };
  if (nextBtn) nextBtn.onclick = () => { state.exampleIndex++; renderExampleTab(t); };

  // Wire copy buttons in example tab
  container.querySelectorAll('.ex-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => copyToClipboard(btn.dataset.text));
  });
}

// ── 10. GENERATION ──────────────────────────────────────────────────

function generatePrompt(t) {
  const form = $('prompt-form');
  const values = {};

  for (const field of (t.fields || [])) {
    const el = form.elements[field.id] || document.getElementById('field-' + field.id);
    values[field.id] = el ? el.value.trim() : '';
  }

  // Validate required fields
  for (const field of (t.fields || [])) {
    if (field.required && !values[field.id]) {
      showToast(`"${field.label}" is required`);
      const el = document.getElementById('field-' + field.id);
      if (el) el.focus();
      return;
    }
  }

  if (t.steps && t.steps.length) {
    enterStepMode(t, values);
    return;
  }

  try {
    const result = t.template(values);
    state.generated = result;
    $('output-text').textContent = result;
    $('output-section').classList.remove('hidden');
  } catch (e) {
    console.error('Template error:', e);
    showToast('Error generating prompt');
  }
}

function resetForm(t) {
  const form = $('prompt-form');
  for (const field of (t.fields || [])) {
    const el = document.getElementById('field-' + field.id);
    if (!el) continue;
    if (field.type === 'textarea') {
      el.value = field.default || '';
    } else if (field.type === 'number') {
      el.value = field.default || '5';
    } else {
      el.value = field.default || '';
    }
  }
  clearOutput();
  if (state.stepMode) exitStepMode();
}

// ── 11. STEP WIZARD ─────────────────────────────────────────────────

function enterStepMode(t, values) {
  state.stepMode = true;
  state.stepValues = { ...values };
  state.currentStep = 0;

  const form = $('prompt-form');
  form.style.display = 'none';
  renderStepPanel(t);
}

function renderStepPanel(t) {
  // Remove existing step section
  const existing = document.getElementById('step-section');
  if (existing) existing.remove();

  const step = t.steps[state.currentStep];
  const isLast = state.currentStep === t.steps.length - 1;
  const total = t.steps.length;

  // Build step indicator
  let indicatorHTML = '<div class="step-indicator">';
  for (let i = 0; i < total; i++) {
    const s = t.steps[i];
    let dotClass = 'step-dot--pending';
    let dotInner = String(i + 1);
    if (i < state.currentStep) {
      dotClass = 'step-dot--completed';
      dotInner = '<span class="material-icons">check</span>';
    } else if (i === state.currentStep) {
      dotClass = 'step-dot--active';
    }
    indicatorHTML += `<div class="step-dot ${dotClass}">
      <div class="step-dot-inner">${dotInner}</div>
      <div class="step-dot-label">${escapeHtml(s.label)}</div>
    </div>`;
    if (i < total - 1) {
      const connDone = i < state.currentStep ? ' step-connector--completed' : '';
      indicatorHTML += `<div class="step-connector${connDone}"></div>`;
    }
  }
  indicatorHTML += '</div>';

  // Generate current step prompt
  let stepPrompt = '';
  try { stepPrompt = step.template(state.stepValues); } catch (e) { console.error(e); }

  // Capture section (non-final steps)
  const captureHTML = (!isLast && step.capture) ? `
    <div class="step-capture-section">
      <label class="field-label" for="step-capture-textarea">${escapeHtml(step.capture.label)}</label>
      <textarea class="field-textarea" id="step-capture-textarea" rows="6"
        placeholder="${escapeAttr(step.capture.placeholder || '')}">${escapeHtml(state.stepValues[step.capture.id] || '')}</textarea>
    </div>` : '';

  // Nav buttons
  const backBtn = state.currentStep > 0
    ? `<button type="button" class="btn-ghost step-back-btn">← Back</button>`
    : '';
  const nextLabel = isLast ? 'Done' : 'Next →';
  const nextClass = isLast ? 'btn-primary step-done-btn' : 'btn-primary step-next-btn';

  // Copy button for the step output
  const copyBtn = stepPrompt
    ? `<button class="icon-btn step-copy-btn" title="Copy prompt" data-text="${escapeAttr(stepPrompt)}">
        <span class="material-icons">content_copy</span>
       </button>`
    : '';

  const section = document.createElement('div');
  section.className = 'step-section';
  section.id = 'step-section';
  section.innerHTML = `
    ${indicatorHTML}
    <div class="step-header-row">
      <h3 class="step-label">${escapeHtml(step.label)}</h3>
      <button type="button" class="btn-ghost step-start-over-btn">Start Over</button>
    </div>
    ${step.instruction ? `<p class="step-instruction">${escapeHtml(step.instruction)}</p>` : ''}
    <div class="output-section" style="margin-top:0">
      <div class="output-header">
        <span class="output-label">Prompt for This Step</span>
        <div class="output-actions">${copyBtn}</div>
      </div>
      <pre class="output-text">${escapeHtml(stepPrompt)}</pre>
    </div>
    ${captureHTML}
    <div class="step-nav-row">
      ${backBtn}
      <button type="button" class="${nextClass}">${escapeHtml(nextLabel)}</button>
    </div>`;

  const form = $('prompt-form');
  form.parentNode.insertBefore(section, form.nextSibling);

  // Wire buttons
  section.querySelector('.step-start-over-btn').onclick = () => exitStepMode();

  const back = section.querySelector('.step-back-btn');
  if (back) back.onclick = () => goToPrevStep(t);

  const next = section.querySelector('.step-next-btn') || section.querySelector('.step-done-btn');
  if (next) next.onclick = () => goToNextStep(t);

  const copyStepBtn = section.querySelector('.step-copy-btn');
  if (copyStepBtn) copyStepBtn.onclick = () => copyToClipboard(copyStepBtn.dataset.text);
}

function goToNextStep(t) {
  const step = t.steps[state.currentStep];

  if (step.capture) {
    const textarea = document.getElementById('step-capture-textarea');
    const value = textarea ? textarea.value.trim() : '';
    if (!value) {
      showToast('Please paste the AI response before continuing');
      if (textarea) textarea.focus();
      return;
    }
    state.stepValues[step.capture.id] = value;
  }

  state.currentStep++;
  if (state.currentStep >= t.steps.length) {
    finishStepMode(t);
  } else {
    renderStepPanel(t);
  }
}

function goToPrevStep(t) {
  if (state.currentStep === 0) return;
  state.currentStep--;
  renderStepPanel(t);
}

function finishStepMode(t) {
  const lastStep = t.steps[t.steps.length - 1];
  let result = '';
  try {
    result = lastStep.template(state.stepValues);
  } catch (e) {
    console.error('Step template error:', e);
    showToast('Error generating final prompt');
    return;
  }

  state.generated = result;
  state.stepMode = false;

  const section = document.getElementById('step-section');
  if (section) section.remove();

  const form = $('prompt-form');
  form.style.display = '';

  $('output-text').textContent = result;
  $('output-section').classList.remove('hidden');
}

function exitStepMode() {
  const section = document.getElementById('step-section');
  if (section) section.remove();

  const form = $('prompt-form');
  form.style.display = '';

  state.stepMode = false;
  state.currentStep = 0;
  state.stepValues = {};

  clearOutput();
}

// ── 12. EVENT SETUP ──────────────────────────────────────────────────

function setupSearch() {
  const inp = $('search');
  const clearBtn = $('search-clear');

  inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase();
    if (!q) {
      state.filtered = [...TECHNIQUES];
      clearBtn.setAttribute('hidden', '');
    } else {
      state.filtered = TECHNIQUES.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
      );
      clearBtn.removeAttribute('hidden');
    }
    state.focusedIndex = -1;
    renderSidebar(state.filtered);
  });

  clearBtn.addEventListener('click', () => {
    inp.value = '';
    state.filtered = [...TECHNIQUES];
    clearBtn.setAttribute('hidden', '');
    state.focusedIndex = -1;
    renderSidebar(state.filtered);
    inp.focus();
  });
}

function setupTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      if (state.selected) setTab(tab.dataset.tab);
    });
  });
}

function setupModal() {
  const overlay = $('modal-overlay');
  $('shortcuts-btn').addEventListener('click', openModal);
  $('modal-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
}

function openModal() {
  $('modal-overlay').removeAttribute('hidden');
  $('modal-close').focus();
}

function closeModal() {
  $('modal-overlay').setAttribute('hidden', '');
}

function setupKeyboard() {
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    const modalOpen = !$('modal-overlay').hidden;

    // Modifier key shortcuts (always active)
    if (e.ctrlKey && !e.shiftKey && e.key === 'b') {
      e.preventDefault();
      toggleSidebar();
      return;
    }
    if (e.ctrlKey && !e.shiftKey && e.key === 'Enter') {
      e.preventDefault();
      handleCtrlEnter();
      return;
    }
    if (e.ctrlKey && e.shiftKey && e.key === 'C') {
      e.preventDefault();
      handleCopyShortcut();
      return;
    }

    // Escape (always active)
    if (e.key === 'Escape') {
      if (modalOpen) { closeModal(); return; }
      if (state.stepMode) { exitStepMode(); return; }
      if (state.generated) { clearOutput(); return; }
      return;
    }

    // Guard: inInput or modal open → stop
    if (inInput || modalOpen) return;

    switch (e.key) {
      case '?':
        e.preventDefault();
        openModal();
        break;
      case 'f': case 'F':
        toggleFullscreen();
        break;
      case 't': case 'T':
        toggleTheme();
        break;
      case '/':
        e.preventDefault();
        { const inp = $('search'); inp.focus(); inp.select(); }
        break;
      case '1':
        if (state.selected) setTab('about');
        break;
      case '2':
        if (state.selected) setTab('build');
        break;
      case '3':
        if (state.selected) setTab('example');
        break;
      case 'ArrowUp':
        e.preventDefault();
        navigateSidebar(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        navigateSidebar(1);
        break;
      case 'Enter':
        if (state.focusedIndex >= 0 && state.filtered[state.focusedIndex]) {
          selectTechnique(state.filtered[state.focusedIndex].id);
        }
        break;
    }
  });
}

function handleCtrlEnter() {
  if (state.stepMode) {
    const t = getCurrentTechnique();
    if (t) goToNextStep(t);
  } else if (state.activeTab === 'build' && state.selected) {
    const form = $('prompt-form');
    if (form) form.dispatchEvent(new Event('submit', { cancelable: true }));
  }
}

function handleCopyShortcut() {
  if (state.generated) {
    copyToClipboard(state.generated);
  }
}

function navigateSidebar(direction) {
  const len = state.filtered.length;
  if (!len) return;
  if (state.focusedIndex < 0) {
    state.focusedIndex = direction > 0 ? 0 : len - 1;
  } else {
    state.focusedIndex = Math.max(0, Math.min(len - 1, state.focusedIndex + direction));
  }
  updateFocusedItem();
}

// ── 13. INIT ────────────────────────────────────────────────────────

function init() {
  // Restore theme before render to avoid flash
  const savedTheme = localStorage.getItem('pb-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    $('theme-toggle-btn').querySelector('.material-icons').textContent = 'light_mode';
  }

  // Initialise filtered list
  state.filtered = [...TECHNIQUES];

  // Render sidebar
  renderSidebar(TECHNIQUES);

  // Setup all event handlers
  setupSearch();
  setupTabs();
  setupModal();
  setupKeyboard();

  // Wire sidebar toggle
  $('sidebar-toggle-btn').addEventListener('click', toggleSidebar);

  // Wire theme toggle
  $('theme-toggle-btn').addEventListener('click', toggleTheme);

  // Wire copy and clear output buttons
  $('copy-output-btn').addEventListener('click', () => {
    if (state.generated) copyToClipboard(state.generated);
    else showToast('Nothing to copy');
  });
  $('clear-output-btn').addEventListener('click', clearOutput);

  // Read URL hash and select technique
  const hash = window.location.hash.slice(1);
  if (hash) {
    const t = TECHNIQUES.find(x => x.id === hash);
    if (t) selectTechnique(t.id);
  }
}

document.addEventListener('DOMContentLoaded', init);
