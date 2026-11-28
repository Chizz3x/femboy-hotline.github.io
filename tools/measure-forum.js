// Measures the forum filter layout at mobile width via Chrome DevTools Protocol.
// Run: node tools/measure-forum.js
const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');

const CHROME =
  'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9222;
const PAGE = 'http://localhost:3111/#/forum';

const get = (url) =>
  new Promise((res, rej) => {
    http
      .get(url, (r) => {
        let d = '';
        r.on('data', (c) => (d += c));
        r.on('end', () => res(JSON.parse(d)));
      })
      .on('error', rej);
  });

(async () => {
  const userDir = path.join(
    process.env.TEMP || '/tmp',
    'cdp-profile-' + Date.now(),
  );

  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--window-size=390,844',
    'about:blank',
  ]);

  let targets;
  for (let i = 0; i < 40; i++) {
    try {
      targets = await get(`http://127.0.0.1:${PORT}/json/list`);
      if (targets?.length) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }

  const page = targets.find((t) => t.type === 'page');
  const WebSocket = require(
    path.join(__dirname, '..', 'node_modules', 'ws'),
  );
  const ws = new WebSocket(page.webSocketDebuggerUrl);

  let id = 0;
  const pending = new Map();
  const send = (method, params = {}) =>
    new Promise((res) => {
      const mid = ++id;
      pending.set(mid, res);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });

  ws.on('message', (raw) => {
    const msg = JSON.parse(raw);

    if (msg.method === 'Fetch.requestPaused') {
      const { requestId, request } = msg.params;
      const url = request.url;

      if (/3001\/user|api\.femboy-hotline\.com\/user/.test(url)) {
        const body = JSON.stringify({
          statusCode: 201,
          message: 'Success',
          data: {
            user: {
              _id: '65a000000000000000000001',
              username: 'tester',
              role: 999,
              picture: '1.png',
            },
          },
        });
        send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 200,
          responseHeaders: [
            { name: 'Content-Type', value: 'application/json' },
            {
              name: 'Access-Control-Allow-Origin',
              value: 'http://localhost:3111',
            },
            {
              name: 'Access-Control-Allow-Headers',
              value: 'authorization,uniqueId,content-type',
            },
          ],
          body: Buffer.from(body).toString('base64'),
        });
      } else {
        send('Fetch.continueRequest', { requestId });
      }
      return;
    }

    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    }
  });

  await new Promise((r) => ws.on('open', r));

  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: 'http://localhost:3111/' });
  await new Promise((r) => setTimeout(r, 4000));

  // Bypass the age gate, and stub /user so the app believes a user is logged in.
  await send('Runtime.evaluate', {
    expression: `
      localStorage.setItem('ageChecked', 'true');
      localStorage.setItem('token', 'fake-token');
      localStorage.setItem('uniqueId', 'fake-unique');
      fetch('http://localhost:3001/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: 'Bearer fake-token', uniqueId: 'fake-unique' },
        body: '{}'
      }).catch(() => {});
      true;
    `,
  });

  // Stub the auth check so the app believes a user is logged in.
  await send('Fetch.enable', {
    patterns: [{ urlPattern: '*' }],
  });

  await send('Page.navigate', { url: PAGE });
  await new Promise((r) => setTimeout(r, 7000));

  const script = `
    (() => {
      const out = {};
      const q = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          x: Math.round(r.x), y: Math.round(r.y),
          w: Math.round(r.width), h: Math.round(r.height),
          right: Math.round(r.right),
          display: cs.display,
          flexDir: cs.flexDirection,
          gap: cs.columnGap + ' / ' + cs.rowGap,
          padding: cs.padding,
          overflowX: cs.overflowX,
        };
      };
      out.viewport = window.innerWidth;
      out.scrollWidth = document.documentElement.scrollWidth;
      out.forumRoot = q('#root-container');
      out.forumStyle = q('[class*="ForumStyle"], div:has(> .forum-tabs)');
      out.header = q('.forum-header');
      out.form = q('.filter-form');
      out.rowHorizontal = q('.form-row-horizontal');
      out.filtersLeft = q('.filters-left');
      out.searchField = q('.filters-left .MuiTextField-root');
      out.autocomplete = q('.filters-left .MuiAutocomplete-root');
      out.submitBtn = q('.filters-left > button');
      return JSON.stringify(out, null, 2);
    })()
  `;

  const res = await send('Runtime.evaluate', {
    expression: script,
    returnByValue: true,
    awaitPromise: true,
  });

  console.log(res.result?.value || JSON.stringify(res));

  const shot = await send('Page.captureScreenshot', {
    format: 'png',
  });
  if (shot?.data) {
    require('node:fs').writeFileSync(
      'tools/forum-mobile.png',
      Buffer.from(shot.data, 'base64'),
    );
    console.log('\nScreenshot: tools/forum-mobile.png');
  }

  ws.close();
  chrome.kill();
  process.exit(0);
})();
