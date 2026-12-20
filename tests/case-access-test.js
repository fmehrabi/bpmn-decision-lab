const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/case-access.js'), 'utf8');
const available = new Set(source.match(/const AVAILABLE_CASES = \[([^\]]*)\]/)[1].match(/\d{2}/g) || []);
const events = {};
const names = {en: {}, fa: {}};
const close = {addEventListener: (k, f) => { events['button:' + k] = f; }};
const dialog = {
  open: false,
  querySelector(s) {
    if (s === '[data-case-access-close]') return close;
    return names[s.includes('"en"') ? 'en' : 'fa'];
  },
  showModal() { this.open = true; },
  close() { this.open = false; events.close(); },
  addEventListener(k, f) { events[k] = f; }
};
const cards = Array.from({length: 10}, (_, i) => {
  const route = 'case-' + String(i + 1).padStart(2, '0');
  const cover = {append(badge) { this.badge = badge; }};
  const card = {
    route, cover, attrs: {}, classes: {}, isConnected: true,
    classList: {toggle(k, v) { card.classes[k] = v; }},
    getAttribute: () => '#' + route,
    setAttribute(k, v) { this.attrs[k] = v; },
    querySelector(s) {
      return s === '.collection-cover' ? cover : {textContent: route};
    },
    focus() { this.focused = true; }
  };
  return card;
});
const document = {
  getElementById: () => dialog,
  querySelectorAll: () => cards,
  querySelector: s => cards.find(c => s.includes('#' + c.route)),
  createElement: () => ({})
};
const window = {};
vm.runInNewContext(source, {document, window});
const access = window.BPMN_CASE_ACCESS;
for (let i = 0; i < cards.length; i++) {
  const locked = !available.has(cards[i].route.slice(5));
  assert.equal(access.isLocked(cards[i].route), locked);
  assert.equal(cards[i].classes['case-locked'], locked);
  assert.equal(cards[i].cover.badge.className.includes('is-locked'), locked);
}
assert.equal(access.isLocked('warehouse-to'), false);
assert.equal(access.isLocked('case-05-details'), !available.has('05'));
access.show('case-05', cards[4]);
assert.equal(dialog.open, true);
assert.equal(names.fa.textContent, 'case-05');
events['button:click']();
assert.equal(dialog.open, false);
assert.equal(cards[4].focused, true);
console.log('Case availability, card states and dialog behavior passed.');
