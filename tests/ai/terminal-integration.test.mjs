import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const terminalCode = fs.readFileSync(path.resolve('terminal.js'), 'utf8');

function createTerminalSandbox(fetchImpl) {
  const elements = new Map();
  function makeEl(tag = 'div', id = '') {
    const listeners = {};
    const el = {
      tagName: tag.toUpperCase(),
      id,
      className: '',
      innerHTML: '',
      value: '',
      children: [],
      dataset: {},
      style: {},
      scrollTop: 0,
      scrollHeight: 100,
      listeners,
      setAttribute() {},
      addEventListener(type, fn) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(fn);
      },
      querySelectorAll() { return []; },
      appendChild(child) { this.children.push(child); },
      focus() {},
      classList: { add() {}, remove() {}, toggle() {} },
      trigger(type, eventObj) {
        for (const fn of listeners[type] || []) fn(eventObj);
      }
    };
    if (id) elements.set(id, el);
    return el;
  }

  const termBody = makeEl('div', 'term-body');
  const termInput = makeEl('input', 'terminal-input');
  const termClose = makeEl('button', 'term-btn-close');

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    AbortController,
    fetch: fetchImpl,
    window: {
      addEventListener() {},
      GokulAudio: { play() {}, mute() {}, unmute() {} }
    },
    document: {
      readyState: 'complete',
      activeElement: { tagName: 'BODY' },
      body: makeEl('body'),
      getElementById(id) {
        if (id === 'term-body') return termBody;
        if (id === 'terminal-input') return termInput;
        if (id === 'term-btn-close') return termClose;
        return elements.get(id) || null;
      },
      createElement(tag) { return makeEl(tag); },
      addEventListener() {}
    }
  };
  sandbox.window.document = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(terminalCode, sandbox);

  const runCommand = async (cmd) => {
    termInput.value = cmd;
    termInput.trigger('keydown', { key: 'Enter', target: termInput, preventDefault() {} });
    await new Promise((r) => setTimeout(r, 30));
  };

  return { sandbox, termBody, termInput, runCommand };
}

test('ask command sends POST /api/assistant with JSON body, validates answer, allowlists slugs, and escapes XSS', async () => {
  const calls = [];
  const fetchMock = async (url, opts) => {
    calls.push({ url, opts });
    return {
      ok: true,
      json: async () => ({
        status: 'success',
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        answer: 'AheadGuard AI <script>alert(1)</script> investigates offers.',
        relatedProjects: ['aheadguard', 'evil-slug'],
        confidence: 'high'
      })
    };
  };

  const { termBody, runCommand } = createTerminalSandbox(fetchMock);
  await runCommand('ask Explain AheadGuard AI');

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/api/assistant');
  assert.equal(calls[0].opts.method, 'POST');
  assert.equal(calls[0].opts.headers['Content-Type'], 'application/json');
  const sentBody = JSON.parse(calls[0].opts.body);
  assert.equal(sentBody.message, 'Explain AheadGuard AI');
  assert.deepEqual(sentBody.history, []);

  const lastOut = termBody.children[termBody.children.length - 1].innerHTML;
  assert.ok(lastOut.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!lastOut.includes('<script>'));
  assert.ok(lastOut.includes('work/aheadguard/index.html'));
  assert.ok(!lastOut.includes('evil-slug'));
  assert.ok(lastOut.includes('Confidence: High'));
  assert.ok(lastOut.includes('Provider: Groq'));
});

test('ask command falls back to local handleGroundedQuery on network error, invalid JSON, and timeout', async () => {
  const netCtx = createTerminalSandbox(async () => { throw new Error('Network offline'); });
  await netCtx.runCommand('ask Tell me about VALTORA');
  const netOut = netCtx.termBody.children[netCtx.termBody.children.length - 1].innerHTML;
  assert.ok(netOut.includes('VALTORA'));
  assert.ok(netOut.includes('[Local Knowledge Engine]'));

  const badCtx = createTerminalSandbox(async () => ({ ok: false, status: 500, json: async () => { throw new Error('Bad JSON'); } }));
  await badCtx.runCommand('ask Where did Gokul study?');
  const badOut = badCtx.termBody.children[badCtx.termBody.children.length - 1].innerHTML;
  assert.ok(badOut.includes('BITS Pilani'));
  assert.ok(badOut.includes('[Local Knowledge Engine]'));

  const abortCtx = createTerminalSandbox(async () => {
    const e = new Error('Aborted');
    e.name = 'AbortError';
    throw e;
  });
  await abortCtx.runCommand('ask Contact info or hire Gokul');
  const abortOut = abortCtx.termBody.children[abortCtx.termBody.children.length - 1].innerHTML;
  assert.ok(abortOut.includes('gokulkarpurapu@gmail.com'));
  assert.ok(abortOut.includes('[Local Knowledge Engine]'));
});

test('rapid repeated ask submissions are blocked while a request is pending', async () => {
  let resolveFetch;
  let fetchCount = 0;
  const slowFetch = () => {
    fetchCount++;
    return new Promise((res) => { resolveFetch = res; });
  };
  const { termBody, termInput, runCommand } = createTerminalSandbox(slowFetch);

  termInput.value = 'ask First question';
  termInput.trigger('keydown', { key: 'Enter', target: termInput, preventDefault() {} });
  termInput.value = 'ask Second rapid question';
  termInput.trigger('keydown', { key: 'Enter', target: termInput, preventDefault() {} });

  assert.equal(fetchCount, 1);
  assert.ok(termBody.children.some((c) => c.innerHTML.includes('already in progress')));

  resolveFetch({
    ok: true,
    json: async () => ({ status: 'success', provider: 'groq', answer: 'First answered.', relatedProjects: [], confidence: 'high' })
  });
  await new Promise((r) => setTimeout(r, 30));
  await runCommand('forget');
  assert.ok(termBody.children[termBody.children.length - 1].innerHTML.includes('Conversation context cleared'));
});

test('existing terminal commands (help, projects, skills, education) continue to work', async () => {
  const { termBody, runCommand } = createTerminalSandbox(async () => ({ ok: false }));
  await runCommand('help');
  assert.ok(termBody.children[termBody.children.length - 1].innerHTML.includes('AVAILABLE COMMANDS'));
  await runCommand('projects');
  assert.ok(termBody.children[termBody.children.length - 1].innerHTML.toLowerCase().includes('aheadguard ai'));
  await runCommand('skills');
  assert.ok(termBody.children[termBody.children.length - 1].innerHTML.includes('Next.js'));
  await runCommand('education');
  assert.ok(termBody.children[termBody.children.length - 1].innerHTML.includes('BITS Pilani'));
});

test('natural language questions and follow-up aspect queries (problem statement, solution) explain cleanly', async () => {
  const { termBody, runCommand } = createTerminalSandbox(async () => ({ ok: false }));

  await runCommand('what is the problem statement');
  const allProblems = termBody.children[termBody.children.length - 1].innerHTML;
  assert.ok(allProblems.includes('Problem Statements Across All 6 Projects'));
  assert.ok(allProblems.includes('LaunchLens'));

  await runCommand('explain LaunchLens');
  const launchOut = termBody.children[termBody.children.length - 1].innerHTML;
  assert.ok(launchOut.includes('LaunchLens'));
  assert.ok(launchOut.includes('Problem:'));

  await runCommand('what is the problem statement');
  const followUpProblem = termBody.children[termBody.children.length - 1].innerHTML;
  assert.ok(followUpProblem.includes('LaunchLens — Problem Statement'));
});
