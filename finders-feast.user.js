// ==UserScript==
// @name         Finder's Feast · 解谜助手
// @name:zh-CN   寻宝盛宴 · 解谜助手
// @namespace    https://github.com/timepandaeric/dst-finders-feast
// @version      1.8.0
// @homepageURL  https://github.com/timepandaeric/dst-finders-feast
// @author       timepandaeric
// @description  Read the newest riddle and assist with the first 22 Finder's Feast puzzles.
// @description:zh-CN  读取最新卷轴，协助解第 1–22 关，核对通关提示。
// @match        https://findersfeast.klei.com/*
// @grant        none
// @noframes
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/timepandaeric/dst-finders-feast/main/finders-feast.user.js
// @downloadURL  https://raw.githubusercontent.com/timepandaeric/dst-finders-feast/main/finders-feast.user.js
// ==/UserScript==

(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  if (window.self !== window.top || find('#feast-navigator')) return;
  const version = '1.8.0';
  const installURL = 'https://raw.githubusercontent.com/timepandaeric/dst-finders-feast/main/finders-feast.user.js';

  // Bilingual clues use pairs of distinctive fragments from Klei's locale catalog.
  // Do not infer a level from the date or the number of objects on screen.
  const chapters = [
    null,
    ['沙滩木箱', 'Beach crates', /木板条.*沙滩|planks.*sand/i],
    ['浆果丛', 'Berry bushes', /球球.*十六|globes.*sixteen/i],
    ['高鸟蛋', 'Tallbird eggs', /地上.*妈妈|fragile.*glare/i],
    ['兔子洞', 'Rabbit holes', /长耳朵.*洞|carrots.*hole/i],
    ['姜饼屋', 'Gingerbread doors', /软糖.*三声|gumdrops.*knocks/i],
    ['金矿', 'Gold veins', /石头.*工具|stones.*tool/i],
    ['树桩里的蜘蛛', 'Spider in a log', /耸立.*横躺|tall.*sideways/i],
    ['雪球桶', 'Snowball buckets', /弹药.*圆球|ammunition.*round/i],
    ['猪人房', 'Pig houses', /木板房.*点亮|rickety.*lit/i],
    ['蜂窝', 'Beehives', /蜂窝.*两只|combs.*duo/i],
    ['鱼人', 'Merms', /鱼鳍.*站直|fins.*upright/i],
    ['猎犬', 'Hounds', /獠牙.*摇篮|fang.*lullaby/i],
    ['营火', 'Campfires', /烟熏.*点亮|smoke.*poke/i],
    ['蘑菇', 'Mushrooms', /菇.*一打|gills.*dozen/i],
    ['叫醒熊獾', 'Wake Bearger', /冬眠.*轰隆|hibernating.*beastie/i],
    ['小牛脱困', 'Rescue the calves', /平原.*小牛脱困|plains.*calves.*extracting/i],
    ['树精守卫', 'Treeguards', /针叶林.*绿色丛中|coniferous.*greens/i],
    ['沼泽气泡', 'Marsh bubbles', /泡泡.*沼泽.*透口气|bubbles.*marshes.*for air/i],
    ['引来乌鸦', 'Attract crows', /肚子.*乌鸦.*地上散|peckish.*murder.*ground/i],
    ['建造沙堡', 'Sandcastles', /工具.*堡垒.*融化|tools.*fortresses.*rain/i],
    ['寻找独眼巨鹿', 'Find Deerclops', /鹿角.*一只眼.*藏|antlers.*one eye.*hidden/i],
    ['沃尔夫冈的训练', 'Wolfgang’s workout', /壶铃.*实心球.*哑铃|bell,?\s+ball.*weights/i]
  ];

  const instructions = [
    null,
    ['反复敲击沙滩上的 11 个木箱。','Break all 11 crates on the beach.'],
    ['采摘分布在全图的 16 丛浆果。','Pick all 16 berry bushes across the map.'],
    ['一次拿一枚蛋，放进空巢，共 7 枚。','Return 7 eggs to empty nests, one at a time.'],
    ['让 9 只兔子缩回洞里。','Send 9 rabbits back into their holes.'],
    ['左上方 5 间姜饼屋，每扇门敲 3 下。','Knock three times on each of the 5 doors.'],
    ['用镐子开采 12 处矿，耐久耗尽后再取。','Mine 12 veins. Replace the pickaxe as needed.'],
    ['检查倒木，找到蜘蛛就停。','Search fallen logs until the spider appears.'],
    ['找齐 9 个装满雪球的木桶。','Find all 9 snowball buckets.'],
    ['点亮猪王附近的 7 间猪人房。','Light all 7 pig houses near the Pig King.'],
    ['调节 5 个大蜂窝，每处留 2 只蜜蜂。','Leave 2 bees beside each of the 5 large hives.'],
    ['调整 6 只鱼人的姿势，让它们站直。','Get all 6 Merms standing upright.'],
    ['只点睡着的 6 只猎犬。','Select only the 6 sleeping hounds.'],
    ['点燃 8 处营火。','Light all 8 campfires.'],
    ['收集 12 簇蘑菇，留意重叠处。','Gather 12 clusters, including the overlapping ones.'],
    ['收集 3 件道具，再使用科学机器。','Collect 3 items, then use the Science Machine.'],
    ['反复点击牛毛堆，右侧两处，左下角一处。','Tap the two fur piles on the right and one in the lower left until the calves appear.'],
    ['点击右上、左侧中部和右下的 3 只树精守卫。','Tap the 3 Treeguards at the top right, middle left and bottom right.'],
    ['点击上方沼泽的 8 处气泡和右下池塘的 1 处气泡，让鱼人浮出水面。','Tap 8 bubble clusters in the upper marsh and 1 in the lower-right pond to bring the Merms up for air.'],
    ['反复点击右侧、右下和左下的种子，直到每堆旁都有乌鸦落下。','Tap the seeds on the right, lower right and lower left until crows land beside each pile.'],
    ['拿起左上角的红色沙桶，从左到右点击海滩上的 5 处沙堆。','Pick up the red bucket at the top left, then tap the 5 sand piles along the beach from left to right.'],
    ['地图右侧中部，点击牛群旁桦树间露出的独眼。','Tap the eye peeking out between the birchnut trees beside the Beefalo on the middle right.'],
    ['点右上草地的壶铃、沼泽右缘的实心球，再点餐桌下方雪地边的哑铃。','Tap the kettlebell at the top right, the medicine ball at the right edge of the marsh and the dumbbell below the table.']
  ];

  // Left/top percentages measured on the completed 4000-unit board.
  // Map positions, not random element ids or the order of items in a screenshot.
  const landmarks = [
    '',
    '0.4,15.9 2.1,18.5 19.2,16.2 28.9,18.7 37.45,17.8 56.15,17.2 57.6,16.4 72.3,16.8 87.2,16.9 91,17.6 98.4,15.6',
    '95.4,22.8 68.2,25.7 20.2,26.7 94.1,33.3 31.1,34.3 85.1,35.7 56.7,35.9 3.1,49.4 81.5,56.2 2.2,60.3 62.8,63.1 38.1,74.8 15.7,86.3 88.4,87.5 83.3,92.2 33.8,92.6',
    '34.5,15.6 4.7,21.7 71.7,28.3 38.3,37.2 72.5,51.4 68.1,67.8 21.9,76.2',
    '14.9,20.6 51.3,23.6 15.6,27.7 34.8,35.9 32.6,44.4 87.7,45.5 13.4,55.1 70.2,56.7 48.3,62.1',
    '21.4,20.2 16.8,23.2 4.65,24 1,28 25,29.6',
    '18.8,17.6 56,25 74,30 93,33 20,39 22,40 72,59 75.5,61 74,62 90.6,70 10,82 38,82.4',
    '52,21 75,23 58,37 23,38 41,43 91,46.5 34,55 56,56 9,62 80,67.2 94,74 13.7,78 32,81.8 65,89 8,92',
    '13,22 9.1,27.4 27.8,38 6.5,45.6 30,62 5.4,71 75,71 56,93 88.6,97.4',
    '37.1,61.1 39.3,62.5 55.5,66 53.8,69.4 33.7,74.5 57,77.8 50,82',
    '4,42 30,54.4 65,59 68,75 23,91',
    '44.8,23.1 25.3,25.9 46.6,26.3 55.9,30.1 45.4,36.9 41.3,38.1',
    '94,27 77,35 92,37 12,42 92,68 7,76',
    '87,22.9 63.1,31.6 16.1,35.1 35.5,46 89,50 54,61 18,75 78,85.7',
    '10.6,21 57.2,21 51,21.8 57.3,21.9 80.4,25.1 40.6,43.9 90.1,47.1 61,56.6 11,63.6 93.4,75.5 13.3,79.3 65,90.6',
    '71,19.6 87,41 91.5,76.9 24,64 15,61',
    '88,57.3 90.61,59.1 1,85.6',
    '96,25 -2.7,53 93,83',
    '44.5,22.4 37.6,27.4 36.2,27.9 45.3,31.8 44.4,32.8 48.4,33.6 51.5,34.5 45.8,34.7 86.3,66',
    '77,59 91,83 32,87',
    '25,16.2 31.9,17 44.6,14.6 60.9,14.8 87.6,17.9',
    '93.5,54',
    '87,28 54.7,36.9 48,57.9'
  ].map(row => row ? row.split(' ').map(pair => pair.split(',').map(Number)) : []);

  // Visual evidence from cleared locations. A changed asset alone never awards progress.
  const cleared = {
    1: ['D71124E4'], 2: ['A3EB41CC'], 3: ['D3FE5E17'], 4: ['0AC3B47B'],
    6: ['5DFEFD12', '837FCF5C', '5935285F'], 8: ['5B8C9C2A'], 9: ['27E4923A'],
    11: ['A123E099'], 13: ['64FEC2E3'], 14: ['D08E961A'],
    20: ['C55B98EC','F8E73FDF','5AF75677']
  };
  const panel = () => find('#openmap .panel-background');
  const onScreen = node => !!node?.getClientRects().length &&
    getComputedStyle(node).visibility !== 'hidden' && getComputedStyle(node).opacity !== '0';
  const showing = id => onScreen(document.getElementById(id));
  const keyOf = el => (el.style.backgroundImage.match(/\/static\/([a-f\d]{8})/i)?.[1] || '').toUpperCase();
  function board() {
    const rect = panel()?.getBoundingClientRect();
    if (!rect?.width || !rect.height) return [];
    return Array.from(document.querySelectorAll('#openmap .dynamic-element'), el => {
      const r = el.getBoundingClientRect();
      const position = (prop, fallback) => el.style[prop].endsWith('%') ? parseFloat(el.style[prop]) : fallback;
      return {
        el, key: keyOf(el), x: position('left', (r.left - rect.left) * 100 / rect.width),
        y: position('top', (r.top - rect.top) * 100 / rect.height),
        w: r.width * 100 / rect.width, h: r.height * 100 / rect.height
      };
    }).filter(item => item.w && item.h && item.key);
  }
  const dist = (a, x, y) => Math.hypot(a.x - x, a.y - y);
  function locate(day, items) {
    const free = new Set(items);
    return landmarks[day].map(([x,y]) => {
      let best, radius = 0.44;
      for (const a of free) {
        const d = dist(a,x,y);
        if (d < radius) { best = a; radius = d; }
      }
      free.delete(best);
      return best;
    });
  }
  function bees(items, hives) {
    const counts = hives.map(() => 0);
    for (const bee of items.filter(a => a.el.classList.contains('floating-bee') || a.key === '8F19039C')) {
      let index = -1, limit = 6;
      hives.forEach((h,i) => {
        if (!h) return;
        const d = dist(bee,h.x + 1,h.y + 1);
        if (d < limit) { index = i; limit = d; }
      });
      if (index >= 0) counts[index]++;
    }
    return counts;
  }
  const furPile = 'E17848BF';
  const rescuedCalf = 'BE779703';
  const treeKeys = ['31F616EC','4F76BC72','31F616EC'];
  const isTree = (p,i) => p?.key === treeKeys[i];
  const isBubble = p => p?.key === '9C4351ED' || p?.key === '32A547B3';
  const isSeed = p => p?.key === '78440BC0';
  const isSand = p => p?.key === 'D4339709' || p?.key === '91B211EF';
  const isCastle = p => cleared[20].includes(p?.key);
  function castleSignal() {
    const slots = locate(20,board());
    if (!slots.every(p => isSand(p) || isCastle(p))) return say('请核对海滩','Check the beach');
    return say('沙堡已建 ','Castles built ') + slots.filter(isCastle).length + ' / 5';
  }
  const crowKeys = new Set(['A7CA0AB7','D7CEE284','D49076E1']);
  // Seeds stay visible when crows land. Only count birds close to that pile.
  const hasCrows = (seed,items) => isSeed(seed) &&
    items.some(p => crowKeys.has(p.key) && dist(p,seed.x,seed.y) < 5);
  function crowSignal() {
    const items = board();
    const count = locate(19,items).filter(seed => hasCrows(seed,items)).length;
    return say('乌鸦已到 ','Piles visited ') + count + ' / 3';
  }
  function bubbleSignal() {
    return say('识别到气泡 ','Bubbles visible ') + locate(18,board()).filter(isBubble).length + ' / 9';
  }
  function treeSignal() {
    const count = locate(17,board()).filter(isTree).length;
    return say('识别到树精 ','Located ') + count + ' / 3';
  }
  function calfProgress() {
    const slots = locate(16,board());
    if (!slots.every(p => p && [furPile,rescuedCalf].includes(p.key))) return say('请核对牛群','Check the herds');
    return say('小牛脱困 ','Calves free ') + slots.filter(p => p.key === rescuedCalf).length + ' / 3';
  }
  // The foreground birchnut tree overlaps the hidden face and stays after the move.
  const hiddenDeer = p => p?.key === '445EB89F' && dist(p,93.5,54) < 0.25;
  const foundDeer = items => items.some(p => p.key === '8723B19E' && dist(p,74.6,64.6) < 0.4);
  function deerSignal() {
    const items = board();
    if (foundDeer(items)) return say('巨鹿已现身','Deerclops found');
    return items.some(hiddenDeer) ? say('已定位独眼','Eye located') : say('请核对桦树林','Check the grove');
  }
  // Each picked-up weight leaves a distinct placeholder at its original position.
  const trainingGear = [
    ['4539ECB9','D5D6016F'], // kettlebell
    ['EECE4566','BB1A085C'], // medicine ball
    ['A15F74BA','3D8B535F']  // dumbbell
  ];
  function workout(items) {
    const slots = locate(22,items);
    const known = slots.every((p,i) => trainingGear[i].includes(p?.key));
    const collected = slots.filter((p,i) => p?.key === trainingGear[i][1]).length;
    const wolfgang = items.some(p => p.key === '20C6586C' && dist(p,66,30) < 0.3);
    return {slots, known, collected, wolfgang};
  }
  function workoutSignal() {
    const state = workout(board());
    if (state.wolfgang) return say('沃尔夫冈已现身','Wolfgang found');
    return state.known ? say('器材已收集 ','Collected ') + state.collected + ' / 3' :
      say('请核对器材','Check the gear');
  }
  function appearsSolved(day, items) {
    if (day === 22) return workout(items).wolfgang;
    if (day === 21) return foundDeer(items);
    const slots = locate(day, items);
    if (!slots.every(Boolean)) return false;
    if (day === 10) return bees(items, slots).every(n => n === 2);
    if (day === 15) return slots[4].key === '30639F07';
    if (day === 16) return slots.every(p => p.key === rescuedCalf);
    if (day === 19) return slots.every(seed => hasCrows(seed,items));
    if (day === 7) return items.some(a => a.key === 'C555A622');
    return !!cleared[day] && slots.every(a => cleared[day].includes(a.key));
  }
  const gift = () => showing('opengift');
  const tableGift = () => find('#openmap .dynamic-element[style*="B0CDD9BD"], #openmap .dynamic-element[style*="54D1BC1D"], #openmap .dynamic-element[style*="4C9E1D0C"]');
  const clueText = () => find('#scroll-line-container')?.textContent.replace(/\s+/g,' ').trim() || '';
  const identify = text => chapters.findIndex(c => c && c[2].test(text.replace(/\s+/g,' ')));
  const language = () => (find('#locale-select')?.value || document.documentElement.lang || navigator.language).toLowerCase();
  let chinese = /^(zh|cn|schinese)/.test(language());
  const say = (cn,en) => chinese ? cn : en;
  const title = n => n > 0 ? say('第 ' + n + ' 关 · ', 'Day ' + n + ' · ') + chapters[n][chinese ? 0 : 1] : say('未识别的卷轴','Unknown scroll');
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  let task, day = 0, passed = 0, evidence = '', lastClue = '', rewardSeen = false;
  const supported = chapters.length - 1;
  let pendingDay = 0;
  function check() {
    if (task?.signal.aborted) throw new DOMException('Stopped', 'AbortError');
  }
  async function waitFor(predicate, ms) {
    const until = performance.now() + ms;
    do {
      check();
      if (predicate()) return true;
      await sleep(65);
    } while (performance.now() < until);
    check();
    return !!predicate();
  }
  function requireThat(ok, zh, en) {
    if (!ok) throw new Error(say(zh,en));
  }
  function tap(item, fx = 0.5, fy = 0.53) {
    check();
    requireThat(item?.el.isConnected && panel() && !showing('openbook') && !gift(),
      '场景有变化，请关闭弹窗后重新检测。','Scene changed. Close any dialog and scan again.');
    const r = item.el.getBoundingClientRect();
    requireThat(r.width && r.height,'目标已不可见，请重新检测。','Target disappeared. Scan again.');
    // Non-interactive sprites sit above a single click surface. Recalculate even for offscreen sprites.
    panel().dispatchEvent(new MouseEvent('click', {
      view: window, bubbles: true, cancelable: true, button: 0, detail: 1,
      clientX: Math.round(r.left + fx*r.width), clientY: Math.round(r.top + fy*r.height)
    }));
  }

  async function turnScroll(button, before) {
    check();
    button.click();
    // Wait for the page text, not the transient disabled state of the arrow.
    if (!await waitFor(() => clueText() && clueText() !== before, 8500)) {
      day = pendingDay = 0;
      lastClue = evidence = '';
      throw new Error(say('翻页超时，未确认最新卷轴。请重新检测。','Scroll timed out. Scan again to confirm the newest riddle.'));
    }
    await sleep(360);
    check();
    return clueText();
  }
  async function newest() {
    requireThat(panel() && find('#scroll'), '等待地图和卷轴加载。', 'Wait for the map and scroll.');
    requireThat(!gift(), '请先查看并关闭现有礼盒。', 'Check and close the existing gift first.');
    const openedHere = !showing('openscroll');
    try {
      if (openedHere) {
        tap({el:find('#scroll')},0.65,0.65);
        requireThat(await waitFor(() => showing('openscroll') && clueText(), 8500),
          '卷轴未打开，请手动点桌面卷轴后再检测。','Open the scroll on the table and scan again.');
      }
      await sleep(240);
      let previous = '';
      for (let turn = 0; turn < 40; turn++) {
        check();
        const arrow = find('#arrow-right');
        const before = clueText();
        requireThat(arrow && before, '未读到卷轴或翻页按钮。','Missing scroll text or navigation.');
        if (!arrow.disabled) {
          await turnScroll(arrow,before);
          previous = before;
          continue;
        }
        // An unknown last page only gets a number if its immediate predecessor is known.
        const left = find('#arrow-left');
        if (!previous && identify(before) < 0 && left && !left.disabled) {
          previous = await turnScroll(left,before);
          const right = find('#arrow-right');
          requireThat(previous && right && !right.disabled,'无法核对卷轴顺序。','Cannot verify scroll order.');
          const restored = await turnScroll(right,previous);
          requireThat(restored === before && find('#arrow-right')?.disabled,
            '卷轴已变化，请重新检测。','Scroll changed. Scan again.');
        }
        return {text:before, previous};
      }
      throw new Error(say('翻页次数超限。','Scroll limit reached.'));
    } finally {
      if (openedHere && showing('openscroll')) find('#close-button')?.click();
    }
  }
  function readClue(text, previous = '') {
    lastClue = text;
    day = identify(lastClue);
    pendingDay = day < 0 && identify(previous) === supported ? supported + 1 : 0;
    if (pendingDay) passed = supported;
    if (day > 0) passed = Math.max(passed, day - 1);
    evidence = day > 0 && appearsSolved(day,board()) ? 'scene' : '';
    draw();
    note(lastClue);
  }
  function scanMessage() {
    if (day === 22 && evidence) return say(
      '沃尔夫冈已现身。请在 Klei 奖励记录中核对巨型姜饼猪屋。',
      'Wolfgang is here. Check your Klei history for the Giant Gingerbread Pig House.');
    if (day === 21 && evidence) return say(
      '独眼巨鹿已走出树林。请在 Klei 奖励记录中核对 Festive Mini Sign。',
      'Deerclops has left the grove. Check Klei history for the Festive Mini Sign.');
    if (day === 20 && evidence) return say(
      '5 座沙堡已建好。请在 Klei 奖励记录中核对线轴到账情况。',
      'All 5 sandcastles are built. Check your Klei history for the Spools reward.');
    if (day < 0) return pendingDay
      ? say('新卷轴已出现，解法尚未适配，已停止。','New scroll. Unsupported puzzle. Stopped.')
      : say('未识别最新谜语，无法确认关卡编号。','Unknown riddle. Day number unconfirmed.');
    if (day === supported && (evidence || passed >= day)) {
      return say('当前卷轴已到末页，暂未看到第 ' + (day + 1) + ' 关。更新后刷新活动页再检测。',
        'No scroll for day ' + (day + 1) + ' yet. Reload the event after the next update.');
    }
    if (day <= passed) return say('本页已确认通过。','Confirmed on this page.');
    return evidence ? say('地图呈现完成状态，请核对奖励。','Map looks solved. Check your rewards.') :
      say('已读取最新卷轴。','Newest scroll loaded.');
  }
  async function scan() {
    const {text,previous} = await newest();
    readClue(text,previous);
    if (day < 0) throw new Error(scanMessage());
  }

  // Collect transient pieces between two groups of permanent map features.
  // Empty nests and mined-out veins remain visible while loose items may disappear.
  function extras(items, previous, next, fixed) {
    const indices = d => locate(d,items).filter(Boolean).map(p => items.indexOf(p));
    const left = Math.max(-1,...indices(previous));
    const right = Math.min(items.length,...indices(next));
    if (left < 0 || right === items.length || left >= right) return [];
    return items.slice(left+1,right).filter(p => !fixed.includes(p) && p.w < 4 && p.h < 4);
  }
  function engine(n) {
    const initialGift = tableGift();
    const initial = board();
    const initialKeys = new Set(initial.map(p => p.key));
    const fixed = locate(n,initial);
    const newGift = () => gift() || (!initialGift && !!tableGift());
    let clicks = 0;
    const get = i => locate(n,board())[i];
    const done = i => {
      const p = get(i);
      return !p || !!cleared[n]?.includes(p.key);
    };
    const hit = async (p, label, x, y, pause = 335) => {
      check();
      if (newGift()) return;
      requireThat(clicks < 170 && !showing('openscroll'), '操作达到上限或卷轴已打开。','Action limit reached or scroll is open.');
      tap(p,x,y);
      clicks++;
      status(label + '  ·  ' + say('点击 ', 'Clicks ') + clicks);
      await waitFor(newGift,pause);
    };
    const label = (i) => title(n) + '  ' + (i+1) + '/' + fixed.length;
    async function loop(limit, visit) {
      for (let i = 0; i < limit; i++) {
        check();
        if (newGift()) break;
        await visit(i);
      }
    }
    async function knock(i) {
      // Mirror pairs of doors are offset from the roof ridge.
      const offset = [0.32,0.44,0.32,0.57,0.64][i];
      for (let j = 0; j < 3 && !newGift() && get(i); j++)
        await hit(get(i),label(i),offset,0.81,410);
    }
    async function eggs() {
      const loose = () => {
        const all = board();
        const outside = extras(all,2,4,locate(3,all));
        requireThat(outside.length <= 7 && new Set(outside.map(p => p.key)).size <= 1,
          '鸟蛋位置不明确，已暂停。','Ambiguous egg locations. Paused.');
        return outside;
      };
      const unfilled = () => locate(3,board()).filter(p => p && !cleared[3].includes(p.key));
      await loop(7,async i => {
        const nest = unfilled()[0];
        const eggs = loose();
        if (!nest) return;
        if (unfilled().length === eggs.length && eggs.length) {
          await hit(eggs[0],say('拾起高鸟蛋','Pick up egg'));
        } else {
          requireThat(unfilled().length === eggs.length + 1,
            '找不到对应的高鸟蛋，请手动放下一枚后重试。','Check for a held egg and place it before retrying.');
        }
        if (!newGift()) {
          const count = unfilled().length;
          await hit(unfilled()[0],label(i),0.5,0.55,550);
          requireThat(await waitFor(() => newGift() || unfilled().length < count,1400),
            '鸟巢状态未变化。','The nest did not change.');
        }
      });
    }
    async function mine() {
      let remaining = 0;
      async function equip() {
        const all = board();
        const candidates = extras(all,5,7,locate(6,all));
        const east = candidates.filter(p => p.x > 65);
        const pick = east.length === 1 ? east[0] : candidates.length === 1 ? candidates[0] : null;
        requireThat(pick,'无法唯一定位镐子，请检查地图右侧。','Cannot identify the pickaxe. Check the east side.');
        await hit(pick,say('拿取镐子','Collect pickaxe'),0.5,0.5,460);
        remaining = 15;
      }
      await loop(fixed.length,async i => {
        for (let k=0; k<11 && !done(i) && !newGift(); k++) {
          if (!remaining) await equip();
          if (done(i) || newGift()) break;
          await hit(get(i),label(i),0.5,0.6,310);
          remaining--;
        }
        requireThat(newGift() || done(i),'矿石没有继续变化，请核对镐子。','Vein unchanged. Check the pickaxe.');
      });
    }
    async function balance(i) {
      function count() {
        const all = board();
        return bees(all,locate(10,all))[i];
      }
      for (let k = 0; k < 12 && !newGift() && get(i); k++) {
        const before = count();
        if (before === 2) return;
        await hit(get(i),label(i),0.5,0.55,480);
        requireThat(await waitFor(() => newGift() || count() !== before,1250),
          '蜜蜂数量未变，请检查蜂窝。','Bee count unchanged. Check the hive.');
      }
      requireThat(newGift() || !get(i) || count() === 2,'蜂窝尚未平衡。','Hive still unbalanced.');
    }
    async function wake() {
      const machine = get(3);
      requireThat(machine?.key === '0B8A5FAC' && get(4),'找不到科学机器或熊獾。','Machine or Bearger missing.');
      const used = ['B6FD0BEC','5A92E710','D237BD0F'];
      for (let i = 0; i < 3; i++) {
        const item = get(i);
        if (item && item.key !== used[i]) await hit(item,label(i),0.5,0.5,500);
      }
      if (newGift()) return;
      const crafted = () => board().filter(p => !initialKeys.has(p.key) &&
        p.w < 5 && p.h < 5 && !used.includes(p.key) && p.el.id !== 'scroll');
      await hit(get(3),say('启动科学机器','Use Science Machine'),0.5,0.55,650);
      await waitFor(() => newGift() || crafted().length === 1,1500);
      if (newGift()) return;
      const result = crafted();
      requireThat(result.length === 1,'请手动点一下机器旁新出现的道具。','Select the new item by the machine manually.');
      await hit(result[0],title(n));
    }
    async function rescueCalves() {
      // The pile keeps the same image through multiple taps. Re-read after every tap
      // and stop as soon as it changes, even if a replacement sprite is unfamiliar.
      await loop(fixed.length,async i => {
        if (fixed[i]?.key !== furPile) return;
        for (let attempt=0; attempt<32 && !newGift(); attempt++) {
          const pile = get(i);
          if (pile?.key !== furPile) break;
          await hit(pile,label(i),0.5,0.6,250);
        }
        if (newGift()) return;
        requireThat(get(i)?.key !== furPile,
          '牛毛堆仍未变化，已暂停。请检查网络或手动点击后再试。',
          'The fur pile did not change. Check the connection or tap manually before retrying.');
        if (get(i)?.key === rescuedCalf) {
          ui('signal').textContent = calfProgress();
          note(label(i) + say(' · 小牛已出现',' · Calf revealed'));
        }
      });
    }
    async function treeguards() {
      requireThat(fixed.some(isTree), '未匹配到树精守卫，请核对地图或奖励记录。','No matching Treeguards. Check the map or Klei history.');
      await loop(fixed.length, async i => {
        const tree = get(i);
        if (!isTree(fixed[i],i) || !isTree(tree,i)) return;
        // The left sprite starts outside the board. Aim inside the trunk on the map side.
        await hit(tree,label(i),i === 1 ? 0.63 : 0.48,0.46,650);
      });
    }
    async function marshBubbles() {
      requireThat(fixed.some(isBubble),'未识别到气泡，请核对地图和奖励记录。','No bubbles recognized. Check the map and Klei history.');
      await loop(fixed.length, async i => {
        const target = get(i);
        if (!isBubble(fixed[i]) || !isBubble(target)) return;
        // Both bubble sprites have transparent space above the waterline.
        await hit(target,label(i),0.5,0.68,550);
        if (!newGift()) ui('signal').textContent = bubbleSignal();
      });
    }
    async function waitForMap() {
      const ready = () => newGift() || (panel() && getComputedStyle(panel()).pointerEvents !== 'none' &&
        getComputedStyle(document.body).pointerEvents !== 'none');
      requireThat(await waitFor(ready,10000),'地图响应超时，已暂停。','Map response timed out. Paused.');
    }
    async function collectGear() {
      await loop(trainingGear.length, async i => {
        await waitForMap();
        const state = workout(board());
        if (newGift() || state.wolfgang) return;
        requireThat(state.known,'未能核对全部器材，请等地图加载后再检测。','Could not verify all three gear locations. Scan again after the map loads.');
        if (state.slots[i].key === trainingGear[i][1]) return;
        // Aim at the solid left end of the dumbbell, not its thin handle.
        await hit(state.slots[i],label(i),i === 2 ? 0.23 : 0.5,i === 0 ? 0.68 : 0.5,400);
        requireThat(await waitFor(() => newGift() || get(i)?.key === trainingGear[i][1] ||
          workout(board()).wolfgang,4000),
          '器材状态未变化，已暂停。请检查网络后再试。','Gear unchanged. Check your connection and try again.');
        ui('signal').textContent = workoutSignal();
      });
    }
    async function attractCrows() {
      requireThat(fixed.every(isSeed),'未找到全部 3 堆种子，请等地图加载后重试。','Wait for all 3 seed piles to load and retry.');
      await loop(fixed.length, async i => {
        for (let attempt=0; ; attempt++) {
          await waitForMap();
          if (newGift()) return;
          const items = board();
          const seed = locate(n,items)[i];
          requireThat(isSeed(seed),'种子位置发生变化，请重新检测。','Seed pile changed. Scan again.');
          if (hasCrows(seed,items)) {
            ui('signal').textContent = crowSignal();
            return;
          }
          requireThat(attempt < 32,'未见乌鸦落下，已暂停。请检查地图和网络。','No crows landed. Check the map and connection.');
          await hit(seed,label(i),0.5,0.5,550);
        }
      });
    }
    async function sandcastles() {
      requireThat(fixed.every(Boolean),
        '未能核对全部 5 处海滩位置，请等待地图加载。','Wait for all 5 beach locations to load.');
      requireThat(fixed.some(isSand),'未发现可建造的沙堆，请核对海滩和奖励记录。','No matching sand piles. Check the beach and Klei history.');
      let pickedUp = false;
      async function bucket() {
        await waitForMap();
        if (newGift()) return;
        const tool = board().find(p => p.key === '0C32E5CF' && dist(p,11.2,15.6)<0.44);
        requireThat(tool,'未找到左上角的红色沙桶，已暂停。','Red bucket not found at the top left. Paused.');
        await hit(tool,say('拿起沙桶','Pick up the bucket'),0.65,0.55,600);
        pickedUp = true;
      }
      // The bucket remains on the beach even when equipped. On a partial board
      // try the next pile first, then pick up the tool once if there is no change.
      if (fixed.every(isSand)) await bucket();
      await loop(fixed.length,async i => {
        // Never click an unfamiliar castle design, or let it block other known piles.
        if (!isSand(fixed[i])) return;
        for (let attempt=0; attempt<2; attempt++) {
          await waitForMap();
          if (newGift()) return;
          const pile = get(i);
          if (isCastle(pile)) break;
          requireThat(isSand(pile),'沙堆发生变化，请重新检测。','Sand pile changed. Scan again.');
          await hit(pile,label(i),0.5,0.68,450);
          await waitForMap();
          if (newGift()) return;
          if (await waitFor(() => newGift() || isCastle(get(i)),2400)) break;
          const changed = get(i);
          if (changed && !isSand(changed)) break;
          requireThat(!pickedUp && isSand(get(i)),
            '沙堆未变成沙堡，请核对沙桶和网络后重试。','No castle appeared. Check the bucket and connection.');
          await bucket();
        }
        if (!newGift()) ui('signal').textContent = castleSignal();
      });
    }
    return async () => {
      requireThat(fixed.some(Boolean), '地图位置与已知布局不符，未点击。','No matching landmarks. Nothing clicked.');
      if (n === 21) {
        await waitForMap();
        const items = board();
        const eye = items.find(hiddenDeer);
        requireThat(eye && !foundDeer(items), '未能核对独眼巨鹿，已暂停。','Could not verify Deerclops. Paused.');
        // Hit the exposed eye once. Never fall back to the overlapping tree.
        await hit(eye,title(n),0.44,0.56,650);
        await waitForMap();
      }
      else if (n === 3) await eggs();
      else if (n === 6) await mine();
      else if (n === 15) await wake();
      else if (n === 16) await rescueCalves();
      else if (n === 17) await treeguards();
      else if (n === 18) await marshBubbles();
      else if (n === 19) await attractCrows();
      else if (n === 20) await sandcastles();
      else if (n === 22) await collectGear();
      else {
        await loop(fixed.length,async i => {
          if (done(i) || !fixed[i] || (n === 7 && board().some(a => a.key === 'C555A622'))) return;
          if (n === 5) return knock(i);
          if (n === 10) return balance(i);
          const times = n === 1 ? 12 : n === 11 ? 6 : 1;
          for (let k=0; k<times && !newGift() && !done(i); k++) {
            const p = get(i);
            if (n === 12 && p.key !== '92F59F5D') break;
            await hit(p,label(i),0.5,n === 9 ? 0.65 : 0.52);
          }
        });
        // A second pass is safe only for one-way actions with a known terminal image.
        if ([2,4,8,9,13,14].includes(n) && !newGift()) {
          await sleep(600);
          await loop(fixed.length,async i => {
            const current = get(i);
            if (current && current.el === fixed[i]?.el && !done(i)) await hit(current,label(i),0.52,0.58,540);
          });
        }
      }
      return clicks > 0 && await waitFor(newGift,2800);
    };
  }

  async function run(mode) {
    if (task) return;
    task = new AbortController();
    draw();
    try {
      status(say('正在读取最新卷轴…','Reading newest scroll…'));
      await scan();
      check();
      if (mode === 'scan') {
        status(scanMessage());
        return;
      }
      while (true) {
        check();
        if (day <= passed || evidence) {
          status(scanMessage());
          break;
        }
        if (showing('openscroll')) {
          find('#close-button')?.click();
          requireThat(await waitFor(() => !showing('openscroll'),1800),'请先关闭卷轴。','Close the scroll first.');
        }
        const n = day;
        note(title(n));
        const awarded = await engine(n)();
        check();
        if (awarded) {
          rewardSeen = true;
          passed = n;
          draw();
          note(title(n) + say(' · 新礼盒',' · New gift'));
          if (gift() || mode === 'one') {
            status(say('新礼盒已出现。请查看礼盒并核对到账记录。','New gift appeared. Check your Klei history.'));
            break;
          }
          await sleep(1000);
        }
        await scan();
        if (day === n) {
          status(awarded ? say('已看到新礼盒，暂无下一条卷轴。','New gift. No further scroll yet.') :
            [20,21,22].includes(n) && evidence ? scanMessage() :
            n === 16 && evidence ? say('3 只小牛已出现，未看到新礼盒，请核对奖励记录。','All 3 calves are visible. No new gift observed. Check Klei history.') :
            say('没有观察到新礼盒或下一卷。请核对地图和奖励记录。','No new gift or scroll. Check map and rewards.'));
          break;
        }
        requireThat(day === n+1, '卷轴顺序发生变化，请重新检测。','Unexpected scroll order. Scan again.');
        passed = n;
        note(title(n) + say(' · 卷轴推进',' · Scroll advanced'));
        if (mode === 'one') {
          status(say('已进入下一关。','The next scroll is available.'));
          break;
        }
      }
    } catch (error) {
      status(error.name === 'AbortError' ? say('已停止。','Stopped.') : error.message);
    } finally {
      task = null;
      draw();
      note(ui('message').textContent);
    }
  }
 
  const host = document.createElement('div');
  host.id = 'feast-navigator';
  host.style.cssText = 'all:initial;position:fixed;right:18px;bottom:18px;z-index:2147483646;color-scheme:dark;';
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = `
    <style>
      *{box-sizing:border-box}
      section{width:342px;overflow:auto;
        background:#102521f7;color:#f7f4e6;border:1px solid #97865e;border-radius:16px;
        box-shadow:0 14px 36px #071c1b45;font:14px/1.55 system-ui,"Microsoft YaHei",sans-serif;text-align:left;letter-spacing:0}
      header,nav,.row{display:flex;align-items:center;gap:7px}
      header{padding:12px 13px;background:#213d36;border-bottom:1px solid #ffffff14}
      #handle{flex:1;cursor:grab;white-space:nowrap;touch-action:none;user-select:none;font-size:15px;font-weight:700}
      #handle::before{content:'⠿';color:#e9c479;font-size:17px;margin-right:7px}
      main{padding:14px;container-type:inline-size}
      section.small{width:max-content}
      .small main,.small #language{display:none}
      h2{font-size:20px;line-height:1.35;color:#f7d78c;margin:0 0 6px}
      #guide{font-size:13px;margin:0 0 12px}
      #guide:empty{display:none}
      .row{justify-content:space-between;color:#c3d8ce;font-size:12px}
      #meter{display:flex;gap:3px;margin:10px 0 14px}
      #meter i{flex:1;background:#43554d;height:4px;border-radius:4px}
      #meter .past{background:#83c6a6}
      #meter .here{background:#ffd489}
      button{font-family:inherit;font-size:13px;font-weight:600;line-height:1.4;background:#355048;
        color:inherit;padding:9px 8px;cursor:pointer;border:0;border-radius:8px}
      button:enabled:hover{filter:brightness(1.19)}
      button:disabled{cursor:default;opacity:.5}
      button:focus-visible,summary:focus-visible,a:focus-visible{outline:2px solid #f4d692}
      header button{padding:5px 9px}
      nav{flex-wrap:wrap}
      nav button{flex:auto}
      #one{color:#222820;background:#f3d189}
      #stop:enabled{background:#963f35}
      #message{font-size:13px;min-height:44px;margin:12px 0;padding:10px 12px;background:#0a1916;border-radius:8px;overflow-wrap:anywhere}
      details,footer{font-size:12px;color:#cadaD1}
      summary{cursor:pointer;padding:4px 0}
      ol{padding-left:22px;margin:6px 0;max-height:152px;overflow:auto}
      #log{white-space:pre-line;overflow:auto;max-height:130px;overflow-wrap:anywhere}
      footer,#updates{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:5px}
      footer{border-top:1px solid #ffffff21;margin-top:10px;padding-top:10px}
      #checkUpdate{font-size:12px;padding:4px 7px}
      @container (max-width:305px){#hint{display:none}}
      #updates{font-size:12px;color:#c3d8ce;margin-top:8px;overflow-wrap:anywhere}
      #updates[hidden],#install[hidden]{display:none}
      #updates.available{border-radius:8px;background:#2b473f;padding:8px 10px;color:#ffdfa0}
      #install{background:#f3d189;color:#222820;padding:5px 9px;border-radius:6px;font-weight:700}
      .small #handle.available::after{content:' ↑';color:#f3d189}
      a{color:#f3d189;text-decoration:none}
      a:hover{text-decoration:underline}
    </style>
    <section>
      <header><div id="handle"></div><button id="language"></button><button id="fold" aria-expanded="true"></button></header>
      <main>
        <h2 id="heading"></h2><p id="guide"></p>
        <div class="row"><span id="progress"></span><span id="signal"></span></div>
        <div id="meter" aria-hidden="true"></div>
        <nav><button id="scan"></button><button id="one"></button><button id="all"></button><button id="stop"></button></nav>
        <p role="status" id="message"></p>
        <details><summary id="recent"></summary><div id="log"></div></details>
        <details><summary id="list"></summary><ol id="days"></ol></details>
        <div id="updates" role="status" hidden><span id="updateText"></span><a id="install" target="_blank" rel="noopener noreferrer" hidden></a></div>
        <footer><span><span id="hint"></span><span id="version"></span></span><button id="checkUpdate"></button><a id="records" href="https://accounts.klei.com/account/transactions" target="_blank" rel="noopener noreferrer"></a></footer>
      </main>
    </section>`;
  document.body.append(host);
  const ui = id => shadow.getElementById(id);
  const box = shadow.querySelector('section');
  const status = s => { ui('message').textContent = s; };
  // The check only reads metadata. Installation always goes through the fixed userscript link.
  const cacheKey = 'feast.navigator.update.' + version;
  const validVersion = value => typeof value === 'string' && /^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(value);
  function newer(remote) {
    const local = version.split('.').map(Number);
    const delta = remote.split('.').map((n,i) => Number(n) - local[i]);
    return delta.find(n => n !== 0) > 0;
  }
  let checking = false, latest = '', updateMessage = '';
  ui('install').href = installURL;
  function showUpdate() {
    const available = !!latest && newer(latest);
    const button = ui('checkUpdate');
    button.disabled = checking;
    button.textContent = checking ? say('检查中…','Checking…') : say('检查更新','Check updates');
    ui('handle').classList.toggle('available',available);
    ui('updates').classList.toggle('available',available);
    ui('updates').hidden = !available && !updateMessage;
    ui('install').hidden = !available;
    ui('install').textContent = say('立即更新 ↗','Update now ↗');
    const info = available ? say('发现新版 v','New version v') + latest : '';
    const message = updateMessage === 'error' ? say('检查失败，请稍后重试。','Check failed. Try again later.') :
      updateMessage === 'current' ? say('当前已是最新版本。','You’re up to date.') : '';
    ui('updateText').textContent = [info,message].filter(Boolean).join(' · ');
  }
  async function checkUpdate(manual) {
    if (checking) return;
    if (!manual) {
      try {
        const saved = JSON.parse(localStorage.getItem(cacheKey));
        const age = Date.now() - saved?.at;
        if (age >= 0 && age < 3600000 && validVersion(saved.latest)) {
          latest = saved.latest;
          showUpdate();
          return;
        }
      } catch {}
    }
    checking = true;
    updateMessage = '';
    showUpdate();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),12000);
    try {
      const response = await fetch(installURL,{
        cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal
      });
      if (!response.ok) throw Error('Update unavailable');
      const body = await response.text();
      const end = body.indexOf('// ==/UserScript==');
      if (end < 0) throw Error('Incomplete metadata');
      const header = body.slice(0,end);
      const remote = header.match(/^\/\/ @version[ \t]+(\S+)[ \t]*$/m)?.[1];
      if (!header.startsWith('// ==UserScript==') || !validVersion(remote) ||
          header.match(/^\/\/ @downloadURL[ \t]+(\S+)/m)?.[1] !== installURL) throw Error('Bad metadata');
      latest = remote;
      if (manual && !newer(latest)) updateMessage = 'current';
      try { localStorage.setItem(cacheKey,JSON.stringify({at:Date.now(),latest})); } catch {}
    } catch {
      if (manual) updateMessage = 'error';
    } finally {
      clearTimeout(timeout);
      checking = false;
      showUpdate();
    }
  }
  ui('checkUpdate').onclick = () => checkUpdate(true);
  const log = [];
  function note(message) {
    log.unshift(message);
    log.length = Math.min(log.length,20);
    ui('log').textContent = log.join('\n');
  }
  function draw() {
    const folded = box.classList.contains('small');
    // Visual completion is separate from account delivery.
    const mapDone = [20,21,22].includes(day) && evidence && passed < day;
    const progress = mapDone ? day : passed;
    const labels = {
      handle: say('寻宝盛宴','Finder’s Feast'), language:say('EN','中文'),
      fold: folded ? say('展开','Open') : say('收起','Hide'),
      scan:say('检测','Scan'), one:say('解当前关','Solve'), all:say('连续补关','Continue'),
      stop:say('停止','Stop'), recent:say('卷轴和操作记录','Riddle and activity'),
      list:say('关卡列表','Puzzles'), records:say('Klei 奖励记录 ↗','Klei history ↗'),
      hint:say('Esc 停止','Esc to stop') + ' · ', version:'v' + version,
      heading: pendingDay ? say('第 ' + pendingDay + ' 关 · 待适配','Day ' + pendingDay + ' · Pending') :
        day ? title(day) : say('等待读取卷轴','Waiting for scroll'),
      guide: day < 0 ? lastClue : day > 0 ? instructions[day][chinese ? 0 : 1] : '',
      progress:(mapDone ? say('地图完成 ','Map solved ') : say('已确认通过 ','Confirmed ')) + progress + ' / ' + supported,
      signal: day === 16 ? calfProgress() : rewardSeen && passed === day ? say('已见新礼盒','Gift seen') :
        day === 17 ? treeSignal() : day === 18 ? bubbleSignal() :
        day === 19 ? crowSignal() : day === 20 ? castleSignal() : day === 21 ? deerSignal() : day === 22 ? workoutSignal() :
        evidence ? say('地图疑似已完成','Looks solved') : say('按卷轴进度','Scroll progress')
    };
    for (const [id,text] of Object.entries(labels)) ui(id).textContent = text;
    showUpdate();
    for (const id of ['scan','all','one']) ui(id).disabled = !!task;
    ui('stop').disabled = !task;
    ui('handle').title = say('拖动面板，双击复位','Drag to move, double-click to reset');
    ui('fold').setAttribute('aria-expanded',String(!folded));
    ui('meter').replaceChildren();
    ui('days').replaceChildren();
    for (let i=1; i<chapters.length; i++) {
      const bar = document.createElement('i');
      bar.className = i <= progress ? 'past' : i === day ? 'here' : '';
      ui('meter').append(bar);
      const entry = document.createElement('li');
      entry.textContent = chapters[i][chinese ? 0 : 1] + (i <= progress ? ' ✓' : i === day ? ' ◀' : '');
      ui('days').append(entry);
    }
  }
  const positionKey = 'feast.navigator.ui.1';
  let drag, position, scale = 1;
  const viewWidth = () => document.documentElement.clientWidth || innerWidth;
  const viewHeight = () => document.compatMode === 'CSS1Compat' ? document.documentElement.clientHeight : innerHeight;
  // Zoom only the shadow content. The host and pointer events stay in viewport coordinates.
  function fitPanel() {
    const windowRatio = innerWidth / (window.outerWidth || innerWidth);
    scale = Math.min(4, Math.max(1, windowRatio, 1 / (window.devicePixelRatio || 1)));
    box.style.zoom = String(scale);
    box.style.maxWidth = Math.max(1, viewWidth() / scale - 16) + 'px';
    box.style.maxHeight = Math.max(1, viewHeight() / scale - 16) + 'px';
    place();
  }
  function place() {
    const r = host.getBoundingClientRect();
    const margin = 6 * scale;
    const bound = (v,max) => Math.max(margin,Math.min(v * scale,max-margin));
    host.style.right = bound(position?.right ?? 18,viewWidth()-r.width) + 'px';
    host.style.bottom = bound(position?.bottom ?? 18,viewHeight()-r.height) + 'px';
  }
  function save() {
    try { localStorage.setItem(positionKey,JSON.stringify({position,chinese})); } catch {}
  }
  try {
    const state = JSON.parse(localStorage.getItem(positionKey));
    if (typeof state?.chinese === 'boolean') chinese = state.chinese;
    if (Number.isFinite(state?.position?.right) && Number.isFinite(state.position.bottom)) position = state.position;
  } catch {}
  const grip = ui('handle');
  grip.onpointerdown = e => {
    if (e.button || !e.isPrimary) return;
    const r = host.getBoundingClientRect();
    drag = {id:e.pointerId,x:e.clientX+viewWidth()-r.right,y:e.clientY+viewHeight()-r.bottom};
    grip.setPointerCapture(e.pointerId);
  };
  grip.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    position = {right:(drag.x-e.clientX)/scale,bottom:(drag.y-e.clientY)/scale};
    place();
  };
  grip.onlostpointercapture = () => {
    drag = null;
    position = {right:parseFloat(host.style.right)/scale,bottom:parseFloat(host.style.bottom)/scale};
    save();
  };
  grip.ondblclick = () => { position = null; place(); save(); };
  fitPanel();
  new ResizeObserver(place).observe(host);
  window.addEventListener('resize',fitPanel);
  for (const event of ['pointerdown','mousedown','click','dblclick','touchstart','wheel'])
    host.addEventListener(event,e => e.stopPropagation());
  ui('fold').onclick = () => { box.classList.toggle('small'); draw(); fitPanel(); };
  ui('language').onclick = () => {
    chinese = !chinese; save(); draw();
    if (!task) status(day ? scanMessage() : say('点击检测读取卷轴。','Scan to read the riddle.'));
  };
  for (const mode of ['scan','one','all']) ui(mode).onclick = () => run(mode);
  ui('stop').onclick = () => task?.abort();
  window.addEventListener('keydown',e => {
    if (e.key === 'Escape' && task) { e.stopImmediatePropagation(); task.abort(); }
  },true);
  draw();
  status(say('点击检测，或直接解当前关。','Scan the scroll or solve the current puzzle.'));
  // Passive startup: never click puzzle pieces or open dialogs without a user action.
  const observe = () => {
    if (task || !showing('openscroll') || !find('#arrow-right')?.disabled || !clueText()) return;
    const text = clueText();
    if (text === lastClue) return;
    readClue(text);
    status(scanMessage());
  };
  let timer;
  const watch = new MutationObserver(changes => {
    if (timer || !changes.some(c => c.target === document.body || c.target.parentElement?.closest('#openscroll') || c.target.id === 'openscroll')) return;
    timer = setTimeout(() => { timer = null; observe(); },300);
  });
  watch.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','style']});
  observe();
  if (location.hostname === 'findersfeast.klei.com') checkUpdate(false);
})();
