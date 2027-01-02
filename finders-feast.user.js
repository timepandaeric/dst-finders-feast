// ==UserScript==
// @name         Finder's Feast · 解谜助手
// @name:zh-CN   寻宝盛宴 · 解谜助手
// @namespace    https://github.com/timepandaeric/dst-finders-feast
// @version      1.17.3
// @homepageURL  https://github.com/timepandaeric/dst-finders-feast
// @author       timepandaeric
// @description  Read the newest riddle and assist with all 31 Finder's Feast puzzles.
// @description:zh-CN  读取最新卷轴，协助解第 1–31 关，核对通关提示。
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
  const version = '1.17.3';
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
    ['沃尔夫冈的训练', 'Wolfgang’s workout', /壶铃.*实心球.*哑铃|bell,?\s+ball.*weights/i],
    ['薇洛的火把', 'Willow’s torches', /木棒.*更亮.*火苗|standing sticks.*brighter.*flicking/i],
    ['追踪野鹅', 'Wild goose chase', /野鹅.*换地方.*六回|wildest.*chases.*six findings/i],
    ['褐色树丛里的幽灵', 'Ghost in the grove', /刀斧.*褐色树丛.*幽灵|hatchet.*brown copse.*apparition/i],
    ['组装 WX-78', 'Reassemble WX-78', /说明书.*从底到顶.*两只手|instructional discovery.*bottom to top.*interchangeable hands/i],
    ['韦斯的气球', 'Wes’s balloons', /泄了气.*透透气.*充太满|feeling deflated.*some air.*overfill/i],
    ['蜘蛛女王', 'Spider Queen', /女王陛下.*一打孩子.*本尊|monarch.*children a dozen.*select her location/i],
    ['喂饱沃比', 'Feed Woby', /吓人的零嘴.*怪物大餐.*长得好大|scary snacks.*feed her.*monstrous lunch/i],
    ['旺达的怀表', 'Wanda’s watches', /有张脸.*齿轮.*备好工具|face with some hands.*full of gears.*have tools/i],
    ['拜访冒险家', 'Visit the survivors', /最后一位冒险家.*串个门.*节日季|final survivor.*quick visit to all.*season is won/i]
  ];

  const instructions = [
    null,
    ['反复敲击沙滩上的 11 个木箱。','Break all 11 crates on the beach.'],
    ['采摘分布在全图的 16 丛浆果。','Pick all 16 berry bushes across the map.'],
    ['一次拿一枚蛋，放进空巢，共 7 枚。','Return 7 eggs to empty nests, one at a time.'],
    ['让 9 只兔子缩回洞里。','Send 9 rabbits back into their holes.'],
    ['左上方有 5 间姜饼屋。每扇关着的门敲 3 下，别漏掉最左边的窄屋。','Knock three times on each closed door in the upper left. Include the narrow house on the far left.'],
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
    ['点右上草地的壶铃、沼泽右缘的实心球，再点餐桌下方雪地边的哑铃。','Tap the kettlebell at the top right, the medicine ball at the right edge of the marsh and the dumbbell below the table.'],
    ['点燃 5 支火把。每点一支前，先拿右下方猎犬旁的打火机。','Light all 5 torches. Pick up the lighter by the lower-right hound before each one.'],
    ['从沃尔夫冈上方的小路开始。找到野鹅 6 次后，如果卷轴没变、野鹅又换了位置，就继续追。','Start on the trail above Wolfgang. After 6 finds, keep following the Weregoose if it moves again and the riddle is unchanged.'],
    ['先拿左侧猎犬旁的斧头，再砍左上角的褐色树。每棵树用一把斧头，共 6 棵。','Pick up the axe near the hounds on the left. Chop the 6 brown trees at the upper left, using a fresh axe for each one.'],
    ['从下往上组装 WX-78。先找双腿，最后找头部，两只手的顺序可以互换。','Assemble WX-78 from the bottom up. Start with the legs and finish with the head. Either hand can go first.'],
    ['给地上的 11 个气球充气。每个需要的次数不同，气球一飘起来就停手。','Inflate all 11 balloons on the ground. Each takes a different number of taps. Stop when it floats.'],
    ['点击地图右侧的蜘蛛巢。凑齐 11 只小蜘蛛后，再点蜘蛛女王。每个巢最多出 4 只。','Tap the dens on the right until you see 11 small spiders, then tap the Spider Queen. Each den holds up to 4.'],
    ['先点下方雪地里背着绿背包的沃比，再找齐 4 块怪物肉和 2 块怪物肉干。','Tap Woby, the dog with the green pack in the southern snow. Then tap all 4 pieces of Monster Meat and both pieces of Monster Jerky.'],
    ['从右侧小牛下方的工具包开始。每拿一次工具，修一块金色怀表，共 5 块。','Start with the tool roll below the calves on the right. Pick up the tools before repairing each of the 5 golden watches.'],
    ['拜访 5 处营火旁的 9 名冒险家。先点左上雪地的温蒂，再找其余 4 处营火旁的两人组。','Visit 9 survivors at 5 campfires. Start with Wendy in the upper-left snow, then find the 4 pairs at the other camps.']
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
    '44.8,23.1 25.3,25.9 46.6,26.1 55.9,30.1 45.4,36.9 41.3,38.1',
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
    '87,28 54.7,36.9 48,57.9',
    '59,22.7 7.3,30.3 12,33 34,66.7 59,71',
    '61.1,18.2',
    '10.9,17.1 13.2,16.8 9.3,15.8 12.5,15.9 14.1,16.4 17.3,16.6',
    '59,41 38,25.2 92.7,64.6 73,25.6 91.5,24.8',
    '61,16.9 97,30 9.6,34.7 28,47 91.2,51.8 29,75.8 59,84 57.3,85 86,85.4 20,90 72,91.4',
    '67.6,43 74.1,38.5 77,38 80,37 76.6,43',
    '48,85.4 41.9,86.6 76,80 67.3,55.9 80.4,26 7,29 18,37',
    '92.3,62.7 80,92 94.4,23.9 41.6,30.7 10.1,80.4',
    '18,32.9 61,31.1 66,30 86.3,49.3 88.4,47.6 52,59.5 54.5,58 75.7,83.9 80,83'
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
  function locate(day, items, tolerance = 0.44) {
    // A repaint can leave an unrelated layer at exactly the same landmark.
    const free = new Set(day === 11 ? items.filter(knownMerm) :
      day === 12 ? items.filter(p => p.key === '92F59F5D') : items);
    return landmarks[day].map(([x,y]) => {
      let best, radius = tolerance;
      for (const a of free) {
        const d = dist(a,x,y);
        if (d < radius) { best = a; radius = d; }
      }
      free.delete(best);
      return best;
    });
  }
  function hiveState(items = board()) {
    const hives = locate(10,items);
    const known = hives.every(h => h?.key === 'C79C01B0' || h?.key === 'D7ACB8A2');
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
    return {hives, counts, known};
  }
  function hiveSignal(state = hiveState()) {
    return state.known ? say('蜜蜂 ','Bees ') + state.counts.join(' · ') : say('请核对蜂窝','Check hives');
  }
  const spiderKeys = ['EFB307BA','EFB307BA','99F34074','12F29027','12FFD228'];
  // Exclude the surrounding scenery and the day 7 spider elsewhere on the map.
  const spiderScenery = new Set(['A3EB41CC','D3FE5E17','0AC3B47B','D22D0024','4F1899C4',
    '92F59F5D','64FEC2E3','5A92E710','57D1977B']);
  function spiderState(items = board()) {
    const slots = locate(28,items.filter(p => spiderKeys.includes(p.key)));
    const known = slots.every((p,i) => p?.key === spiderKeys[i]);
    const children = items.filter(p => p.x > 63 && p.x < 90 && p.y > 32 && p.y < 53 &&
      !spiderKeys.includes(p.key) && !spiderScenery.has(p.key) && onScreen(p.el));
    return {slots,known,count:children.length};
  }
  function spiderSignal(state = spiderState()) {
    return state.known ? say('小蜘蛛 ','Spiders ') + state.count + ' / 11' : say('请核对蜘蛛巢和女王','Check dens and queen');
  }
  const smallWoby = '15480BA5';
  const monsterFood = new Set(['AD04C3A6','A9CE6348']);
  function wobyState(items = board()) {
    const visible = items.filter(p => (p.key === smallWoby || monsterFood.has(p.key)) && onScreen(p.el));
    const [dog, ...food] = locate(29,visible);
    const snacks = food.map(p => monsterFood.has(p?.key) ? p : null);
    return {dog:dog?.key === smallWoby ? dog : null, snacks, remaining:snacks.filter(Boolean).length};
  }
  function wobySignal(state = wobyState()) {
    return state.remaining ? say('剩余食物 ','Food left ') + state.remaining + ' / 6' :
      say('未发现剩余食物','No food in sight');
  }
  function watchState(items = board()) {
    // The two western watches can be several map units from their usual spots.
    // Widen the search only for the exact golden watch image.
    const slots = locate(30,items.filter(p => p.key === 'EBA6F4CF' && onScreen(p.el)),14);
    const tools = items.find(p => p.key === 'D0748585' && onScreen(p.el));
    return {tools,slots,remaining:slots.filter(Boolean).length};
  }
  function watchSignal(state = watchState()) {
    return state.remaining ? say('待修怀表 ','Watches left ') + state.remaining + ' / 5' :
      say('未发现待修怀表','No broken watches in sight');
  }
  // Match the survivor at the original camp, even if the same sprite appears
  // at the feast table. Aim at faces, away from the fires and companions.
  const survivors = [
    ['C4917051',0.50,0.38], // Wendy
    ['4B028F0F',0.58,0.49], ['20C6586C',0.50,0.40], // Walter, Wolfgang
    ['6EF4E1FD',0.50,0.34], ['57D1977B',0.50,0.36], // Webber, WX-78
    ['7D2A2130',0.48,0.46], ['0D41C80C',0.44,0.40], // Woodie, Wes
    ['484A16D0',0.50,0.52], ['092A5404',0.50,0.40] // Wanda, Willow
  ];
  function atCamp(items = board()) {
    return survivors.map(([key],i) => items.find(p =>
      p.key === key && dist(p,...landmarks[31][i]) < 0.44 && onScreen(p.el)));
  }
  function campSignal() {
    return say('营火旁的冒险家 ','At camp ') + atCamp().filter(Boolean).length + ' / ' + survivors.length;
  }
  const proneMerm = 'F4B92939';
  const seatedMerm = '886D26E1';
  const standing = p => cleared[11].includes(p?.key);
  const knownMerm = p => p?.key === proneMerm || p?.key === seatedMerm || standing(p);
  function mermSignal(slots = locate(11,board())) {
    if (!slots.every(knownMerm)) return say('请核对鱼人','Check Merms');
    return say('已站直 ','Upright ') + slots.filter(standing).length + ' / ' + slots.length;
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
  // Only these three images show unlit torches. A changed image alone
  // cannot prove that the puzzle is finished or a gift was awarded.
  const unlitTorch = p => ['3C63ECD8','F0D719FD','3E547FD1'].includes(p?.key);
  function torchState(items = board()) {
    const lighter = items.find(p => p.key === '5D4BE881' && dist(p,96.5,66.8) < 0.35);
    const slots = locate(23,items.filter(unlitTorch));
    return {lighter, slots, remaining:slots.filter(Boolean).length};
  }
  function torchSignal(state = torchState()) {
    return state.remaining ? say('待点火把 ','Unlit torches ') + state.remaining + ' / 5' :
      say('未发现待点火把','No unlit torches found');
  }
  // The legs and hands have transparent centres. Aim at the exposed metal.
  const wxParts = [
    ['39DEE0C7',[0.27,0.32],[0.76,0.35]], // legs
    ['9E992277',[0.50,0.53],[0.55,0.40]], // chassis
    ['202C3189',[0.67,0.35],[0.61,0.28]], // hand by the lower marsh
    ['E34E617E',[0.24,0.38],[0.32,0.48]], // hand above the nest
    ['5C521DEA',[0.43,0.45],[0.31,0.52]]  // face among the hounds
  ];
  function wxSlots(items = board()) {
    return landmarks[26].map(([x,y],i) =>
      items.find(p => p.key === wxParts[i][0] && dist(p,x,y) < 0.3));
  }
  function wxSignal(slots = wxSlots()) {
    const left = slots.filter(Boolean).length;
    return left ? say('散落零件 ','Loose parts ') + left + ' / 5' :
      say('未发现散落零件','No loose parts found');
  }
  function groveState(items = board()) {
    // The first two trees obscure the ones behind them. Ignore stumps and scenery.
    const trees = locate(25,items.filter(p => p.key === '7556D61F'));
    const axes = items.filter(p => p.key === '3F54EECD');
    if (!axes.length) {
      const matches = items.filter(p => Math.abs(p.w-2.8625)<0.01 && Math.abs(p.h-0.975)<0.01);
      if (matches.length === 1) axes.push(matches[0]);
    }
    return {trees, axe:axes[0], remaining:trees.filter(Boolean).length};
  }
  function groveSignal(state = groveState()) {
    return state.remaining ? say('待砍褐色树 ','Brown trees left ') + state.remaining + ' / 6' :
      say('未发现待砍的树','No standing brown trees found');
  }
  function goose(items = board()) {
    // Only the first spot is fixed. A repaint may replace the sprite entirely.
    const known = items.filter(p => (p.key === 'E65B8A7B' || p.key === '0DFA9B9C') && onScreen(p.el));
    const candidates = known.length ? known :
      items.filter(p => Math.abs(p.w - 4.6625) < 0.01 && Math.abs(p.h - 3.6875) < 0.01 && onScreen(p.el));
    return candidates.length === 1 ? candidates[0] : null;
  }
  async function goosePoint(target, retry) {
    // The image box travels with the bird, but its head moves inside that box.
    const [head,body] = target.key === '0DFA9B9C' ? [[0.715,0.24],[0.65,0.73]] :
      [[0.51,0.26],[0.51,0.71]];
    return solidPoint(target,retry ? body : head);
  }
  async function spriteMask(target) {
    const src = target.el.style.backgroundImage.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
    if (!src || new URL(src,location.href).origin !== location.origin) return null;
    const image = new Image();
    image.src = src;
    if (!await waitFor(() => image.complete,2000) || !image.naturalWidth) return null;
    // Sample a small alpha mask. Prefer a solid neighbourhood so that rounding
    // the click to a whole screen pixel at low zoom still hits the sprite.
    const canvas = document.createElement('canvas');
    const w = canvas.width = 94, h = canvas.height = 74;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    try {
      ctx.drawImage(image,0,0,w,h);
      return {w,h,pixels:ctx.getImageData(0,0,w,h).data};
    } catch { return null; }
  }
  async function solidPoint(target,aim) {
    const mask = await spriteMask(target);
    if (!mask) return aim;
    const {w,h,pixels} = mask;
    let best = aim, score = -Infinity;
    for (let y=3; y<h-3; y++) for (let x=3; x<w-3; x++) {
      const i = y*w+x;
      if (pixels[i*4+3] < 220) continue;
      let solid = 0;
      for (let dy=-3; dy<=3; dy++) for (let dx=-3; dx<=3; dx++) {
        if (pixels[(i+dy*w+dx)*4+3] > 200) solid++;
      }
      const fx = (x+0.5)/w, fy = (y+0.5)/h;
      const rank = solid - 24*Math.hypot(fx-aim[0],fy-aim[1]);
      if (rank > score) { score = rank; best = [fx,fy]; }
    }
    return best;
  }
  const raisedBalloon = 'D650719A', balloonShadow = 'A8199B7D';
  function balloonSlots(items = board()) {
    // The floating sprite, shadow and previous frame can share a landmark.
    // Prefer the raised balloon regardless of insertion order.
    const visible = items.filter(p => (p.key === '62B605D0' || p.key === raisedBalloon ||
      (Math.abs(p.w-2.3)<0.01 && Math.abs(p.h-5.2375)<0.01)) && onScreen(p.el));
    const raised = locate(27,visible.filter(p => p.key === raisedBalloon));
    const others = locate(27,visible.filter(p => p.key !== balloonShadow && p.key !== raisedBalloon));
    return raised.map((p,i) => p || others[i]);
  }
  // Only the bottom of the deflated sprite contains rubber. Keep alternate
  // hits inside it even when the browser rounds to whole screen pixels.
  const balloonPoints = new Map([
    [raisedBalloon,null],
    ['62B605D0',[[0.5,0.90],[0.4,0.92],[0.6,0.90],[0.5,0.86],[0.5,0.935]]]
  ]);
  async function balloonTargets(p) {
    if (balloonPoints.has(p.key)) return balloonPoints.get(p.key);
    const mask = await spriteMask(p);
    if (!mask) return undefined;
    // Ignore the thin string and the ground shadow. Only a broad balloon
    // body in the lower half is safe to inflate. Never tap a raised balloon.
    const {w,h,pixels} = mask;
    let mass=0, moment=0;
    const rows = [];
    for (let y=0; y<h*0.94; y++) {
      let run=0, width=0, centre=0;
      for (let x=0; x<w; x++) {
        run = pixels[(y*w+x)*4+3]>200 ? run+1 : 0;
        if (run > width) { width=run; centre=x+1-run/2; }
      }
      if (width < w*0.2) continue;
      mass += width;
      moment += y*width;
      rows.push({y,centre,width});
    }
    if (!mass) return undefined;
    const mean = moment/mass;
    const nearest = y => rows.reduce((a,b) => Math.abs(a.y-y) <= Math.abs(b.y-y) ? a : b);
    const body = nearest(mean);
    const point = (row,offset=0) => [(row.centre+offset*row.width)/w,(row.y+0.5)/h];
    const targets = body.y < h*0.5 ? null : [
      point(body),point(body,-0.16),point(body,0.16),
      point(nearest(mean-h*0.04)),point(nearest(mean+h*0.04))
    ];
    balloonPoints.set(p.key,targets);
    return targets;
  }
  function balloonSignal(slots = balloonSlots()) {
    if (slots.some(p => p && !balloonPoints.has(p.key))) return say('气球状态待核对','Checking balloon states');
    const ground = slots.filter(p => p && balloonPoints.get(p.key)).length;
    return slots.some(Boolean) ? say('地面气球 ','Grounded balloons ') + ground + ' / 11' :
      say('未发现气球','No balloons found');
  }
  // A dropped egg can be reinserted after every other sprite on the map.
  // Nests are fixed, but a loose egg can be anywhere, including over another object.
  const emptyNest = p => p?.key === '8583FA9A';
  const fullNest = p => cleared[3].includes(p?.key);
  function eggState(items = board()) {
    const nests = locate(3,items.filter(p => emptyNest(p) || fullNest(p)));
    const loose = items.filter(p => p.key === 'B95A3769');
    const empty = nests.filter(emptyNest).length;
    const held = empty === loose.length + 1;
    const known = nests.every(Boolean) && (empty === loose.length || held);
    return {nests, loose, empty, held, known};
  }
  function eggSignal() {
    const state = eggState();
    if (!state.known) return say('请核对鸟巢','Check nests');
    return (state.held ? say('手上有蛋 · ','Holding egg · ') : say('已归巢 ','Nested ')) +
      (state.nests.length - state.empty) + ' / ' + state.nests.length;
  }
  // Match each house to its own pair of closed/open images. The two candy
  // cane houses share artwork, so positions still matter. Aim at the panel,
  // then the doorknob if the first three knocks did not open the door.
  const doors = [
    {closed:'47D8181A', open:'5BA8861A', panel:[0.31,0.76], knob:[0.345,0.80]},
    {closed:'126B0595', open:'91D71017', panel:[0.36,0.76], knob:[0.39,0.79]},
    {closed:'47D8181A', open:'5BA8861A', panel:[0.31,0.76], knob:[0.345,0.80]},
    {closed:'1DAADB20', open:'D16C5185', panel:[0.60,0.70], knob:[0.55,0.77]},
    {closed:'E3F1BFFA', open:'33EC4C79', panel:[0.64,0.76], knob:[0.68,0.79]}
  ];
  const doorOpen = (p,i) => p?.key === doors[i].open;
  const doorKnown = (p,i) => doorOpen(p,i) || p?.key === doors[i].closed;
  function doorSignal() {
    const slots = locate(5,board());
    if (!slots.every(doorKnown)) return say('请核对姜饼屋','Check houses');
    return say('已开门 ','Doors open ') + slots.filter(doorOpen).length + ' / ' + doors.length;
  }
  const isVein = p => ['3B46838A','E9B5E512','BF417195'].includes(p?.key);
  const mined = p => cleared[6].includes(p?.key);
  const knownVein = p => isVein(p) || mined(p);
  const pickaxe = items => items.find(p => p.key === '07F3DD65' && dist(p,94,42)<0.44);
  function mineSignal(slots = locate(6,board())) {
    if (!slots.every(knownVein)) return say('请核对金矿','Check veins');
    return say('已采完 ','Mined ') + slots.filter(mined).length + ' / ' + slots.length;
  }
  function appearsSolved(day, items) {
    if (day === 3) return eggState(items).nests.every(fullNest);
    if (day === 10) {
      const state = hiveState(items);
      return state.known && state.counts.every(n => n === 2);
    }
    if (day === 22) return workout(items).wolfgang;
    if (day === 21) return foundDeer(items);
    const slots = locate(day, items);
    if (!slots.every(Boolean)) return false;
    if (day === 5) return slots.every(doorOpen);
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
    requireThat(!gift(), '请等现有礼盒动画结束。', 'Wait for the current gift animation to finish.');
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
    if (day === 31 && passed === 31) return say(
      '已完成全部 31 关。请在 Klei 奖励记录中核对「冬季盛宴」唱片。',
      'All 31 puzzles complete. Check your Klei history for the Winter’s Feast record.');
    if (day === 11 && evidence) return say(
      '6 只鱼人都已站直。请在 Klei 奖励记录中核对节日潘趣茶几。',
      'All 6 Merms are upright. Check your Klei history for the Holiday Punch Table.');
    if (day === 5 && evidence) return say(
      '5 扇门都已打开。请在 Klei 奖励记录中核对 600 科雷点数。',
      'All 5 doors are open. Check your Klei history for 600 Klei Points.');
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
    if (day === 27 && passed < day) {
      const sprites = new Map(balloonSlots().filter(Boolean).map(p => [p.key,p]));
      for (const part of sprites.values()) await balloonTargets(part);
      ui('signal').textContent = balloonSignal();
    }
  }

  function mapReady() {
    return panel() && getComputedStyle(panel()).pointerEvents !== 'none' &&
      getComputedStyle(document.body).pointerEvents !== 'none';
  }

  async function waitForGiftEnd(quietMs) {
    // The reward tab hides itself. The gift sprite on the table can stay
    // visible, and may appear a little before the tab starts animating.
    let since;
    const ready = await waitFor(() => {
      if (gift() || !mapReady() || !showing('scroll')) {
        since = undefined;
        return false;
      }
      since ??= performance.now();
      return performance.now() - since >= quietMs;
    },15000);
    requireThat(ready, gift() ? '现有礼盒动画未结束，已暂停。' : '礼盒出现后地图未恢复，已暂停。',
      gift() ? 'Gift animation did not finish. Paused.' : 'Map still loading after the reward. Paused.');
  }

  async function scanAfterGift(n) {
    status(title(n) + say(' 已通过，等待下一卷…',' complete. Waiting for the next scroll…'));
    // Only reread the riddle while the previous one is still displayed.
    // Never replay the puzzle that just awarded a gift.
    for (const quietMs of [1000,1500,2500]) {
      await waitForGiftEnd(quietMs);
      await scan();
      if (day !== n) return;
    }
  }

  function engine(n, retryHounds) {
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
      if (pause > 0) await waitFor(newGift,pause);
    };
    const label = (i) => title(n) + '  ' + (i+1) + '/' + fixed.length;
    async function loop(limit, visit) {
      for (let i = 0; i < limit; i++) {
        check();
        if (newGift()) break;
        await visit(i);
      }
    }
    async function gingerbread() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || locate(5,board()).every(doorKnown),3000),
        '未能核对全部 5 间姜饼屋，请等地图加载后再检测。','Could not verify all 5 houses. Wait for the map and scan again.');
      for (let i = 0; i < doors.length; i++) {
        const {panel:front, knob} = doors[i];
        attempts: for (const [x,y] of [front,knob]) {
          for (let j = 0; j < 3; j++) {
            await waitForMap();
            if (newGift()) return;
            const slots = locate(5,board());
            if (!slots.every(doorKnown)) return; // A new scroll can replace the scene.
            const house = slots[i];
            if (doorOpen(house,i)) break attempts;
            await hit(house,label(i),x,y,500);
          }
          // Give a delayed door animation time to finish before retrying.
          if (await waitFor(() => newGift() || doorOpen(get(i),i),1800)) break;
          // A newer scroll can replace the entire scene after the last knock.
          if (!get(i)) return;
        }
        ui('signal').textContent = doorSignal();
      }
      if (newGift()) return;
      const slots = locate(5,board());
      if (!slots.every(doorKnown)) return; // run() will verify the newest scroll
      const remaining = slots.findIndex((p,i) => !doorOpen(p,i));
      if (remaining !== -1) {
        const where = remaining === 3 ? say('最左侧的窄屋','The narrow house on the far left') :
          say('第 ' + (remaining+1) + ' 间姜饼屋','House ' + (remaining+1));
        throw new Error(where + say('还没确认开门，请重新检测后补敲。',' has not opened. Scan again to retry.'));
      }
    }
    async function eggs() {
      const settled = async () => {
        await waitForMap();
        let state;
        requireThat(await waitFor(() => newGift() || (state = eggState()).known,3000),
          '鸟蛋和鸟巢数量不符，请等地图加载后再检测。','Eggs and nests do not match. Wait for the map and scan again.');
        return state;
      };
      for (let i = 0; i < fixed.length; i++) {
        let state = await settled();
        if (!state || newGift() || !state.empty) return;
        if (!state.held) {
          const egg = state.loose[0];
          // The egg beside the west gingerbread house overlaps its lower edge.
          // Prefer the middle, then another solid part clear of nearby sprites.
          const others = board().filter(p => p.el !== egg.el);
          const [fx,fy] = [[0.5,0.53],[0.5,0.76],[0.5,0.28],[0.3,0.5],[0.7,0.5]].find(([dx,dy]) => {
            const x = egg.x + dx*egg.w, y = egg.y + dy*egg.h;
            return !others.some(p => x >= p.x && x <= p.x+p.w && y >= p.y && y <= p.y+p.h);
          }) || [0.5,0.53];
          await hit(egg,say('拾起高鸟蛋','Pick up egg'),fx,fy);
          requireThat(await waitFor(() => {
            if (newGift()) return true;
            const now = eggState();
            return now.known && now.held && now.empty === state.empty &&
              !now.loose.some(p => dist(p,egg.x,egg.y) < 0.05);
          },4000),'未确认拿到鸟蛋，已暂停。请检查地图后重试。','Egg pickup not confirmed. Check the map and try again.');
          state = await settled();
        }
        if (!state || newGift()) return;
        const index = state.nests.findIndex(emptyNest);
        requireThat(state.held && index !== -1,
          '鸟蛋位置发生变化，请重新检测。','Egg position changed. Scan again.');
        await hit(state.nests[index],label(fixed.length - state.empty),0.5,0.55,450);
        // The next puzzle can replace the board before the final nest repaints.
        // After the last placement, let run() verify a gift or a newer scroll.
        if (state.empty === 1) return;
        requireThat(await waitFor(() => newGift() || fullNest(eggState().nests[index]),4000),
          '鸟巢状态未变化，请重新检测后继续。','Nest unchanged. Scan again to resume.');
        ui('signal').textContent = eggSignal();
      }
    }
    async function mine() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || locate(6,board()).every(knownVein),3000),
        '未能核对全部 12 处金矿，请等地图加载后再检测。','Could not verify all 12 veins. Wait for the map and scan again.');
      for (let i = 0; i < fixed.length; i++) {
        let strikes = 0, pickups = 0;
        while (true) {
          await waitForMap();
          if (newGift()) return;
          const items = board();
          const slots = locate(6,items);
          const vein = slots[i];
          // The last strike can advance the scroll before the vein repaints.
          if (strikes && !slots.some(knownVein)) return;
          requireThat(knownVein(vein),'金矿位置发生变化，请重新检测。','Vein changed. Scan again.');
          if (mined(vein)) {
            ui('signal').textContent = mineSignal(slots);
            break;
          }
          // A held pick is absent from the map. Clicks do not measure durability.
          const pick = pickaxe(items);
          if (pick) {
            requireThat(pickups < 2,'镐子反复出现，请核对矿石后再检测。','Pickaxe keeps reappearing. Check the vein and scan again.');
            pickups++;
            await hit(pick,say('拿取镐子','Collect pickaxe'),0.5,0.5,460);
            requireThat(await waitFor(() => newGift() || !pickaxe(board()),3000),
              '未确认拿到镐子，请重新检测。','Pickaxe pickup failed. Scan again.');
            strikes = 0;
            continue;
          }
          if (strikes >= 11) {
            requireThat(await waitFor(() => newGift() || mined(get(i)) || pickaxe(board()),2400),
              '矿石没有继续变化，请核对右侧的镐子后重新检测。','Vein unchanged. Check the pickaxe on the right and scan again.');
            continue;
          }
          // Separate the two overlapping veins at (75.5,61) and (74,62).
          await hit(vein,label(i),i === 7 ? 0.64 : i === 8 ? 0.36 : 0.5,0.6,360);
          strikes++;
        }
      }
    }
    async function balanceHives() {
      const attempts = fixed.map(() => 0);
      const unchanged = fixed.map(() => 0);
      // A hive can show the same count again or jump from three bees to one.
      // Wait for a stable count before deciding which hive still needs a tap.
      async function settled(index, before) {
        await waitForMap();
        let state, last, since;
        requireThat(await waitFor(() => {
          if (newGift()) return true;
          state = hiveState();
          if (index !== undefined && !state.hives.some(Boolean)) return true;
          if (!state.known) { last = null; return false; }
          const signature = state.counts.join(',');
          if (signature !== last) {
            last = signature;
            since = performance.now();
          }
          const same = index !== undefined && state.counts[index] === before;
          return performance.now() - since >= (same ? 2000 : 500);
        },4500),'未能核对全部 5 个大蜂窝，请等地图加载后再检测。','Could not verify all 5 large hives. Wait for the map and scan again.');
        return state;
      }
      let state = await settled();
      while (!newGift() && state?.known) {
        ui('signal').textContent = hiveSignal(state);
        const i = state.counts.findIndex(count => count !== 2);
        if (i < 0) return;
        requireThat(unchanged[i] < 4 && attempts[i] < 12,
          '第 ' + (i+1) + ' 个蜂窝仍有 ' + state.counts[i] + ' 只蜜蜂，已暂停。请重新检测。',
          'Hive ' + (i+1) + ' still has ' + state.counts[i] + ' bees. Scan again to retry.');
        const x = [0.5,0.4,0.57][unchanged[i] % 3];
        const before = state.counts[i];
        attempts[i]++;
        await hit(state.hives[i],label(i),x,0.7,600);
        state = await settled(i,before);
        unchanged[i] = state?.counts[i] === before ? unchanged[i]+1 : 0;
      }
    }
    async function gatherSpiders() {
      // One tap adds one spider, except that tapping a full den retracts all four.
      // Track the total because the upper dens overlap. Four consecutive gains
      // guarantee a full den even when starting partway through the puzzle.
      let state, index = 0, gains = 0;
      async function settle(before) {
        let last, since;
        const ready = await waitFor(() => {
          if (newGift()) return true;
          state = spiderState();
          if (!mapReady() || !state.known) { last = null; return false; }
          if (last !== state.count) { last = state.count; since = performance.now(); }
          const delta = state.count - before;
          return state.count <= 16 && (before === undefined || delta === 1 || delta === -4) &&
            performance.now() - since >= 400;
        },4200);
        requireThat(ready, '未能核对蜘蛛巢、女王或小蜘蛛数量，请重新检测。','Could not verify the dens, queen or spider count. Scan again.');
      }
      await settle();
      while (!newGift()) {
        ui('signal').textContent = spiderSignal(state);
        if (state.count === 11) {
          await hit(state.slots[4],title(28),0.5,0.56);
          return;
        }
        requireThat(index < 4 && clicks < 30,'小蜘蛛数量异常，已暂停。','Unexpected spider count. Paused.');
        const before = state.count;
        await hit(state.slots[index],say('蜘蛛巢 ','Den ') + (index+1),0.5,[0.71,0.71,0.42,0.62][index]);
        await settle(before);
        if (state.count < before) {
          gains = 0;
          if (state.count > 11) index++;
        } else if (++gains === 4 && state.count < 11) { index++; gains = 0; }
      }
    }
    async function feedWoby() {
      await waitForMap();
      // Give the dog time to load. Once selected she may be off her starting spot.
      await waitFor(() => {
        if (newGift()) return true;
        const {dog,remaining} = wobyState();
        return dog && remaining === 6;
      },1800);
      await waitForMap();
      if (newGift()) return;
      const start = wobyState();
      requireThat(start.remaining, '未找到怪物肉或肉干，请核对地图和奖励记录。','No Monster Meat or Jerky found. Check the map and Klei history.');
      if (start.dog) await hit(start.dog,say('选择沃比','Select Woby'),0.44,0.54,700);
      async function feed(i) {
        await waitForMap();
        if (newGift()) return;
        const snack = wobyState().snacks[i];
        if (!snack) return;
        await hit(snack,say('喂食沃比 ','Feed Woby ') + (i+1) + '/6',0.46,0.55,550);
        await waitFor(() => newGift() || !wobyState().snacks[i],1400);
        if (!newGift()) ui('signal').textContent = wobySignal();
      }
      await loop(start.snacks.length,feed);
      if (newGift()) return;
      // Retry a missed portion only if other portions actually disappeared.
      const left = wobyState().remaining;
      if (left && left < start.remaining) await loop(start.snacks.length,feed);
    }
    async function repairWatches() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || watchState().remaining,4000),
        '未找到待修怀表，请核对地图和奖励记录。','No golden watches found. Check the map and Klei history.');
      await loop(fixed.length,async i => {
        for (let attempt=0; attempt<2; attempt++) {
          await waitForMap();
          if (newGift() || !watchState().slots[i]) return;
          // The roll moves after a repair. On resume it can already be in hand.
          await waitFor(() => newGift() || (mapReady() && watchState().tools),3000);
          await waitForMap();
          if (newGift()) return;
          const {tools,slots} = watchState();
          if (!slots[i]) return;
          if (tools) {
            await hit(tools,say('拿取修表工具','Pick up tools'),0.54,0.55,650);
            await waitForMap();
          }
          if (newGift()) return;
          const watch = watchState().slots[i];
          if (!watch) return;
          await hit(watch,label(i),attempt ? 0.45 : 0.55,0.56,600);
          const changed = await waitFor(() => {
            if (newGift()) return true;
            if (!mapReady()) return false;
            const next = watchState();
            return !next.slots[i] || (tools && next.tools && dist(next.tools,tools.x,tools.y) > 0.5);
          },3000);
          if (newGift()) return;
          ui('signal').textContent = watchSignal();
          if (changed) return;
        }
        throw new Error(say('怀表未变化，请核对修表工具后重新检测。','Watch unchanged. Check the tools and scan again.'));
      });
    }
    async function visitSurvivors() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || atCamp().some(Boolean),4000),
        '未找到营火旁的冒险家，请核对地图和奖励记录。','No survivors at camp. Check the map and Klei history.');
      async function visit(i) {
        await waitForMap();
        if (newGift()) return;
        const person = atCamp()[i];
        if (!person) return;
        const [,x,y] = survivors[i];
        await hit(person,label(i),x,y,650);
        await waitForMap();
        if (!newGift()) ui('signal').textContent = campSignal();
      }
      const start = atCamp().filter(Boolean).length;
      await loop(survivors.length,visit);
      if (newGift()) return;
      // Only retry if the map shows that visits remove people from camp.
      const left = atCamp().filter(Boolean).length;
      if (left && left < start) await loop(survivors.length,visit);
    }
    async function standMerms() {
      const attempts = fixed.map(() => 0);
      const misses = fixed.map(() => 0);
      let rechecks = 0;
      async function readPoses(index, before) {
        let slots, signature, since;
        const ready = await waitFor(() => {
          if (newGift()) return true;
          slots = locate(11,board());
          if (!mapReady() || !slots.every(knownMerm)) {
            signature = null;
            return false;
          }
          const next = slots.map(p => p.key).join(',');
          if (signature !== next) {
            signature = next;
            since = performance.now();
          }
          // An incomplete frame is neither a missed tap nor a new pose.
          const same = before && slots[index].key === before;
          return performance.now() - since >= (same ? 3000 : 400);
        },10000);
        if (newGift()) return;
        if (!ready) {
          await waitForMap();
          if (newGift()) return;
          const missing = slots.flatMap((p,i) => p ? [] : [i+1]).join(', ');
          if (missing) {
            const items = board();
            const details = slots.flatMap((p,i) => {
              if (p) return [];
              const keys = items.filter(a => dist(a,...landmarks[11][i]) < 0.44).map(a => a.key);
              return [('#' + (i+1) + ' ' + (keys.join('/') || '–'))];
            });
            note(say('未识别的鱼人位置 ','Unrecognized Merm positions ') + details.join(', '));
          }
          // Repeat the user's scroll check without resetting the tap limits.
          if (rechecks < 2) {
            rechecks++;
            status(say('正在重新核对鱼人和卷轴 ','Rechecking Merms and scroll ') + rechecks + '/2');
            const {text} = await newest();
            if (newGift() || identify(text) !== 11) return;
            return readPoses(index,before);
          }
          throw new Error(say('未能核对全部 6 只鱼人。','Could not verify all 6 Merms.') +
            (missing ? say('请检查位置 ',' Check positions ') + missing : say('地图仍在刷新。',' Map is still refreshing.')));
        }
        return slots;
      }
      let slots = await readPoses();
      while (slots && !newGift()) {
        ui('signal').textContent = mermSignal(slots);
        const i = slots.findIndex(p => !standing(p));
        if (i < 0) return;
        requireThat(misses[i] < 3 && attempts[i] < 6,
          '第 ' + (i+1) + ' 只鱼人仍未站直，已暂停。请核对姿势后重新检测。',
          'Merm ' + (i+1) + ' is still down. Check its pose and scan again.');
        const merm = slots[i];
        // The prone sprite is low in its frame. A second tap sent before
        // the new pose appears can be ignored or cycle past standing.
        const x = [0.5,0.43,0.57][misses[i]];
        attempts[i]++;
        await hit(merm,label(i),x,merm.key === proneMerm ? 0.76 : 0.65,500);
        slots = await readPoses(i,merm.key);
        misses[i] = slots?.[i].key === merm.key ? misses[i]+1 : 0;
      }
    }
    async function sleepingHounds() {
      // Aim low on the body. Keep clear of the tree and awake hound on
      // the right of slots 1 and 4, and the rock on the left of slot 5.
      const xs = [0.38,0.46,0.46,0.38,0.57,0.46];
      for (let i = 0; i < fixed.length; i++) {
        let slots;
        const ready = await waitFor(() => newGift() ||
          (mapReady() && (slots = locate(12,board())).every(Boolean)),10000);
        if (newGift()) return;
        if (!ready && i && slots && !slots.some(Boolean)) return;
        requireThat(ready,'未能核对全部 6 只睡着的猎犬，已暂停。','Could not verify all 6 sleeping hounds. Paused.');
        await hit(slots[i],label(i),xs[i],retryHounds ? 0.78 : 0.7,retryHounds ? 1200 : 800);
        await waitForMap();
      }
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
      requireThat(await waitFor(() => newGift() || mapReady(),10000),'地图响应超时，已暂停。','Map response timed out. Paused.');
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
    async function chaseGoose() {
      let previous, retried = false, spots = 0, repaints = 0, extended = false;
      while (!newGift()) {
        await waitForMap();
        let target, since;
        const ready = await waitFor(() => {
          if (newGift()) return true;
          const p = mapReady() && goose();
          if (!p || !target || p.key !== target.key || dist(p,target.x,target.y) > 0.05) since = performance.now();
          target = p;
          return p && performance.now() - since >= 300;
        },4000);
        if (newGift()) return;
        // Disappearance alone cannot confirm a win. Re-read the scroll after a partial chase.
        if (!ready && previous && !target) return;
        requireThat(ready,'无法确认野鹅的位置，已暂停。','Cannot locate the Weregoose. Paused.');
        const retry = !!previous && dist(target,previous.x,previous.y) <= 0.05;
        if (retry && retried) return;
        // Six positions can include the starting spot. If the goose moves
        // again, allow one more bounded chase only on the same riddle.
        if (!retry && spots >= 6) {
          if (extended || await waitFor(newGift,2800)) return;
          if (identify((await newest()).text) !== 24) return;
          extended = true;
          spots = 0;
          note(say('仍是第 24 关，继续追踪野鹅。','Still on day 24. Continuing the chase.'));
          continue; // Reacquire the sprite after closing the scroll.
        }
        const [x,y] = await goosePoint(target,retry);
        if (newGift()) return;
        // Loading the mask can outlast a redraw. Never click stale coordinates.
        const live = mapReady() && goose();
        if (!live || live.key !== target.key || dist(live,target.x,target.y) > 0.05) {
          requireThat(++repaints <= 3,'野鹅位置尚未稳定，已暂停。','Weregoose is still moving. Paused.');
          continue;
        }
        if (!retry) spots++;
        retried = retry;
        note(say('野鹅','Weregoose') + ' · ' + live.x + '%, ' + live.y + '%' + (retry ? say(' · 重试',' · Retry') : ''));
        await hit(live,title(n),x,y,420);
        previous = live;
        await waitFor(() => {
          if (newGift()) return true;
          const p = goose();
          return !p || dist(p,previous.x,previous.y) > 0.05;
        },3200);
      }
    }
    async function pumpBalloon(live,i,point) {
      // A successful pump can animate the same sprite without changing its
      // URL. Watch only this tap, not a transform-origin left by an old one.
      let moved = false;
      const motion = new MutationObserver(() => { moved = true; });
      motion.observe(live.el,{attributes:true,attributeFilter:['style','class']});
      try {
        const start = performance.now();
        await hit(live,label(i),...point,0);
        const settled = await waitFor(() => {
          if (newGift()) return true;
          const playing = live.el.getAnimations().some(a =>
            a.playState === 'running' && a.effect?.getComputedTiming().endTime < Infinity);
          if (playing) moved = true;
          const elapsed = performance.now()-start;
          if (!mapReady() || elapsed < 400) return false;
          const next = balloonSlots()[i];
          if (!next) return elapsed >= 1750;
          return next.key !== live.key || (!playing && (moved || elapsed >= 1750));
        },6500);
        requireThat(settled,'气球动画尚未结束，已暂停以免充爆。','Balloon still moving. Paused to avoid overinflation.');
        return moved;
      } finally {
        motion.disconnect();
      }
    }
    async function inflateBalloons() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || balloonSlots().some(Boolean),3500),
        '未找到气球，请核对地图和奖励记录。','No balloons found. Check the map and rewards.');
      await loop(fixed.length,async i => {
        let previous, misses=0, attempts=0, unreadable=0;
        for (;;) {
          await waitForMap();
          if (newGift()) return;
          const p = balloonSlots()[i];
          if (!p) return;
          const targets = await balloonTargets(p);
          await waitForMap();
          if (newGift()) return;
          const slots = balloonSlots();
          ui('signal').textContent = balloonSignal(slots);
          const live = slots[i];
          if (live?.key !== p.key) {
            // A layer may disappear briefly while its replacement loads.
            await waitFor(() => newGift() || balloonSlots()[i],1200);
            continue;
          }
          if (targets === null) return;
          if (!targets) {
            requireThat(++unreadable < 3,'无法确认第 ' + (i+1) + ' 个气球的状态，已暂停以免充爆。',
              'Cannot verify balloon ' + (i+1) + '. Paused to avoid overinflation.');
            await sleep(350);
            continue;
          }
          unreadable=0;
          // An animation permits another pump but cannot prove a lift.
          if (live.key !== previous?.key) misses=0;
          if (misses === targets.length && live.el !== previous.el) misses=0;
          requireThat(misses < targets.length,
            '第 ' + (i+1) + ' 个气球多次点击无响应。请检查地图后重试。',
            'Balloon ' + (i+1) + ' did not respond. Check the map and retry.');
          requireThat(attempts < 12,
            '第 ' + (i+1) + ' 个气球仍未确认飘起，已暂停以免充爆。',
            'Balloon ' + (i+1) + ' has not visibly lifted. Paused to avoid overinflation.');
          previous=live;
          attempts++;
          const moved = await pumpBalloon(live,i,targets[misses]);
          misses = moved ? 0 : misses+1;
          if (moved && !newGift()) note(label(i) + say(' · 充气动画',' · Inflation animation'));
        }
      });
    }
    async function assembleWX() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || wxSlots().some(Boolean),3500),
        '未找到 WX-78 的零件，请核对地图和奖励记录。','No WX-78 parts found. Check the map and rewards.');
      // Re-read the original locations after each pickup. An assembled part
      // may reappear by the fire, and a repaint can replace every map node.
      // Retry each stage before advancing. Both hands can be fitted in either
      // order, so revisit only loose middle pieces before tapping the head.
      const attempts = wxParts.map(() => 0);
      for (const stage of [[0],[1,2,3],[4]]) {
        for (const i of [...stage,...stage]) {
          await waitForMap();
          if (newGift()) return;
          const part = wxSlots()[i];
          if (!part) continue;
          const point = await solidPoint(part,wxParts[i][++attempts[i]]);
          await waitForMap();
          if (newGift()) return;
          const live = wxSlots()[i];
          if (!live) continue;
          await hit(live,title(n),...point,450);
          await waitForMap();
          await waitFor(() => newGift() || (mapReady() && !wxSlots()[i]),2500);
          if (newGift()) return;
          const slots = wxSlots();
          ui('signal').textContent = wxSignal(slots);
          if (!slots.some(Boolean)) return;
        }
        const remaining = wxSlots();
        if (stage.some(i => remaining[i])) return;
      }
    }
    async function clearGrove() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || groveState().remaining,3500),
        '未找到左上角的褐色树，请核对地图和奖励记录。','No brown trees found. Check the map and rewards.');
      for (let i=0; i<fixed.length && !newGift(); i++) {
        for (let attempt=0; attempt<2; attempt++) {
          await waitForMap();
          if (newGift() || !groveState().trees[i]) break;
          // An axe may already be in hand when resuming. Give a new one time to appear.
          await waitFor(() => newGift() || (mapReady() && groveState().axe),3000);
          if (newGift()) return;
          const {axe,trees} = groveState();
          if (!trees[i]) break;
          if (axe) {
            const point = await solidPoint(axe,attempt ? [0.58,0.45] : [0.82,0.48]);
            await waitForMap();
            if (newGift()) return;
            const live = groveState().axe;
            if (live && live.key === axe.key && dist(live,axe.x,axe.y)<0.05) {
              await hit(live,say('拿起斧头','Pick up axe'),...point,650);
            } else continue;
          }
          await waitForMap();
          if (newGift()) return;
          const tree = groveState().trees[i];
          if (!tree) break;
          // Aim above the stumps and below the narrow tip of the canopy.
          await hit(tree,label(i),0.5,attempt ? 0.38 : 0.55,500);
          await waitForMap();
          if (await waitFor(() => newGift() || !groveState().trees[i],3200)) break;
        }
        if (newGift()) return;
        const state = groveState();
        ui('signal').textContent = groveSignal(state);
        requireThat(!state.trees[i],'褐色树未变化，请核对斧头后重试。','Tree unchanged. Check the axe and retry.');
        if (!state.remaining) return;
      }
    }
    async function lightTorches() {
      await waitForMap();
      requireThat(await waitFor(() => newGift() || torchState().remaining,4000),
        '未找到待点火把，请核对地图和奖励记录。','No unlit torches found. Check the map and Klei history.');
      // Each flame uses up one pickup. Re-read both positions after each
      // response because the map can replace the nodes during a click.
      // Visit every target before retrying a stale image. A flame may be
      // a separate layer, leaving the original stick visible until the gift.
      for (let pass=0; pass<2; pass++) {
        for (let i=0; i<fixed.length; i++) {
          await waitForMap();
          if (newGift()) return;
          if (!torchState().slots[i]) continue;
          const ready = await waitFor(() => newGift() || (mapReady() && torchState().lighter),4000);
          if (newGift()) return;
          const {lighter,slots} = torchState();
          if (!slots[i]) continue;
          requireThat(ready && lighter,'未找到右下方的打火机，请检查地图或手动点燃一支火把后重试。',
            'Lighter not found at the lower right. Check the map or light one torch by hand and retry.');
          // The hound overlaps the top of the lighter.
          await hit(lighter,say('拿起打火机','Pick up the lighter'),0.5,0.61,700);
          await waitForMap();
          if (newGift()) return;
          const torch = torchState().slots[i];
          if (!torch) continue;
          await hit(torch,label(i),0.5,0.55,550);
          await waitForMap();
          const changed = await waitFor(() => newGift() || !torchState().slots[i],2000);
          if (newGift()) return;
          ui('signal').textContent = torchSignal();
          requireThat(pass === 0 || changed,'第 ' + (i+1) + ' 支火把未变化，请核对打火机和网络。',
            'Torch ' + (i+1) + ' did not change. Check the lighter and connection.');
        }
        if (newGift() || !torchState().remaining) return;
      }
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
      requireThat([11,12,23,24,25,26,27,28,29,30,31].includes(n) || fixed.some(Boolean), '地图位置与已知布局不符，未点击。','No matching landmarks. Nothing clicked.');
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
      else if (n === 5) await gingerbread();
      else if (n === 6) await mine();
      else if (n === 10) await balanceHives();
      else if (n === 11) await standMerms();
      else if (n === 12) await sleepingHounds();
      else if (n === 15) await wake();
      else if (n === 16) await rescueCalves();
      else if (n === 17) await treeguards();
      else if (n === 18) await marshBubbles();
      else if (n === 19) await attractCrows();
      else if (n === 20) await sandcastles();
      else if (n === 22) await collectGear();
      else if (n === 23) await lightTorches();
      else if (n === 24) await chaseGoose();
      else if (n === 25) await clearGrove();
      else if (n === 26) await assembleWX();
      else if (n === 27) await inflateBalloons();
      else if (n === 28) await gatherSpiders();
      else if (n === 29) await feedWoby();
      else if (n === 30) await repairWatches();
      else if (n === 31) await visitSurvivors();
      else {
        await loop(fixed.length,async i => {
          if (done(i) || !fixed[i] || (n === 7 && board().some(a => a.key === 'C555A622'))) return;
          const times = n === 1 ? 12 : 1;
          for (let k=0; k<times && !newGift() && !done(i); k++) {
            const p = get(i);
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
      return clicks > 0 && await waitFor(newGift,n === 31 ? 6000 : 2800);
    };
  }

  async function run(mode) {
    if (task) return;
    task = new AbortController();
    draw();
    try {
      if (mode === 'all' && gift()) {
        status(say('等待现有礼盒动画结束…','Waiting for the current gift animation…'));
        await waitForGiftEnd(1000);
      }
      status(say('正在读取最新卷轴…','Reading newest scroll…'));
      await scan();
      check();
      if (mode === 'scan') {
        status(scanMessage());
        return;
      }
      let retryHounds = false;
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
        const awarded = await engine(n,retryHounds)();
        check();
        if (awarded) {
          rewardSeen = true;
          passed = n;
          draw();
          note(title(n) + say(' · 新礼盒',' · New gift'));
          if (n === 31) {
            status(scanMessage());
            break;
          }
          if (mode === 'one') {
            status(say('新礼盒已出现。请查看礼盒并核对到账记录。','New gift appeared. Check your Klei history.'));
            break;
          }
          await scanAfterGift(n);
        } else if (n === 31) {
          status(say('未看到最终礼盒，请核对营火旁的冒险家和奖励记录。','No final gift observed. Check the camps and Klei history.'));
          break;
        } else await scan();
        if (day === n) {
          // Sleeping hounds look identical before and after selection.
          // Only a fresh read of the same riddle permits one slower pass.
          if (n === 12 && !awarded && !retryHounds && !tableGift()) {
            retryHounds = true;
            note(say('仍是第 12 关，放慢速度再试一次。','Still on day 12. Retrying once more slowly.'));
            continue;
          }
          status(awarded ? say('已看到新礼盒，暂无下一条卷轴。','New gift. No further scroll yet.') :
            [5,11,20,21,22].includes(n) && evidence ? scanMessage() :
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
    log.length = Math.min(log.length,60);
    ui('log').textContent = log.join('\n');
  }
  function draw() {
    const folded = box.classList.contains('small');
    // Visual completion is separate from account delivery.
    const mapDone = [5,20,21,22].includes(day) && evidence && passed < day;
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
        day === 3 ? eggSignal() : day === 5 ? doorSignal() : day === 6 ? mineSignal() :
        day === 10 ? hiveSignal() : day === 11 ? mermSignal() : day === 17 ? treeSignal() : day === 18 ? bubbleSignal() :
        day === 19 ? crowSignal() : day === 20 ? castleSignal() : day === 21 ? deerSignal() : day === 22 ? workoutSignal() :
        day === 23 ? torchSignal() : day === 24 ? (goose() ? say('已定位野鹅','Weregoose located') : say('未定位野鹅','Weregoose not located')) :
        day === 25 ? groveSignal() : day === 26 ? wxSignal() : day === 27 ? balloonSignal() :
        day === 28 ? spiderSignal() : day === 29 ? wobySignal() : day === 30 ? watchSignal() :
        day === 31 ? campSignal() :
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
