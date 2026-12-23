// The release notes and local-only installer block stay in each README.
// All day numbers, instructions, icons and reward labels come from the site build.

function button(text) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="222" height="48" viewBox="0 0 222 48">
  <rect width="221" height="47" x=".5" y=".5" rx="8" fill="#f5d083" stroke="#a37630"/>
  <path d="M34 13v14m-6-6 6 6 6-6M24 28v6h20v-6" stroke="#132d26" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="130" y="30" font-family="system-ui, sans-serif" font-size="17" font-weight="700" text-anchor="middle" fill="#132d26">${text}</text>
</svg>\n`;
}
function badges(labels) {
  let x = 0;
  const parts = labels.map(({w,text},k)=>{
    const left=x;
    x+=w+6;
    return `  <rect x="${left}" y="0" width="${w}" height="26" rx="5" fill="${k===1?'#22604e':'#203c35'}"/>
  <text x="${left+w/2}" y="17.5" fill="${k<2?'#ffe3a4':'#f8f5e9'}">${text}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${x-6}" height="26" viewBox="0 0 ${x-6} 26" font-size="12" font-weight="600" font-family="system-ui,sans-serif" text-anchor="middle">
${parts.join('\n')}
</svg>\n`;
}
function readme({i,version,n,days,steps,gifts,install,tm,game,repo,rewards,url,faq,entries,offline,esc}) {
  const t=(zh,en)=>i?en:zh;
  const lang=t('zh','en');
  const labels=[
    {w:76,text:'v'+version},{w:94,text:t(`支持 ${n} 关`,`${n} puzzles`)},
    {w:116,text:'Tampermonkey'},{w:t(78,111),text:t('自动更新','Auto-update')},{w:78,text:'中文 / EN'}
  ];
  const installText=t('一键安装脚本','Install script');
  const title=t('寻宝盛宴 · 解谜助手','Finder’s Feast Helper');
  const dayLabel=d=>t(`第 ${d} 关`,`Day ${d}`);
  const rows=gifts.map((g,k)=>{
    const name=i ? g.name[1] : g.name[0];
    const subtitle=i ? (g.item[1]==='Currency'?'':g.item[1]) : g.name[1];
    return `| [**${String(g.day).padStart(2,'0')}**](${url}#day-${g.day}) · **${days[k][i]}**<br>${steps[k][i]} | <img width="54" src="docs/rewards/${g.icon}.png" alt="${esc(name)}"> | **${name}**${subtitle?'<br>'+subtitle:''} |`;
  }).reverse().join('\n');
  const fold=(title,body)=>`<details>
<summary><strong>${title}</strong></summary>

${body}

</details>`;
  const clues=gifts.map((g,k)=>fold(`${dayLabel(g.day)}　·　${days[k][i]}`,
    `> ${g.clue[i]}

${g.tip[i]}

**${t('奖励','Reward')}**　${g.name[i]}${i || g.item[1]==='Currency'||g.name[0].endsWith('皮肤')?'':'（'+g.item[0]+'皮肤）'}　·　[${t('查看原卷轴','Original riddle')}](${g.link})`)).reverse().join('\n\n');
  const log=entries.map(m=>m[0].trim());
  const controls=t(
    '用「检测」读取桌上最新的卷轴，核对进度。选「解当前关」只做这一关，选「连续补关」按顺序追赶进度。拖动标题栏可避开礼盒，双击可复位。运行时保持活动页在前台，按 **Esc** 停止。',
    'Use **Scan** to read the newest scroll and check progress. Choose **Solve** for one puzzle or **Continue** to catch up in order. Drag the title bar to move the panel or double-click to reset it. Keep the event tab active and press **Esc** to stop.');
  const troubleshooting=faq.map(([q,a])=>fold(q,a)).join('\n\n');
  const validation=t(
    '本地模拟覆盖全部已支持关卡。第 20、21 关已在活动页核对完成后的地图变化和 Klei 奖励记录。其他关卡的实页验证程度不一。第 3 关会在全图查找散落的蛋，第 5 关会检查每扇门的开关状态。第 6 关会跳过已采完的矿，镐子重新出现时再拿取。第 12 关很难只凭静态地图判断完成状态。第 15 关需要确认合成结果。遇到异常时可手动完成一步再点「检测」。',
    'Local simulations cover all supported puzzles. We checked map changes and Klei rewards for days 20 and 21 on the live site. Live coverage varies for earlier days. Day 3 scans the whole map for loose eggs. Day 5 checks each door. Day 6 skips mined veins and picks up the tool when it reappears. Day 12 can be ambiguous on a still map, and day 15 depends on the crafted item. Try a manual step and scan again if needed.');
  const dev=t(
    '脚本中的 \`chapters\` 和 \`instructions\` 提供双语关卡与简要解法。核实奖励后，在 [rewards.json](site/rewards.json) 追加对应条目，将 Klei 官方 PNG 图标放进 [docs/rewards](docs/rewards/)，并在 [sources.json](docs/rewards/sources.json) 记录图片来源，在两份 README 的更新日志顶部记录新版本。用 Node.js 22 运行 \`node site/build.cjs --write\` 生成双语 README 和网站，\`node site/build.cjs --check\` 检查同步情况。推送到 `main` 后，GitHub Actions 会部署官网并同步图鉴，仅在脚本版本号升高且标签不存在时创建 Release。手动维护的内容包括更新日志和本地安装区块，其余 README 文案来自 [readme.cjs](site/readme.cjs) 和 [build.cjs](site/build.cjs)。',
    'Bilingual titles and short solutions come from \`chapters\` and \`instructions\`. Verify the reward, add it to [rewards.json](site/rewards.json), save the official Klei PNG in [docs/rewards](docs/rewards/), record its URL in [sources.json](docs/rewards/sources.json) and prepend release notes in both READMEs. With Node.js 22, run \`node site/build.cjs --write\` to generate both READMEs and the website. Use \`node site/build.cjs --check\` to check for drift. On pushes to `main`, GitHub Actions deploys the site, refreshes the guides and creates a release only for a higher script version with no existing tag. Edit release notes and local installation blocks in place. Other README copy lives in [readme.cjs](site/readme.cjs) and [build.cjs](site/build.cjs).');
  const test=t('安装 Chrome 和 \`playwright-core\` 后运行以下本地测试。','With Chrome and \`playwright-core\` installed, run these local tests.');
  const content=`<!-- Generated by site/build.cjs. Keep the changelog below when regenerating. -->
<p align="center">
  <a href="${url}"><img src="site/preview.jpg" alt="${title} · Finder’s Feast" width="100%"></a>
</p>
<h1 align="center">${title}</h1>
<p align="center">
  ${t('简体中文　·　<a href="README_EN.md">English</a>','<a href="README.md">简体中文</a>　·　English')}
</p>
<p align="center">
  <img src="docs/status-${lang}.svg" alt="${labels.map(l=>l.text).join(' · ')}">
</p>
<p align="center">
  ${t('《饥荒联机版》非官方自动解谜脚本。支持连续补关，也可以查图鉴手动解谜。','An unofficial Don’t Starve Together userscript. Solve a puzzle, catch up on missed days or play by hand with the guide.')}
</p>
<p align="center">
  <a href="${install}"><img alt="${installText}" src="docs/install-${lang}.svg" width="222"></a>
</p>
<p align="center">
  <a href="${url}">${t('官网','Website')}</a> · <a href="${game}">${t('活动页','Play')}</a> · <a href="#rewards">${t('奖励图鉴','Rewards')}</a> · <a href="${rewards}">${t('核对到账','Klei history')}</a>
</p>

## ${t('🚀 快速开始','🚀 Quick start')}

${t(`1. 安装并启用 [Tampermonkey（篡改猴）](${tm})。
2. **[安装或更新解谜助手](${install})**，在篡改猴中确认。
3. 打开[寻宝盛宴活动页](${game})并登录 Klei，刷新页面，在右下角点击 **检测**。`,
`1. Install and enable [Tampermonkey](${tm}).
2. **[Install or update the helper](${install})** and confirm in Tampermonkey.
3. Sign in to Klei on the [event page](${game}), refresh and select **Scan** at the bottom right.`)}

${offline}## ${t('🧭 功能与界面','🧭 Controls and preview')}

${controls}

<p align="center">
  <img src="docs/${lang}.png" alt="${t('中文解谜面板','English puzzle helper panel')}" width="342">
</p>

<a name="rewards"></a>
## ${t('🎁 关卡与奖励图鉴','🎁 Daily puzzles and rewards')}

${t(`已支持 **第 1–${n} 关**。点击关卡编号查看详细步骤，或在[官网搜索奖励](${url}#guide)。奖励图标来自 [Klei 交易记录](${rewards})，可在该页核对到账情况。`,
`**Days 1–${n}** are supported. Select a day for its walkthrough or [search by reward](${url}#guide). Reward icons come from [Klei’s transaction history](${rewards}), where you can verify delivery.`)}

| ${t('关卡与解法','Puzzle and solution')} | &nbsp;🎁&nbsp; | ${t('通关奖励','Reward')} |
|:---|:---:|:---|
${rows}

## ${t('📜 每日谜语与详细攻略','📜 Riddles and walkthroughs')}

${t('展开查看改写的谜面提示和操作细节。每关都附有 Klei 中英文原文。','Expand a day for a reworded clue and step-by-step advice. Each entry links to Klei’s original riddle in both languages.')}

${clues}

## ${t('常见问题','FAQ')}

${troubleshooting}

${fold(t('检测结果和地图不一致怎么办？','What if the scan does not match the map?'),validation)}

${fold(t('助手会保存哪些数据？','What does the helper store?'),t('面板位置、语言和更新检查结果保存在本地。检查版本时只请求 GitHub 上的公开脚本，不发送 Cookie、账号信息或进度，不执行下载的代码。助手不读取账号凭据或调用领奖接口。','Panel position, language and version checks are stored locally. Update checks request the public GitHub script without cookies, credentials or progress. The helper does not run the downloaded code, read account credentials or call reward endpoints.'))}

## ${t('更新日志','Changelog')}

${log.slice(0,3).join('\n\n')}

${log.length>3?fold(t('早期版本','Older versions'),log.slice(3).join('\n\n'))+'\n\n':''}[${t('查看 GitHub Releases','GitHub Releases')}](${repo}/releases)

---

${fold(t('维护与测试','Development and testing'),dev+'\n\n'+test+'\n\n\`\`\`sh\nnode tests/map.cjs\nnode tests/zoom.cjs\nnode tests/updates.cjs\n\`\`\`')}

${t('资料来源','Sources')}　[Klei](https://github.com/kleientertainment/FindersFeastLocale) · [Steam](https://steamcommunity.com/sharedfiles/filedetails/?id=3850873276)

<p align="center">${t('如果这份图鉴帮你找到了礼物，欢迎给项目点一颗 ⭐ Star。','If the guide helped you find a gift, consider starring the project ⭐')}　·　<a href="${repo}/issues">${t('反馈问题','Report an issue')}</a></p>
`;
  return {content,button:button(installText),badges:badges(labels)};
}
module.exports = readme;
