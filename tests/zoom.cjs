// Reproduce desktop zoom with a constant window width and changing viewport and pixel density.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const source = path.resolve(__dirname, '../finders-feast.user.js');
const near = (value, expected) => assert(Math.abs(value-expected) < 2, value + ' vs ' + expected);

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    for (const [zoom,density] of [[1,1],[0.75,1],[0.5,1],[0.5,1.5],[0.25,1]]) {
      const page = await browser.newPage({
        viewport:{width:Math.round(1280/zoom),height:Math.round(720/zoom)},
        deviceScaleFactor:zoom*density
      });
      await page.route('**/*',r => r.fulfill({contentType:'text/html',body:
        '<!doctype html><html lang="zh-CN"><body style="margin:0"><div id="openmap" style="width:4000px;height:4000px"></div></body></html>'}));
      await page.addInitScript(() => Object.defineProperty(window,'outerWidth',{get:()=>1280}));
      const open = async () => {
        await page.goto('https://fixture.invalid/');
        await page.addScriptTag({path:source});
      };
      await open();
      const panel=page.locator('#feast-navigator');
      const grip=panel.locator('#handle');
      const start=await panel.boundingBox();
      near(start.width*zoom,342);
      near((await page.locator('#openmap').boundingBox()).width,4000);
      const pixels = await panel.screenshot();
      near(pixels.readUInt32BE(16)/density,342);
      console.log('zoom',zoom,'display density',density,'rendered pixels',pixels.readUInt32BE(16));
      if(zoom===0.5 && density===1) {
        const handle=await grip.boundingBox();
        await page.mouse.move(handle.x+20,handle.y+20);
        await page.mouse.down();
        await page.mouse.move(handle.x-220,handle.y-80,{steps:5});
        await page.mouse.up();
        const moved=await panel.boundingBox();
        near(moved.x,start.x-240);
        near(moved.y,start.y-100);
        await open();
        near((await panel.boundingBox()).x,moved.x);
        await panel.locator('#fold').click();
        assert((await panel.boundingBox()).width < moved.width);
        await panel.locator('#fold').click();
        await grip.dblclick();
        near((await panel.boundingBox()).x,start.x);
        await page.setViewportSize({width:540,height:480});
        await page.waitForFunction(()=>document.querySelector('#feast-navigator').getBoundingClientRect().width<=540);
        const small=await panel.boundingBox();
        assert(small.x>=0 && small.y>=0 && small.x+small.width<=540 && small.y+small.height<=480);
      }
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
