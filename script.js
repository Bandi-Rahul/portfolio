// The "which line broke this build?" exercise. The page ships with log one
// already answered; this turns its rows into buttons and hides the answer.
(function () {
  const triage = document.querySelector('.triage');
  const list = triage.querySelector('.log');
  const answer = triage.querySelector('.verdict-answer');
  const output = triage.querySelector('.verdict-text');
  const toggle = triage.querySelector('.log-switch');

  const prompt = document.createElement('span');
  prompt.className = 'triage-prompt';
  prompt.textContent = 'Pick one.';
  triage.querySelector('h2').append(' ', prompt);

  const logs = [
    {
      cause: 2,
      answer: ['Line 3.', ' The restore on line 4 failed only because the build machine couldn’t find the host. That makes it an infrastructure problem, so nobody’s code is to blame.'],
      lines: [
        ['10:14:02', 'Restoring dependencies...', 'That’s only the first step starting.'],
        ['10:14:09', 'Compiling module core', 'Compiling started normally. Nothing has failed yet.'],
        ['10:14:11', 'fatal: could not resolve host: artifacts.internal.example', ''],
        ['10:14:11', 'error: dependency restore failed', 'Close. This failed because of the line just above it.'],
        ['10:14:11', 'Build FAILED', 'That’s the result, so it can’t tell you the cause.']
      ]
    },
    {
      cause: 1,
      answer: ['Line 2.', ' The function name is misspelled. That makes it a code problem, so it goes back to whoever made the change.'],
      lines: [
        ['11:02:41', 'Compiling module payments', 'Compiling had only just started here.'],
        ['11:02:48', "src/payments/refund.py:42: error: undefined name 'caluclate_total'", ''],
        ['11:02:48', '1 error generated.', 'This counts the errors. The error itself is one line up.'],
        ['11:02:48', 'Build FAILED', 'That’s the result, so it can’t tell you the cause.']
      ]
    }
  ];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let answered = false;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function verdict(log, wrong) {
    const nodes = [];
    if (wrong) nodes.push(element('span', 'verdict-miss', wrong));
    nodes.push(element('strong', '', log.answer[0]), log.answer[1]);
    return nodes;
  }

  // Invisible copies of the longest answer for each log, stacked in the same
  // grid cell as the real one, so the page never moves when text appears.
  logs.forEach((log) => {
    const longest = log.lines.reduce((a, b) => (b[2].length > a.length ? b[2] : a), '');
    const sizer = element('p', 'verdict-sizer');
    sizer.setAttribute('aria-hidden', 'true');
    sizer.append(...verdict(log, longest));
    answer.append(sizer);
  });

  // Draws an uneven pencil loop around the text in `target`. Sized in real
  // pixels from the rendered text, so it never distorts when a line wraps.
  function circle(target, animate) {
    target.querySelector('.pencil')?.remove();
    const range = document.createRange();
    range.selectNodeContents(target);
    const text = range.getBoundingClientRect();
    const w = text.width + 36;
    const h = text.height + 22;
    const p = (x, y) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', animate ? 'pencil is-drawing' : 'pencil');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('pathLength', '1');
    path.setAttribute('d',
      `M${p(0.2, 0.1)}C${p(0.06, 0.09)} ${p(0.01, 0.16)} ${p(0.01, 0.52)}`
      + `C${p(0.01, 0.95)} ${p(0.1, 0.96)} ${p(0.5, 0.98)}`
      + `C${p(0.92, 0.99)} ${p(0.99, 0.92)} ${p(0.99, 0.5)}`
      + `C${p(0.99, 0.08)} ${p(0.9, 0.03)} ${p(0.48, 0.01)}`
      + `C${p(0.3, 0)} ${p(0.2, 0.02)} ${p(0.11, 0.09)}`);
    svg.append(path);
    target.append(svg);
  }

  const causeText = () => list.children[logs[current].cause].querySelector('.log-text');

  function choose(index) {
    const log = logs[current];
    answered = true;
    triage.classList.remove('is-waiting');
    list.querySelector('.is-picked')?.classList.remove('is-picked');
    list.querySelector('.log-picked-note')?.remove();
    if (index !== log.cause) {
      const item = list.children[index];
      item.classList.add('is-picked');
      item.firstElementChild.append(element('span', 'log-picked-note visually-hidden', 'Your pick'));
    }
    output.replaceChildren(...verdict(log, log.lines[index][2]));
    document.fonts.ready.then(() => {
      if (answered) circle(causeText(), !reducedMotion.matches);
    });
  }

  function show() {
    answered = false;
    triage.classList.add('is-waiting');
    list.replaceChildren(...logs[current].lines.map(([time, text], index) => {
      const button = element('button', 'log-row');
      button.type = 'button';
      button.append(
        element('span', 'log-n', String(index + 1)),
        element('span', 'log-time', time),
        element('span', 'log-text', text)
      );
      button.addEventListener('click', () => choose(index));
      const item = element('li');
      item.append(button);
      return item;
    }));
    output.replaceChildren();
  }

  toggle.addEventListener('click', () => {
    current = 1 - current;
    show();
    toggle.textContent = current ? 'Back to the first log' : 'Try the second log';
  });
  toggle.hidden = false;
  show();

  // Redraw the circle whenever the log changes width.
  new ResizeObserver(() => {
    if (answered && causeText().querySelector('.pencil')) circle(causeText(), false);
  }).observe(list);
})();
