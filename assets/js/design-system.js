// Design system entry: renders every token straight from tokens/tokens.json and draws each component
// with the prototype's own helpers and classes, so the page can't drift from the app.
import { h, icon, btn, chip, batteryChip, signalChip, statusChip, field, ICON_NAMES } from './ui.js';

const $ = (sel) => document.querySelector(sel);
const REF = /\{([a-z0-9-]+)\}/g;
const resolved = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

// ---------------------------------------------------------------- token previews
function preview(name, t, groupId) {
  const v = `var(--${name})`;
  if (t.type === 'color') return h('i', { class: 'ds-swatch', style: { background: v } });
  if (t.type === 'color-channels') return h('i', { class: 'ds-swatch', style: { background: `rgb(${v})` } });
  if (t.type === 'font-family') return h('span', { class: 'ds-type', style: { fontFamily: v, fontSize: 'var(--fs-22)' } }, 'Aa 123');
  if (t.type === 'font-size') return h('span', { class: 'ds-type', style: { fontSize: v } }, 'Aa');
  if (t.type === 'shadow') return h('i', { class: 'ds-shadow', style: name === 'shadow-marker' ? { filter: `drop-shadow(${v})` } : { boxShadow: v } });
  if (groupId === 'radius') return h('i', { class: 'ds-box', style: { borderRadius: v } });
  if (groupId === 'spacing' || (t.type === 'dimension' && /^size-/.test(name))) return h('i', { class: 'ds-bar', style: { width: v } });
  return h('span', { class: 'ds-tag' }, t.type);
}

function valueCell(t, name) {
  const raw = h('code', {}, t.value);
  if (!REF.test(t.value)) return h('td', {}, raw);
  REF.lastIndex = 0;
  return h('td', {}, raw, h('br'), h('span', { class: 'ds-desc' }, `= ${resolved(name)}`));
}

function groupTable(g) {
  const rows = Object.entries(g.tokens).map(([name, t]) => h('tr', {},
    h('td', {}, preview(name, t, g.id)),
    h('td', {}, h('code', {}, `--${name}`)),
    valueCell(t, name),
    h('td', { class: 'ds-desc' }, t.description || '')));
  return h('div', {},
    h('h3', { id: `g-${g.id}` }, g.title),
    h('p', { class: 'ds-group-meta' }, `${rows.length} tokens · group "${g.id}"`),
    h('div', { class: 'ds-table-wrap' }, h('table', { class: 'ds-table' },
      h('thead', {}, h('tr', {}, ['Preview', 'Token', 'Value', 'Use'].map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, rows))));
}

function mediaTable(media) {
  const rows = media.flatMap((m) => Object.entries(m.tokens).map(([name, t]) => h('tr', {},
    h('td', {}, h('code', {}, m.id)), h('td', {}, h('code', {}, m.query)), h('td', {}, h('code', {}, `--${name}`)), h('td', {}, h('code', {}, t.value)))));
  return h('div', { class: 'ds-table-wrap' }, h('table', { class: 'ds-table' },
    h('thead', {}, h('tr', {}, ['Block', 'Query', 'Token', 'Value'].map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, rows)));
}

// ---------------------------------------------------------------- components
const cap = (label, ...els) => h('div', { class: 'ds-cap' }, ...els, h('small', {}, label));
const checkRow = (label, sub, on) => h('label', { class: `check ${on ? 'on' : ''}` },
  h('input', { type: 'checkbox', checked: on, onchange: (e) => e.target.closest('.check').classList.toggle('on', e.target.checked) }),
  h('span', { class: 'box' }, icon('check')),
  h('span', { class: 'check-text' }, h('span', { class: 'check-label' }, label), sub ? h('small', {}, sub) : null));

function tabs() {
  const el = h('div', { class: 'tabs', role: 'tablist' });
  const names = ['Structures (159)', 'Annotations (2)'];
  names.forEach((n, i) => el.append(h('button', { type: 'button', role: 'tab', 'aria-selected': String(i === 0), class: i === 0 ? 'on' : '',
    onclick: (e) => el.querySelectorAll('[role=tab]').forEach((b) => { const on = b === e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }) }, n)));
  el.append(btn('Accept AI ≥ 90%', { variant: 'text', small: true }));
  return el;
}
function statusSeg() {
  const el = h('div', { class: 'status-seg', role: 'group', 'aria-label': 'Verification status' });
  ['All (159)', 'Unverified (159)', 'Verified (0)'].forEach((n, i) => el.append(h('button', { type: 'button', class: i === 0 ? 'on' : '', 'aria-pressed': String(i === 0),
    onclick: (e) => el.querySelectorAll('button').forEach((b) => { const on = b === e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }) }, n)));
  return el;
}

const COMPONENTS = [
  ['Buttons', 'Uppercase labels, 36px tall (32px small). Primary is the one main action in a footer; dark is secondary; text buttons sit in tabs and notes.', '.btn .btn-primary .btn-dark .btn-danger .btn-text .btn-sm', () => [
    btn('Next: generate report', { icon: 'arrow' }), btn('Scan', { variant: 'dark', icon: 'refresh' }), btn('Delete flight', { variant: 'danger', icon: 'delete' }),
    btn('Verify now', { variant: 'text' }), btn('Load sample', { variant: 'dark', small: true }), btn('Start flight', { icon: 'takeoff', disabled: true })]],
  ['Icon buttons', 'Round 40px hit area for header actions.', '.icon-btn', () => [
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Collapse panel' }, icon('collapse')),
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close' }, icon('close')),
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Edit' }, icon('edit'))]],
  ['Fields', 'Label above, hint below. Inputs are 40px tall on the dark background, with a primary border on focus.', '.field .field-label .input .field-hint', () => [
    h('div', { class: 'ds-w' }, field('Incident', h('input', { class: 'input', value: 'Hurricane Delta' }), 'Shown on the report cover')),
    h('div', { class: 'ds-w' }, field('Report type', h('select', { class: 'input', 'aria-label': 'Report type' }, h('option', {}, 'FEMA PDA summary'), h('option', {}, 'State EOC sitrep')))),
    h('div', { class: 'ds-w' }, field('Notes for reviewer', h('textarea', { class: 'input', rows: 3 })))]],
  ['Filled field', 'The annotation popover field, from the Figma annotation component.', '.filled .filled-label', () => [
    h('label', { class: 'filled ds-w' }, h('span', { class: 'filled-label' }, 'Annotate'), h('textarea', { class: 'input', rows: 2 }, 'Roof partially collapsed, debris on driveway.'))]],
  ['Search', 'Bare input on an underline, used above long lists.', '.search .input.bare', () => [
    h('div', { class: 'search ds-w' }, icon('search'), h('input', { class: 'input bare', placeholder: 'Search address, ID or tags', 'aria-label': 'Search' }))]],
  ['Chips', 'Tags, a coloured dot for categories, and the primary chip for removable selections.', '.chip .chip-primary .chip .dot .chip-x', () => [
    chip('Hurricane Delta 2026'), chip('Destroyed', { color: 'var(--color-severity-destroyed)' }), chip('Major', { color: 'var(--color-severity-major)' }),
    chip('Sector 4', { variant: 'primary', onDelete: () => {} })]],
  ['Status chips', 'Battery, signal and video link status for an aircraft. Green is good, orange needs attention, grey is off.', '.chip-status .s-ok .s-warn .s-off .s-info .batt .bars', () => [
    batteryChip(98), batteryChip(20), batteryChip(0, false), signalChip('strong'), signalChip('weak'), statusChip('live'), statusChip('playback'), statusChip('off')]],
  ['Checklist', 'Pre-flight checks. The whole row is the hit area; the native checkbox stays in the DOM for keyboards and screen readers.', '.check .box .check-text .check-inline', () => [
    h('div', { class: 'checks ds-w' }, checkRow('Airspace & TFRs checked', 'Confirm via the EOC when LAANC is unavailable offline.', true), checkRow('Visual observer briefed', null, false)),
    h('label', { class: 'check-inline' }, h('input', { type: 'checkbox', checked: true }), 'Overtown Block Survey · F000001')]],
  ['Switch', 'Map layer toggles in the layers dialog.', '.switch-row .switch', () => [
    h('div', { class: 'ds-w' },
      h('label', { class: 'switch-row' }, h('span', {}, 'Damage overlay'), h('input', { type: 'checkbox', class: 'switch', checked: true })),
      h('label', { class: 'switch-row' }, h('span', {}, 'Street labels'), h('input', { type: 'checkbox', class: 'switch' })))]],
  ['Tabs and segments', 'Tabs switch lists in Damage Review; the segmented control filters by verification status.', '.tabs .status-seg', () => [
    h('div', { class: 'ds-w' }, tabs()), h('div', { class: 'ds-w' }, statusSeg())], true],
  ['Notes and banners', 'Warnings stay inline with the work. Banners span the drawer; notes sit inside a form.', '.banner.warn .note.warn .note-action', () => [
    h('div', { class: 'banner warn ds-w' }, icon('cloudOff'), h('span', {}, 'You’re offline. Reports are saved on this device and sent when a connection returns.')),
    h('p', { class: 'note warn ds-w' }, icon('warning'), 'This aircraft is not linked. You can save the plan now and connect before takeoff.')], true],
  ['Key values and progress', 'Telemetry and report facts as label over value; the progress bar shows verified structures.', '.kv-grid .kv .k .bar', () => [
    h('div', { class: 'kv-grid ds-w' }, [['Battery', '98%'], ['Signal', 'Strong'], ['GPS', '18 satellites'], ['Storage', '41.2 GB free']].map(([k, v]) => h('div', { class: 'kv' }, h('span', { class: 'k' }, k), h('span', {}, v)))),
    h('div', { class: 'ds-w' }, h('div', { class: 'bar' }, h('i', { style: { width: '62%' } })))], true],
  ['List head and empty state', 'Section labels inside the drawer, and what a list says before it has data.', '.list-head .empty', () => [
    h('div', { class: 'ds-w' }, h('div', { class: 'list-head' }, h('span', {}, '2 aircraft found'))),
    h('div', { class: 'empty ds-w' }, h('p', {}, 'No flights yet. Plan a survey, or load a sample completed survey.'), btn('New flight', { icon: 'add' }))], true],
  ['Toast', 'Short confirmations at the top of the screen. The left edge carries the status colour.', '.toast .toast.ok .toast.warn .toast.err', () => [
    h('div', { class: 'toast show ok' }, 'Report queued. It will send when you’re back online.'),
    h('div', { class: 'toast show warn' }, 'Battery at 20%. Return home soon.'),
    h('div', { class: 'toast show err' }, 'Couldn’t reach the aircraft.')]],
  ['Dialog', 'Modal wizard and preview dialogs: header, scrolling body and a footer for actions.', '.dialog .dialog-head .dialog-body .dialog-foot .dots', () => [
    h('div', { class: 'dialog', role: 'group', 'aria-label': 'Example dialog' },
      h('div', { class: 'dialog-head' }, h('h2', {}, 'New flight'), h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close' }, icon('close'))),
      h('div', { class: 'dialog-body' }, h('p', { class: 'muted' }, 'Draw the survey area on the map, then set altitude, speed and overlap.')),
      h('div', { class: 'dialog-foot' }, h('div', { class: 'dots' }, h('i', { class: 'on' }), h('i'), h('i')), h('div', { class: 'grow' }), btn('Back', { variant: 'dark' }), btn('Next')))]],
];

function components() {
  return COMPONENTS.map(([name, desc, classes, make, col]) => h('article', { class: 'ds-comp', id: `c-${name.toLowerCase().replace(/[^a-z]+/g, '-')}` },
    h('div', { class: 'ds-comp-head' }, h('h3', {}, name), h('p', {}, desc)),
    h('div', { class: `ds-stage ${col ? 'ds-stage-col' : ''}` }, make()),
    h('p', { class: 'ds-classes' }, 'Classes: ', h('code', {}, classes))));
}

// ---------------------------------------------------------------- boot
async function boot() {
  $('#ds-components').append(...components());
  $('#ds-icons').append(...ICON_NAMES.concat('drone').map((n) => h('div', {}, icon(n), h('span', {}, n))));
  try {
    const res = await fetch('../tokens/tokens.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const total = data.groups.reduce((n, g) => n + Object.keys(g.tokens).length, 0);
    $('#ds-count').textContent = `${total} tokens in ${data.groups.length} groups, ${data.media.length} media blocks.`;
    $('#ds-groups').append(...data.groups.map(groupTable));
    $('#ds-media').append(mediaTable(data.media));
  } catch (e) {
    console.error('Could not load tokens/tokens.json', e);
    $('#ds-count').textContent = 'Couldn’t load tokens/tokens.json. Serve the folder (npm start) rather than opening the file directly.';
  }
}
boot();
