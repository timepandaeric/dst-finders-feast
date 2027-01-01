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
const readme = require('./readme.cjs');
const gifts = require('./rewards.json');
assert.equal(gifts.length,n,'Provide a reward and a clue for every supported day');
for (const [k,g] of gifts.entries()) {
  assert.equal(g.day,k+1,'Reward order does not match puzzle order');
  for (const key of ['name','item','clue','tip']) {
    assert(Array.isArray(g[key]) && g[key].length===2 &&
      g[key].every(value=>typeof value==='string' && value.trim()), 'Missing '+key+' on day '+g.day);
  }
  assert.match(g.icon,/^[a-z0-9-]+$/);
  assert.match(g.scroll,/^[a-f0-9]{40}\/zh-CN\/strings\.po#L\d+-L\d+$/);
  g.link = 'https://github.com/kleientertainment/FindersFeastLocale/blob/' + g.scroll;
}
const generated = new Map();
const release = [];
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
  const description = t(`《饥荒联机版》寻宝盛宴第 1–${n} 关奖励图鉴与解法，最新支持「${days.at(-1)[i]}」。按物品搜索攻略，或安装篡改猴脚本识别中英文卷轴、连续补关。`,
    `Find rewards and solutions for days 1–${n} of Klei’s Finder’s Feast, including ${days.at(-1)[i]}. Install the DST Tampermonkey userscript to read scrolls and catch up on missed puzzles.`);
  const faq = [
    [t('安装后看不到助手怎么办？','Why can’t I see the helper?'),
     t('确认篡改猴和脚本都已启用，并允许扩展在活动网站运行。刷新活动页，在右下角查找面板。若面板挡住礼盒，可以拖动标题栏。','Enable both Tampermonkey and the script, allow the extension on the event site and reload. Look in the lower right. Drag the title bar to move the panel.')],
    [t('连续补关为什么停了？','Why did Continue pause?'),
     t('「连续补关」会等礼盒动画结束、地图恢复后自动读取下一卷。若多次读取仍是上一卷、遇到未知谜语或地图没有响应，助手会暂停。可查看「卷轴和操作记录」了解原因。','Continue waits for the gift animation to finish and the map to respond, then reads the next scroll. It pauses if the previous riddle persists after several checks, the new riddle is unknown or the map stops responding. See Riddle and activity for details.')],
    [t('怎样确认奖励到账？','How do I verify a reward?'),
     t('进度条依据卷轴和本次看到的新礼盒。地图上的变化只能帮助判断进度，奖励到账请查看 Klei 交易记录。助手不会读取你的交易记录。','The progress bar follows scrolls and new gifts. To confirm delivery, check your Klei transaction history. The helper does not read your transactions.')],
    [t('最后一关怎么确认完成？','How do I know the final puzzle is complete?'),
     t('第 31 关拜访完 9 名冒险家后，助手看到新礼盒就会停止补关并显示「已完成全部 31 关」。如果没有看到礼盒，请查看营火旁是否还有遗漏，并在 Klei 奖励记录中核对「冬季盛宴」唱片。','After the 9 visits on day 31, the helper stops when it sees a new gift and shows “All 31 puzzles complete.” If no gift appears, check the camps for anyone you missed and look for the Winter’s Feast record in your Klei history.')],
    [t('怎样获取新版本？','How do I update?'),
     t('开启篡改猴自动更新。打开活动页时助手还会检查一次，成功结果缓存 1 小时。点「检查更新」可跳过本地缓存。发现新版后，点「立即更新」，在篡改猴中确认并刷新活动页。v1.1.0 及更早的本地版需要手动更新一次，出现两个面板时请停用旧版。','Enable automatic updates in Tampermonkey. The helper also checks on page load and caches results for one hour. Select Check updates to skip the cache, confirm in Tampermonkey and reload. Upgrade local versions up to v1.1.0 manually once. Disable any duplicate copy.')]
  ];
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'SoftwareApplication', name, url, description, inLanguage:lang, softwareVersion:version,
      applicationCategory:'UtilitiesApplication', operatingSystem:'Web browser with Tampermonkey',
      downloadUrl:install, screenshot:base+t('zh','en')+'.png', offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}},
    {'@type':'FAQPage', inLanguage:lang, mainEntity:faq.map(([q,a])=>({
      '@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
  ]};
  const file = t('README.md','README_EN.md');
  const previous = read(file).replaceAll('\r\n','\n');
  const offline = previous.match(/<!-- offline -->[\s\S]*?<!-- end -->/)?.[0] || '';
  const log = previous.split(t('## 更新日志','## Changelog'))[1].split(/\n## /)[0];
  const entries = [...log.matchAll(/^\*\*([\d.]+)\*\*\s*(?:—\s*)?(.+)$/gm)];
  assert(entries.length, 'Missing release notes in ' + lang);
  assert.equal(entries[0][1],version,'The latest release notes must match the script');
  release.push(entries[0][2].trim());
  const docs=readme({i,version,n,days,steps,gifts,install,tm,game,repo,rewards,url,faq,entries,
    offline:offline ? offline+'\n\n' : '',esc});
  generated.set(file,docs.content);
  const code=t('zh','en');
  generated.set('docs/install-'+code+'.svg',docs.button);
  generated.set('docs/status-'+code+'.svg',docs.badges);
  const guide = gifts.map((g,k) => {
    const extra = [days[k][1-i],...g.item,...g.name,g.clue[1-i]].join(' ');
    const sub = g.item[1] === 'Currency' ? '' : t(g.name[1],g.item[1]);
    return `<li id="day-${g.day}" data-other="${esc(extra)}">
    <a href="#day-${g.day}"><small>${t('第 '+g.day+' 关','Day '+g.day)}</small>${esc(days[k][i])}</a>
    <p>${esc(steps[k][i])}</p>
    <div class="loot"><img loading="lazy" width="62" height="62" alt="" src="${prefix}rewards/${g.icon}.png">
      <div><b>${esc(g.name[i])}</b>${sub ? '<span>'+esc(sub)+'</span>' : ''}</div>
    </div>
    <details><summary>${t('谜面提示与步骤','Clue and walkthrough')}</summary>
      <p><em>${esc(g.clue[i])}</em></p><p>${esc(g.tip[i])}</p>
      <a href="${g.link}">${t('Klei 原卷轴','Original Klei riddle')} ↗</a>
    </details></li>`;
  }).reverse().join('\n');
  const nav = [t('安装指南','Setup'),t('奖励图鉴','Rewards'),t('常见问题','FAQ'),t('更新日志','Updates')];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${url === base ? '<meta name="google-site-verification" content="Hk8ocjpcfa0zqZWh_lMhVQxm2uAdyH2jbEhfEkaem3A" />\n' : ''}<title>${esc(title)}</title>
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
<label hidden>${icon('M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0')}<input type="search" aria-label="${t('搜索关卡和奖励','Search puzzles and rewards')}" placeholder="${t('搜关卡、物品或奖励','Day, object or reward')}"></label></div>
<div class="guide-note">${t('奖励图标来自 Klei。核对到账请查看','Reward icons by Klei. Verify delivery in ')}<a href="${rewards}">${t('Klei 交易记录','Klei history')} ↗</a></div>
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
fs.mkdirSync(path.join(out,'rewards'),{recursive:true});
const sources = require('../docs/rewards/sources.json');
for (const icon of new Set(gifts.map(g=>g.icon))) {
  const file = icon+'.png';
  assert(['https://items.kleientertainment.com','https://accounts.klei.com'].includes(new URL(sources[file]).origin), 'Check official icon source for '+file);
  fs.copyFileSync(path.join(root,'docs','rewards',file),path.join(out,'rewards',file));
}
for (const file of ['guide.css','guide.js','forest.webp',art,'compass.svg'])
  fs.copyFileSync(path.join(__dirname,file),path.join(out,file));
for (const file of ['zh.png','en.png'])
  fs.copyFileSync(path.join(root,'docs',file),path.join(out,file));
write('index.html', page(0));
write('en/index.html', page(1));
for (const [file,content] of generated) {
  if (process.argv.includes('--write')) fs.writeFileSync(path.join(root,file),content);
  if (process.argv.includes('--check')) assert(read(file).replaceAll('\r\n','\n')===content,
    file+' is stale. Run node site/build.cjs --write');
}
if (process.argv.includes('--release-notes')) {
  const body = [
    '[安装或更新 · Install or update]('+install+') · [中文图鉴]('+base+'#guide) · [English guide]('+urls[1]+'#guide)',
    '### 中文',release[0], '### English',release[1]
  ].join('\n\n');
  fs.writeFileSync(path.join(root,'release-notes.md'),body+'\n');
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>\n`);
console.log(`Built zh-CN and en — v${version}, ${n} puzzles each.`);
