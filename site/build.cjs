// Node 22, no runtime dependencies. Read the userscript as text, never run it.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const out = path.join(root, '_site');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, content) => fs.writeFileSync(path.join(out, file), content);
const base = 'https://timepandaeric.github.io/dst-finders-feast/';
const repo = 'https://github.com/timepandaeric/dst-finders-feast';
const source = read('finders-feast.user.js');
const header = key => source.split('// ==/UserScript==')[0]
  .match(new RegExp('@' + key + '\\s+(\\S+)'))[1];
const version = header('version');
const install = header('downloadURL');
assert.match(version, /^\d+(\.\d+)+$/);
assert.equal(install, header('updateURL'));
assert.equal(install, 'https://raw.githubusercontent.com/timepandaeric/dst-finders-feast/main/finders-feast.user.js');
function pairs(key) {
  const block = source.split('const ' + key + ' = [')[1].split('];')[0].trim().split(/\r?\n/);
  assert.equal(block.shift(), 'null,');
  return block.filter(line => line.trim() && !line.trim().startsWith('//')).map(line => {
    const match = line.match(/^\s*\[\s*'((?:\\.|[^'\\])+)',\s*'((?:\\.|[^'\\])+)'/);
    assert(match, 'Cannot read bilingual entry in ' + key + ' — ' + line);
    return match.slice(1).map(value => value.replace(/\\(['\\])/g, '$1'));
  });
}
const days = pairs('chapters');
const steps = pairs('instructions');
const n = days.length;
assert(n > 0 && n === steps.length, 'Check puzzle names and instructions');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const art = 'preview.jpg';
const game = 'https://findersfeast.klei.com/';
const rewards = 'https://accounts.klei.com/account/transactions';
const tm = 'https://www.tampermonkey.net/';
const urls = [base, base+'en/'];
const langs = ['zh-CN','en'];
const icon = d => `<svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const arrow = icon('M5 19 19 5M6 5h13v13');
const globe = icon('M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20');
const download = icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5');

function page(i) {
  const t = (zh,en) => i ? en : zh;
  const lang = langs[i], url = urls[i], prefix = t('./','../');
  const name = t('寻宝盛宴解谜助手','Finder’s Feast Puzzle Helper');
  const title = t(`饥荒联机版寻宝盛宴自动解谜脚本与第 1–${n} 关攻略 | Finder’s Feast`,
    `Finder’s Feast Puzzle Solver & Guide for Days 1–${n} | Don’t Starve Together`);
  const description = t(`《饥荒联机版》寻宝盛宴第 1–${n} 关解法，最新支持「${days.at(-1)[i]}」。按目标搜索攻略，或安装篡改猴脚本自动识别中英文卷轴、连续补关。`,
    `Find solutions for days 1–${n} of Klei’s Finder’s Feast, including ${days.at(-1)[i]}. Install the DST Tampermonkey userscript to read scrolls and catch up on missed puzzles.`);
  const faq = [
    [t('安装后看不到助手怎么办？','Why can’t I see the helper?'),
     t('确认篡改猴和脚本都已启用，并允许扩展在活动网站运行。刷新活动页，在右下角查找面板。若面板挡住礼盒，可以拖动标题栏。','Enable both Tampermonkey and the script, allow the extension on the event site and reload. Look in the lower right. Drag the title bar to move the panel.')],
    [t('连续补关为什么停了？','Why did Continue pause?'),
     t('出现礼盒、遇到未知卷轴或地图没有反馈时，助手会暂停。关闭礼盒，等地图加载完再点「检测」。新谜语需要等脚本适配。','The helper pauses on gifts, unknown scrolls or missing map feedback. Close the gift, wait for the map and select Scan. New riddles need new script rules.')],
    [t('怎样确认奖励到账？','How do I verify a reward?'),
     t('进度条依据卷轴和本次看到的新礼盒。地图上的变化只能帮助判断进度，奖励到账请查看 Klei 交易记录。助手不会读取你的交易记录。','The progress bar follows scrolls and new gifts. To confirm delivery, check your Klei transaction history. The helper does not read your transactions.')],
    [t('怎样获取新版本？','How do I update?'),
     t('开启篡改猴自动更新，或在助手底部点击「检查更新」。如果出现「立即更新」，点击后在篡改猴中确认，再刷新活动页。','Enable automatic updates in Tampermonkey or check for updates at the bottom of the panel. Confirm the new version in Tampermonkey, then reload the event page.')]
  ];
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'SoftwareApplication', name, url, description, inLanguage:lang, softwareVersion:version,
      applicationCategory:'UtilitiesApplication', operatingSystem:'Web browser with Tampermonkey',
      downloadUrl:install, screenshot:base+t('zh','en')+'.png', offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}},
    {'@type':'FAQPage', inLanguage:lang, mainEntity:faq.map(([q,a])=>({
      '@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
  ]};
  const log = read(t('README.md','README_EN.md')).split(t('## 更新日志','## Changelog'))[1].split(/\r?\n## /)[0];
  const entries = [...log.matchAll(/^\*\*([\d.]+)\*\*\s*(?:—\s*)?(.+)$/gm)];
  assert(entries.length, 'Missing release notes in ' + lang);
  const guide = days.map((day,k) => `<li id="day-${k+1}" data-other="${esc(day[1-i])}">
    <a href="#day-${k+1}"><small>${t('第 '+(k+1)+' 关','Day '+(k+1))}</small>${esc(day[i])}</a>
    <p>${esc(steps[k][i])}</p></li>`).reverse().join('\n');
  const nav = [t('安装指南','Setup'),t('关卡攻略','Puzzles'),t('常见问题','FAQ'),t('更新日志','Updates')];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${urls.map((u,k)=>`<link rel="alternate" hreflang="${langs[k]}" href="${u}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${base}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:locale" content="${t('zh_CN','en_US')}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base+art}">
<meta property="og:image:alt" content="${name}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a211d">
<link rel="icon" href="${prefix}compass.svg">
<link rel="stylesheet" href="${prefix}guide.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<script defer src="${prefix}guide.js"></script>
</head>
<body>
<header id="top"><nav>
<a class="brand" href="#top"><img src="${prefix}compass.svg" alt="" width="38" height="38">Finder’s Feast</a>
${['setup','guide','faq','updates'].map((id,k)=>`<a class="jump" href="#${id}">${nav[k]}</a>`).join('')}
<a class="language" lang="${langs[1-i]}" href="${t('en/','../')}">${globe}${t('English','简体中文')}</a>
<a class="git" href="${repo}">GitHub ${arrow}</a>
</nav></header>
<main>
<section class="hero"><div class="wrap"><div class="intro">
<div class="label">${t('饥荒联机版 · 非官方助手','Don’t Starve Together · Unofficial')}</div>
<h1>${t('寻宝盛宴','Finder’s Feast')}<span>${t('解谜助手','Puzzle Helper')}</span></h1>
<p>${t('读懂中英文卷轴，自动寻找地图目标。<br>解开当前谜题，或连续补完错过的关卡。','Read scrolls in English or Chinese. Solve the current puzzle or catch up on missed days.')}</p>
<div class="actions"><a class="primary" href="${install}">${download}${t('安装脚本','Install script')}</a>
<a href="${game}">${t('打开活动页','Open event')} ${arrow}</a></div>
<div class="meta">v${version} <b>✦</b> <a href="#guide">${t(`支持第 1–${n} 关`,`Days 1–${n}`)}</a> <b>✦</b> <a href="#setup">Tampermonkey</a></div>
</div></div></section>
<section id="setup" class="wrap split">
<div><div class="label">${t('快速上手','Getting started')}</div>
<h2>${t('三步开始解谜','Set up in three steps')}</h2>
<ol>
<li>${t(`安装并启用 <a href="${tm}">Tampermonkey（篡改猴）</a>。`,`Install and enable <a href="${tm}">Tampermonkey</a>.`)}</li>
<li>${t(`点击<a href="${install}">安装脚本</a>，在篡改猴中确认安装。`,`Select <a href="${install}">Install script</a> and confirm in Tampermonkey.`)}</li>
<li>${t(`打开<a href="${game}">活动页</a>并登录 Klei，点击「检测」，再选「解当前关」或「连续补关」。`,`Sign in to Klei on the <a href="${game}">event page</a>. Select Scan, then Solve or Continue.`)}</li>
</ol><p>${t('运行时保持活动页在前台，按 Esc 可随时停止。','Keep the event tab active. Press Esc to stop.')}</p></div>
<a class="shot" href="${prefix}${t('zh','en')}.png"><img loading="lazy" src="${prefix}${t('zh','en')}.png" alt="${t('解谜助手中文面板与进度条','Helper controls and progress in English')}"></a>
</section>
<section id="guide"><div class="wrap">
<div class="label">${t(`第 1–${n} 关`,`Days 1–${n}`)}</div>
<div class="row"><h2>${nav[1]}</h2>
<label hidden>${icon('M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0')}<input type="search" aria-label="${t('搜索关卡','Search puzzles')}" placeholder="${t('输入关卡编号或目标名称','Search by day or object')}"></label></div>
<ul>${guide}</ul><p hidden id="empty" role="status">${t('没有匹配的关卡，试试其他名称或编号。','No matches. Try another name or day number.')}</p>
</div></section>
<section class="wrap" id="faq"><h2>${nav[2]}</h2>
${faq.map(([q,a],k)=>`<details><summary>${q}</summary><p>${a} ${k===2?`<a href="${rewards}">${t('查看交易记录','View transactions')} ↗</a>`:''}</p></details>`).join('\n')}
</section>
<section class="wrap" id="updates"><h2>${nav[3]}</h2>
${entries.slice(0,3).map(([,v,body])=>`<article><strong>v${v}</strong><p>${esc(body)}</p></article>`).join('\n')}
<a href="${repo}/blob/main/${t('README.md#更新日志','README_EN.md#changelog')}">${t('全部版本记录','Full changelog')} ↗</a></section>
</main>
<footer><div class="wrap"><span>${t('玩家制作的非官方工具，与 Klei 无隶属关系。','Unofficial fan project. Not affiliated with Klei.')}</span><a href="${repo}/issues">${t('反馈问题','Report an issue')} ↗</a><a href="#top">${t('返回顶部','Back to top')} ↑</a></div></footer>
</body></html>\n`;
}

fs.mkdirSync(path.join(out,'en'),{recursive:true});
for (const file of ['guide.css','guide.js','forest.webp',art,'compass.svg'])
  fs.copyFileSync(path.join(__dirname,file),path.join(out,file));
for (const file of ['zh.png','en.png'])
  fs.copyFileSync(path.join(root,'docs',file),path.join(out,file));
write('index.html', page(0));
write('en/index.html', page(1));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>\n`);
console.log(`Built zh-CN and en — v${version}, ${n} puzzles each.`);
