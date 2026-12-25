// Run with Chrome and playwright-core. Intercept both the event and GitHub before navigation.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const source = require('node:fs').readFileSync(path.join(__dirname,'../finders-feast.user.js'),'utf8');
const version = source.match(/@version\s+(\S+)/)[1];
const [major,minor] = version.split('.').map(Number);
const newer = [major,minor+1,0].join('.');
const raw = source.match(/@updateURL\s+(\S+)/)[1];
const header = source.slice(0,source.indexOf('(() =>'));
const fake = v => header.replace(version,v) + '\nwindow.remoteCodeRan = true;';

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:820,height:610}});
    page.setDefaultTimeout(4500);
    const errors = [], requests = [];
    page.on('pageerror',e=>errors.push(String(e)));
    let body = fake(version), status = 200, hold;
    const event = 'https://findersfeast.klei.com/';
    await page.route('**/*',async route => {
      const req = route.request();
      if (req.url() === event) return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="zh-CN"><body></body></html>'});
      if (req.url() !== raw) return route.abort();
      requests.push(req.headers());
      if (hold) await hold;
      await route.fulfill({status,body,contentType:'text/plain',headers:{'access-control-allow-origin':'*'}});
    });
    const panel = page.locator('#feast-navigator');
    const ui = name => panel.locator('#'+name);
    const wait = async () => panel.locator('#checkUpdate:enabled').waitFor();
    const open = async () => {
      await page.goto(event);
      await page.addScriptTag({content:source});
      await wait();
    };
    const check = async () => { await ui('checkUpdate').click(); await wait(); };
    await open();
    assert.equal(requests.length,1);
    assert(!requests[0].referer && !requests[0].cookie);
    assert.equal(await ui('version').innerText(),'v'+version);
    assert(await ui('updates').isHidden());
    await open();
    assert.equal(requests.length,1);
    const puzzle = await ui('message').innerText();
    await check();
    assert.equal(requests.length,2);
    assert.match(await ui('updateText').innerText(),/最新/);
    await page.evaluate(() => {
      const original = window.fetch;
      window.fetch = (_url,{signal}) => new Promise((_,reject) => {
        window.fetch = original;
        signal.addEventListener('abort', () => reject(signal.reason));
      });
      const schedule = window.setTimeout;
      window.setTimeout = (fn,ms,...args) => {
        if (ms===12000) window.setTimeout = schedule;
        return schedule(fn,ms===12000 ? 15 : ms,...args);
      };
    });
    await check();
    assert.match(await ui('updateText').innerText(),/失败/);
    body = fake(newer);
    let release;
    hold = new Promise(resolve => {release=resolve;});
    await ui('checkUpdate').click();
    assert(await ui('checkUpdate').isDisabled());
    release();
    await wait();
    hold = null;
    assert.ok((await ui('updateText').innerText()).includes('发现新版 v'+newer));
    assert.equal(await ui('install').getAttribute('href'),raw);
    assert.equal(await ui('message').innerText(),puzzle);
    assert.equal(await page.evaluate(()=>window.remoteCodeRan),undefined);
    await open();
    assert.equal(requests.length,3);
    assert(await ui('install').isVisible());
    await ui('language').click();
    assert.match(await ui('install').innerText(),/Update now/);
    await ui('fold').click();
    assert(await ui('install').isHidden());
    await ui('fold').click();
    assert(await ui('install').isVisible());
    await page.setViewportSize({width:320,height:430});
    await page.waitForFunction(()=>document.querySelector('#feast-navigator').getBoundingClientRect().width<=320);
    assert(await panel.locator('section').evaluate(el=>el.scrollWidth<=el.clientWidth));
    if (process.env.UPDATE_PREVIEW) await panel.screenshot({path:process.env.UPDATE_PREVIEW});
    body = fake('1.9.0'); // Numeric comparison across the 1.9 to 1.10 boundary.
    await page.evaluate(() => {
      const k=Object.keys(localStorage).find(key=>key.includes('navigator.update.'));
      const data=JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k,JSON.stringify({...data,at:Date.now()-3600001}));
    });
    await open();
    assert.equal(requests.length,4);
    assert(await ui('install').isHidden());
    for (body of ['<html>offline</html>',fake('2.0.0-beta'),fake('3.0.0').replaceAll(raw,'https://example.invalid/x.user.js')]) {
      await check();
      assert(await ui('install').isHidden());
      assert.match(await ui('updateText').innerText(),/failed/i);
    }
    status = 503;
    body = fake(newer);
    await page.evaluate(()=>localStorage.clear());
    await open();
    assert(await ui('updates').isHidden());
    await check();
    assert.match(await ui('updateText').innerText(),/失败/);
    status = 200;
    await open();
    assert(await ui('install').isVisible());
    assert.deepEqual(errors,[]);
    console.log('PASS: automatic and manual checks, cache, expiry, version order, link, language, layout, invalid data, offline retry');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
