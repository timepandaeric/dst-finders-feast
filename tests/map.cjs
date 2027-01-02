// Run with Node.js and playwright-core installed. All pages below are local fixtures.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.resolve(__dirname, '../finders-feast.user.js'),'utf8');
const anchors = [...source.split('const landmarks = [')[1].split('].map(row')[0].matchAll(/'([0-9., -]*)'/g)]
  .map(m => m[1] ? m[1].split(' ').map(pair => pair.split(',').map(Number)) : []);
const hints = ['','planks sand','globes sixteen','fragile glare','carrots hole','gumdrops knocks','stones tool','tall sideways','ammunition round','rickety lit','combs duo','fins upright','fang lullaby','smoke poke','gills dozen','hibernating beastie','A roam on the plains, our calves need extracting!','Some coniferous friends!\namongst all the greens!', 'What are all those bubbles?\nCome visit these marshes,\nmake us come up for air!', "We feel a mite peckish,\na murder's inbound!\nstrewn over the ground!", 'Gather up all your tools!\nThen build up fortresses\nThat dissolve in the rain!', 'All antlers, one eye?\nI have hidden most finely', 'Find bell, ball and weights,\nand I’ll be about!', 'Standing sticks in the ground.\nMy device can make brighter,\nwith a click, flicking sound!', "The wildest of chases!\nI'll move all around!\nSpent after six findings,\nI'll set on the ground.", "Don't bury that hatchet!\nFind a few for this mission.\nClear out a brown copse,\nfor this one apparition.", "INSTRUCTIONAL DISCOVERY!\nOH, IT WILL BE SO GRAND!\nORDER BOTTOM TO TOP END,\nWITH INTERCHANGEABLE HANDS!", "Feeling deflated,\nand we could all use some air.\nPlease don't overfill us,\nlest we pop! So, beware!", "It's all for the monarch!\nAn organized situation!\nMake her children a dozen,\nthen select her location!", "A few scary snacks!\nPlease feed her a bunch!\nIt's how she gets big,\nfrom a monstrous lunch!", "A face with some hands,\nand crammed all full of gears.\nBe sure to have tools,\nor you'll be at it for years!", "A final survivor!\nWe're almost all done!\nA quick visit to all,\nAnd the season is won!", 'Another riddle'];
const zh = ['','木板条 沙滩','球球 十六','地上 妈妈','长耳朵 洞','软糖 三声','石头 工具','耸立 横躺','弹药 圆球','木板房 点亮','蜂窝 两只','鱼鳍 站直','獠牙 摇篮','烟熏 点亮','菇 一打','冬眠 轰隆'];
const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<style>body{margin:0;background:#e9e6da}#openmap{position:relative;width:4000px;height:4000px}
.panel-background{position:absolute;inset:0}.dynamic-element{position:absolute;width:28px;height:28px;pointer-events:none}
#opengift,#openscroll{position:fixed;top:0;left:0;background:white}</style>
<div id="openmap"><div class="panel-background"></div></div>
<div id="openscroll" hidden><div id="scroll-line-container"></div><button id="arrow-left"></button><button id="arrow-right"></button><button id="close-button"></button></div>
<div id="opengift" hidden>gift</div></html>`;

function fixture({anchors,hints,zh}) {
  const byId = name => document.getElementById(name);
  let current, view, held, charges, count, steps, mining;
  const box = byId('openmap');
  const next = byId('arrow-right');
  const back = byId('arrow-left');
  const original = window.setTimeout.bind(window);
  const time = performance.now.bind(performance);
  let realTime=false;
  performance.now = () => realTime ? time() : time()*65;
  window.setTimeout = (fn,ms) => original(fn,!realTime && ms >= 60 ? 2 : ms);
  function item(point,key,role) {
    const el = document.createElement('div');
    el.className='dynamic-element';
    el.dataset.role=role;
    el.style.left=point[0]+'%'; el.style.top=point[1]+'%';
    el.style.backgroundImage='url(/static/'+key+')';
    box.append(el);
    return el;
  }
  function show() {
    byId('openscroll').hidden=false;
    byId('scroll-line-container').textContent=(view % 2 && view<=15 ? zh : hints)[view];
    next.disabled = view===current;
    back.disabled = view===1;
  }
  next.onclick=()=>{ view++;show(); };
  back.onclick=()=>{ view--;show(); };
  byId('close-button').onclick=()=>{byId('openscroll').hidden=true;};
  function land(i) {
    const [x,y]=anchors[19][i];
    item([x-3.7,y-1],'A7CA0AB7','crow');
    item([x-1.8,y+1],'D7CEE284','crow');
    item([x+1.9,y],'D49076E1','crow');
  }
  // The live board can show different castles for identical starting piles.
  const shut5=['47D8181A','126B0595','47D8181A','1DAADB20','E3F1BFFA'];
  const open5=['5BA8861A','91D71017','5BA8861A','D16C5185','33EC4C79'];
  const gear=['4539ECB9','EECE4566','A15F74BA'];
  const picked=['D5D6016F','BB1A085C','3D8B535F'];
  const torches=['3C63ECD8','F0D719FD','3E547FD1','3C63ECD8','F0D719FD'];
  const builtImages=['C55B98EC','F8E73FDF','F8E73FDF','5AF75677','5AF75677'];
  const veins=['3B46838A','E9B5E512','BF417195'];
  const mined=['837FCF5C','5DFEFD12','5935285F'];
  function addPick() {
    const pick=item([94,42],'07F3DD65','pick');
    pick.style.width='2.7%';
    pick.style.height='2.0125%';
  }
  function setBees(hive,total) {
    const [x,y]=anchors[10][hive.index];
    for (const bee of hive.bees||[]) bee.remove();
    hive.bees=[[3,1],[-1,2],[1,0]].slice(0,total).map(([dx,dy])=>{
      const bee=item([x+dx,y+dy],'8F19039C','bee');
      bee.classList.add('floating-bee');
      bee.style.width='0.775%';
      bee.style.height='0.9375%';
      return bee;
    });
  }
  window.results=[]; window.actions=[];
  function balloon(i,remaining,options) {
    if (!remaining && options.layers) {
      // The raised balloon and its shadow share a box. During a redraw the
      // old ground sprite can still precede both in the DOM.
      for (const key of ['62B605D0','A8199B7D','D650719A']) {
        const layer=item(anchors[27][i],key,'target');
        layer.style.width='2.3%'; layer.style.height='5.2375%';
        Object.assign(layer,{index:i,remaining,options});
      }
      return;
    }
    const key=options.unknown===i ? 'DEAD0027' : remaining===0 ? 'BADD0000' :
      remaining===1 ? 'BADD0001' : remaining===2 ? 'BADD0002' : '62B605D0';
    const el=item(anchors[27][i],key,'target');
    el.style.width='2.3%'; el.style.height='5.2375%';
    Object.assign(el,{index:i,remaining,options});
  }
  const wx=[
    ['39DEE0C7',1.4625,0.8875],['9E992277',1.7125,1.25],['202C3189',1.1625,1.15],
    ['E34E617E',1.1375,0.8875],['5C521DEA',2.8125,1.4625]
  ];
  function placeAxe(options) {
    // Only the first axe position is fixed in this fixture.
    const axe=item([[9,42.2],[72,25],[21,60],[55,75],[92,65],[15,43]][count],
      options.reskin && count ? 'CAFE1234' : '3F54EECD','axe');
    axe.style.width='2.8625%';axe.style.height='0.975%';
    axe.index=count;
    axe.options=options;
  }
  // Two observed poses plus synthetic hit regions for other positions.
  const poses=[[0.51,0.26],[0.715,0.24],[0.25,0.45],[0.65,0.65],[0.32,0.28],[0.76,0.44]];
  function placeGoose(options) {
    const spot = (options.route || [anchors[24][0],[47.4,69.4],[80,25],[66,80],[17,16],[32,60],[71,57]])[count];
    const key=options.poses && count ? (count===1 ? '0DFA9B9C' : 'FADE000'+count) :
      options.changed && count ? 'BEAD1234' : 'E65B8A7B';
    const bird=item(spot,key,'target');
    bird.style.width='4.6625%'; bird.style.height='3.6875%';
    bird.index=count;
    bird.options=options;
  }
  function setSpiders(den,total) {
    for (const p of den.childrenOut || []) p.remove();
    const [x,y]=anchors[28][den.index];
    den.childrenOut=Array.from({length:total},(_,i)=>item([x+i,y+4.7],'BEEFAB28','spider'));
  }
  function placeTools(options) {
    const points=[[88,61.2],[51.5,83.3],[54,22.1],[13.8,44.8],[23,68]];
    const roll=item(points[count],'D0748585','tools');
    roll.style.width='1.5125%'; roll.style.height='1.15%';
    roll.index=count;
    roll.options=options;
  }
  window.setup=(n,options={})=>{
    // Use wall time for native animations, including those shorter than
    // the solver's polling interval. Speeding up timers hides missed frames.
    realTime=n===27 && options.animate;
    current=n; view=options.older ? 1 : n;
    held=!!options.held; charges=0; steps=0; count=0;
    byId('openscroll').hidden=true;byId('opengift').hidden=!options.gift;
    box.querySelectorAll('.dynamic-element').forEach(el=>el.remove());
    item([47.9,49],'12345678','scroll').id='scroll';
    if (n>31) {
      if (options.open) show();
      return;
    }
    if (n===31) {
      item([15.1,31.2],'486A366E','decoy'); // Abigail
      item([62.15,27.5],'A6B6BE98','decoy'); // Woby
      item([48,47],'C4917051','decoy'); // same image away from camp
      for (const point of [[16.1,35.1],[63.1,31.6],[89,50],[54,61],[78,85.7]]) {
        const fire=item(point,'64FEC2E3','decoy');
        fire.style.width='2.825%'; fire.style.height='1.9875%';
      }
      const people=[
        ['C4917051',107,119.5],['4B028F0F',94.5,117.5],['20C6586C',79.5,111.5],
        ['6EF4E1FD',113,117],['57D1977B',79.5,126.5],['7D2A2130',131.5,122],
        ['0D41C80C',95,125.5],['484A16D0',102,171.5],['092A5404',116,135]
      ];
      for (const i of [2,8,5,0,4,6,3,1,7]) {
        const [key,w,h]=people[i];
        if (options.visited?.includes(i)) {
          item(anchors[31][i],'FEED0031','decoy');
          count++;
          continue;
        }
        const el=item(anchors[31][i],key,'target');
        el.style.width=w/40+'%'; el.style.height=h/40+'%';
        el.index=i;
        el.options=options;
      }
      if (options.open) show();
      return;
    }
    if (n===30) {
      item([52,65],'EBA6F4CF','decoy');
      item([88,61.2],'DEAD0030','decoy').style.width='0.21%';
      const points=options.shifted ? [...anchors[30].slice(0,3),[36.5,30.7],[1.5,82]] : anchors[30];
      for (const i of [2,4,3,1,0]) {
        const fixed=options.fixed?.includes(i);
        if (fixed) count++;
        const watch=item(points[i],fixed ? 'FEED0030' : 'EBA6F4CF',fixed ? 'decoy' : 'target');
        watch.style.width='1.5125%'; watch.style.height='1.325%';
        watch.options=options;
        watch.index=i;
      }
      if (!held && count<5) placeTools(options);
      if (options.open) show();
      return;
    }
    if (n===29) {
      item([7,29],'EBA6F4CF','decoy').style.width='0.35%';
      item([56,72],'AD04C3A6','decoy');
      item([52,75],'15480BA5','decoy');
      ['15480BA5','A9CE6348','AD04C3A6','AD04C3A6','AD04C3A6','AD04C3A6','A9CE6348'].forEach((key,i)=>{
        if (!i && held || options.eaten?.includes(i)) return;
        const el=item(anchors[29][i],key,'target');
        el.index=i;
        el.options=options;
        el.style.width=(i ? 2.2 : 2.7375)+'%';
        el.style.height=(i ? 1.4625 : 2.475)+'%';
        if (i) count++;
      });
      if (options.open) show();
      return;
    }
    if (n===28) {
      item([14.2,79.5],'C555A622','decoy');
      item([77,35],'92F59F5D','decoy');
      item([88.4,47.6],'57D1977B','decoy');
      ['EFB307BA','EFB307BA','99F34074','12F29027','12FFD228'].forEach((key,i)=>{
        if (options.missing===i) return;
        const el=item(anchors[28][i],key,'target');
        el.index=i;
        el.options=options;
        el.style.width=(i===4 ? 10.2375 : 4.975)+'%';
        el.style.height=(i===4 ? 6.5625 : 5.15)+'%';
        if (i!==4) setSpiders(el,options.counts?.[i] || 0);
      });
      if (options.open) show();
      return;
    }
    if (n===27) {
      const remaining=options.remaining || [4,1,3,2,5,3,2,3,1,2,4];
      count=remaining.filter(n=>n===0).length;
      item([61,16.9],'62B605D1','decoy');
      item([73,48],'62B605D0','decoy');
      remaining.forEach((n,i)=>balloon(i,n,options));
      if (options.open) show();
      return;
    }
    if (n===26) {
      const taken=new Set(options.taken);
      for (const i of [3,4,0,2,1]) {
        const [key,w,h]=wx[i];
        if (taken.has(i)) {item([66,30+i],key,'decoy');continue;}
        const piece=item(anchors[n][i],options.unknown ? 'BADC0FFE' : key,'target');
        piece.style.width=w+'%';piece.style.height=h+'%';
        Object.assign(piece,{index:i,taken,options});
      }
      // Overlapping hound and grove. Both stay after their parts are gone.
      for (const [x,y,w,h,key] of [[92,25,4.075,3.2625,'BDE5CBE5'],[93.4,54.4,8.8,11.5875,'C40DEE5C']]) {
        const other=item([x,y],key,'decoy');
        other.style.width=w+'%';other.style.height=h+'%';
      }
      if (options.open) show();
      return;
    }
    if (n===25) {
      anchors[n].forEach((p,i)=>{
        if (options.cut?.includes(i)) {
          count++;
          item(p,'DEAD1234','stump');
          return;
        }
        const tree=item(p,'7556D61F','target');
        tree.style.width='2.8%';tree.style.height='5.025%';
        tree.index=i;
        tree.options=options;
      });
      if (!held && !options.missing && count<6) placeAxe(options);
      item([33,70],'7556D61F','decoy');
      item([9.6,34.7],'62B605D0','decoy');
      if (options.open) show();
      return;
    }
    if (n===24) {
      count=options.found || 0;
      if (!options.missing) placeGoose(options);
      if (options.duplicate) placeGoose(options);
      const tree=item([61,16.9],'62B605D0','decoy');
      tree.style.width='2.3%';tree.style.height='5.2375%';
      item([9,42.2],'3F54EECD','decoy');
      if (options.open) show();
      return;
    }
    if (n===3 || n===6) item(anchors[n-1][0],'11111111','decoy');
    if (n===23) {
      item([66,30],'20C6586C','decoy');
      item([10,60],'5D4BE881','decoy');
      item([92,30],torches[0],'decoy');
      const hound=item([95,64],'9E18243D','decoy');
      hound.style.width='4.075%';hound.style.height='3.2625%';
      if (!options.missing) {
        const lighter=item([96.5,66.8],'5D4BE881','lighter');
        lighter.style.width='1.175%';lighter.style.height='1.4375%';
        lighter.lag=options.lag;
      }
    }
    anchors[n].forEach((point,i)=>{
      let key='AA0000'+String(i).padStart(2,'0');
      if (n===3) {
        if (options.missingNest===i) return;
        key=options.filled?.includes(i) ? 'D3FE5E17' : '8583FA9A';
      }
      if (n===5) {
        if (options.missingDoor===i) return;
        const open=options.opened?.includes(i);
        if (open) count++;
        key=options.unknownDoor===i ? 'DEADBEEF' : open ? open5[i] : shut5[i];
      }
      if (n===6) {
        if (options.missingVein===i) return;
        const type=[0,1,0,2,0,2,2,0,1,1,1,2][i];
        key=options.unknownVein===i ? 'DEADBEEF' : i<(options.mined||0) ? mined[type] : veins[type];
      }
      if (n===10) {
        if (options.missingHive===i) return;
        key=options.unknownHive===i ? 'D22D0024' : [0,2].includes(i) ? 'D7ACB8A2' : 'C79C01B0';
      }
      if (n===11) {
        if (options.missingMerm===i) return;
        key=options.unknownMerm===i ? 'DEADBEEF' : options.standing?.includes(i) ? 'A123E099' :
          options.seated?.includes(i) ? '886D26E1' : 'F4B92939';
        if (key==='A123E099') count++;
      }
      if (n===12) key=options.awake===i ? 'BDE5CBE5' : '92F59F5D';
      if (n===15 && i===3) key='0B8A5FAC';
      if (n===2 && i<(options.cleared||0)) key='A3EB41CC';
      if (n===15 && options.awake && i===4) key='30639F07';
      if (n===16) key=i<(options.rescued||0) ? 'BE779703' : 'E17848BF';
      if (n===17) key=i===1 ? '4F76BC72' : '31F616EC';
      if (n===18) key=i<(options.surfaced||0) ? 'C0FFEE00' : [1,3,6,7].includes(i) ? '9C4351ED' : '32A547B3';
      if (n===19) key='78440BC0';
      if (n===20) key=i<(options.built||0) ? builtImages[i] :
        (i===0||i===2?'D4339709':'91B211EF');

      if (n===21) {
        const tree=item([93.4,54.4],'C40DEE5C','decoy');
        tree.style.width='8.8%';tree.style.height='11.5875%';
        if(options.found) {item([74.6,64.6],'8723B19E','found');return;}
        if(options.missing) return;
        key='445EB89F';
      }
      if (n===22) {
        if (options.missing && i===1) return;
        key=options.collected?.includes(i) ? picked[i] : gear[i];
        if (key===picked[i]) count++;
        if (options.unexpected && i===2) key='DEADBEEF';
      }
      if (n===23) {
        if (options.lit?.includes(i)) {count++;key='FEED1234';}
        else key=torches[i];
      }
      const target=item(point,key,'target');
      if (n===23) {
        target.style.width='1.4875%';target.style.height='3.15%';
        target.lag=options.lag;
        target.ignore=options.miss===i;
      }
      if (n===6) {
        target.style.width='3.0125%';
        target.style.height='4.725%';
      }
      if (n===5) {
        target.style.width=[6.0125,5.425,6.0125,3.4875,5.425][i]+'%';
        target.style.height=[5.65,5.4625,5.65,5.25,5.4625][i]+'%';
        target.taps=options.partial?.[i]||0;
        target.ignore=options.ignore||0;
        target.lag=options.lag;
      }
      if (n===3) {
        target.style.width='3.0875%';
        target.style.height='1.7375%';
      }
      if (n===21) {
        target.style.width='6.225%';target.style.height='5.925%';
      }
      if (n===20) {
        target.style.width='3.35%';
        target.style.height='1.8%';
      }
      if (n===19) {
        target.style.width='1.8125%';
        target.style.height='1.25%';
        if (i<(options.visited||0)) {land(i);target.visited=true;}
      }
      if (n===18) {
        target.style.width='2.1125%';
        target.style.height='0.8625%';
      }
      if (n===22) {
        target.style.width=[1.6375,1.6625,2.9125][i]+'%';
        target.style.height=[1.6875,1.5625,1.3375][i]+'%';
      }
      target.index=i;
      if (n===11) {
        target.style.width='4.8875%';
        target.style.height='3.6375%';
        target.lag=options.lag;
        target.ignore=options.ignore||0;
        target.redraw=options.redraw;
      }
      if (n===12) {
        target.style.width='4.075%';
        target.style.height='3.2625%';
        target.lag=options.lag;
        target.ignore=options.miss===i ? 1 : 0;
        target.selected=options.selected?.includes(i);
        if (target.selected) count++;
      }
      if (n===10) {
        target.style.width='3.5625%';
        target.style.height='5.475%';
        target.sequence=options.sequence?.[i]||[];
        target.lag=options.lag;
        setBees(target,options.bees?.[i]||0);
      }
      if (n===17) {
        target.style.width='6.075%';
        target.style.height='9.1625%';
        target.style.transform='translate(-10%, -28%)';
      }
    });
    if (n===17) {
      item([18,55],'31F616EC','decoy');
      if (options.partial) {
        const first=box.querySelector('[data-role="target"]');
        first.style.backgroundImage='url(/static/DEADBEEF)';
        count=1;
      }
    }
    if (n===18) {
      count=options.surfaced||0;
      item([44.8,23.1],'A123E099','decoy');
      item([66,45],'9C4351ED','decoy');
      item([85.2,67.1],'32A547B3','decoy');
    }
    if (n===19) {
      count=options.visited||0;
      item([65,60],'A7CA0AB7','decoy');
      item([37,80],'78440BC0','decoy');
    }
    if(n===22) {
      item([22,27],gear[1],'decoy');
      item([74.6,64.6],'8723B19E','decoy');
      if(options.found) item([66,30],'20C6586C','wolfgang');
    }
    // Castles persist when the final construction opens the Deerclops puzzle.
    if (n===21) anchors[20].forEach((point,i)=>item(point,builtImages[i],'decoy'));
    if (n===20) {
      count=options.built||0;
      anchors[19].forEach((point,i)=>{item(point,'78440BC0','decoy');land(i);});
      item([12.5,15.9],'7556D61F','decoy');
      item([40,24],'0C32E5CF','decoy');
      item([17,16],'91B211EF','decoy');
      if (!options.missing) {
        const bucket=item([11.2,15.6],'0C32E5CF','bucket');
        bucket.style.width='1.7875%';
        bucket.style.height='1.3375%';
      }
    }
    if (n===16) {
      count=options.rescued||0;
      item([83.8,54],'5B121A8C','decoy');
      item([5,83],'66EC1E1C','decoy');
      item([42,42],'E17848BF','decoy');
    }
    if(n===3) {
      count=options.filled?.length || 0;
      // The last loose egg on a real 6/7 board followed all the rabbit holes.
      if (options.reordered) {
        item(anchors[4][0],'EB3DE215','decoy');
        const house=item([1,28],'1DAADB20','decoy');
        house.style.width='3.4875%';
        house.style.height='5.25%';
      }
      for (let i=0;i<7-count-Number(held);i++) {
        const egg=item(options.reordered && i===0 ? [1.1,32.4] : [5+i*5,70],'B95A3769','egg');
        egg.style.width='1.8625%';
        egg.style.height='1.2875%';
        egg.delay=options.pickupDelay;
      }
    }
    if(n===6) {
      mining=options;
      count=options.mined||0;
      charges=options.charges||0;
      if (!charges && !options.noPick) addPick();
    }
    if((n===3 && !options.reordered) || n===6) item(anchors[n+1][0],'11111111','decoy');
    if(n===2) item([51,71],'11111111','decoy');
    if(n===12) {
      // On the live map, the tree and the alert hound overlap two sleepers.
      for(const [x,y,w,h,key] of [[96,25,6.075,9.1625,'31F616EC'],[14,44,4.075,3.2625,'9E18243D'],
        [92,25,4.075,3.2625,'BDE5CBE5'],[90.6,70,3.0125,4.725,'5DFEFD12']]) {
        const other=item([x,y],key,'decoy');
        other.style.width=w+'%'; other.style.height=h+'%';
        box.prepend(other);
      }
    }
    if(options.open) show();
  };
  function finish() {
    results.push(current);
    if (window.animateGift) {
      // The reward tab hides itself after about 3.8 seconds. A gift on
      // the table can appear first, and a scroll read can still be stale.
      const day=current;
      const showGift=()=>{
        byId('opengift').hidden=false;
        if (window.animateGift==='escape') {
          original(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})),20);
        }
        original(()=>{
          byId('opengift').hidden=true;
          box.style.pointerEvents='none';
          original(()=>{
            box.style.pointerEvents='';
            if (window.animateGift==='stay' || day===31) return;
            if (day===19) byId('close-button').addEventListener('click',()=>setup(day+1),{once:true});
            else setup(day+1);
          },25);
        },58);
      };
      if (day===20) {
        item([47.6,47.6],'4C9E1D0C','gift');
        original(showGift,8);
      } else showGift();
    }
    else if(window.reward || current===31) byId('opengift').hidden=false;
    else setup(current+1);
  }
  box.querySelector('.panel-background').onclick=e=>{
    const el=[...box.querySelectorAll('.dynamic-element')].find(el=>{
      if(current===21 && el.dataset.role==='decoy') return false;
      const r=el.getBoundingClientRect();
      return e.clientX>=r.x && e.clientX<=r.right && e.clientY>=r.y && e.clientY<=r.bottom;
    });
    if (el?.id==='scroll'){
      if (window.animateGift && (!byId('opengift').hidden || box.style.pointerEvents==='none'))
        throw Error('Read the scroll during the reward transition');
      show();return;
    }
    actions.push([current,el?.dataset.role,el?.index]);
    if(window.breakAt===actions.length) document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    if(!el || el.dataset.role==='decoy' || window.freeze) return;
    if (current===3 && el.dataset.role==='egg') {
      if (held) throw Error('Already carrying an egg');
      const pickup=()=>{held=true;el.remove();};
      if(el.delay) original(pickup,el.delay);
      else pickup();
      return;
    }
    if (current===6 && el.dataset.role==='pick') {
      if (charges) throw Error('Pickaxe already held');
      charges=mining.durability||19;
      el.remove();
      return;
    }
    if (current===3) {
      if (!held || !el.style.backgroundImage.includes('8583FA9A')) throw Error('Invalid egg placement');
      held=false;
    }
    if (current===6) {
      const type=veins.findIndex(key=>el.style.backgroundImage.includes(key));
      if (type<0) throw Error('Tapped a mined vein');
      if (!charges) return;
      if (!--charges && !mining.noPick) {
        // Replacement tools are appended after the logs, sometimes after a delay.
        if (mining.lag) original(()=>{if(current===6) addPick();},mining.lag);
        else addPick();
      }
      el.taps=(el.taps||0)+1;
      if (el.taps===6) {
        el.style.backgroundImage='url(/static/'+mined[type]+')';
        if (++count===anchors[6].length) finish();
      }
      return;
    }
    if (current===7) {if(++steps===4)finish();return;}
    if (current===10) {
      if (box.style.pointerEvents==='none' || el.bees.length===2) throw Error('Premature or unnecessary hive click');
      const total=el.sequence.shift() ?? (el.bees.length===3 ? 1 : el.bees.length+1);
      const update=()=>{
        setBees(el,total);
        box.style.pointerEvents='';
        if ([...box.querySelectorAll('[data-role="target"]')].every(h=>h.bees.length===2)) finish();
      };
      if (el.lag) {
        box.style.pointerEvents='none';
        original(update,el.lag);
      } else update();
      return;
    }
    if (current===11) {
      if (box.style.pointerEvents==='none') throw Error('Merm still changing pose');
      if (el.style.backgroundImage.includes('A123E099')) throw Error('Tapped a standing Merm');
      if (el.ignore>0) {el.ignore--;return;}
      const rise=()=>{
        box.style.pointerEvents='';
        const seated=el.style.backgroundImage.includes('886D26E1');
        el.style.backgroundImage=seated ? 'url(/static/A123E099)' : 'url(/static/886D26E1)';
        if (seated && ++count===6 && !window.stayAtMerms) finish();
      };
      if (el.redraw) {
        const replacement=el.cloneNode();
        replacement.index=el.index;
        if (el.index===0) el.style.backgroundImage='url(/static/DEADBEEF)';
        else el.style.backgroundImage='none';
        original(()=>{
          el.replaceWith(replacement);
          replacement.style.backgroundImage='url(/static/886D26E1)';
        },el.redraw);
        return;
      }
      if (el.lag) {
        box.style.pointerEvents='none';
        original(rise,el.lag);
      } else rise();
      return;
    }
    if (current===12) {
      if (box.style.pointerEvents==='none') throw Error('Hound map still busy');
      if (!el.style.backgroundImage.includes('92F59F5D')) throw Error('Tapped an awake hound');
      if (el.ignore) {el.ignore--;return;}
      const select=()=>{
        box.style.pointerEvents='';
        // A selection leaves the image unchanged, even on the completed map.
        if (!el.selected && ++count===6) finish();
        el.selected=true;
      };
      if (el.lag) {
        box.style.pointerEvents='none';
        original(select,el.lag);
      } else select();
      return;
    }
    if (current===15) {
      if (el.dataset.role==='crafted'){finish();return;}
      if (el.index!==steps) return;
      if (++steps===4) item([20,62],'CAB01234','crafted');
      return;
    }
    if (current===31) {
      if (box.style.pointerEvents==='none' || el.visited) throw Error('Repeated or premature visit');
      const {options,index}=el;
      if (options.miss===index && !el.missed) { el.missed=true; return; }
      const visit=()=>{
        box.style.pointerEvents='';
        el.visited=true;
        if (!options.still) {
          el.style.left='49%'; el.style.top='47%';
        }
        if (++count===9 && !options.stay) {
          if (options.delayGift) original(finish,options.delayGift);
          else finish();
        }
      };
      if (options.lag) {
        box.style.pointerEvents='none';
        original(visit,options.lag);
      } else visit();
      return;
    }
    if (current===30) {
      const {options,index}=el;
      if (box.style.pointerEvents==='none') throw Error('Tapped during watch animation');
      if (el.dataset.role==='tools') {
        if (held || index!==count) throw Error('Wrong tool pickup');
        held=true;
        el.remove();
        return;
      }
      if (!held) throw Error('Attempted repair without tools');
      if (options.miss===index && !el.missed) { el.missed=true; return; }
      held=false;
      const repair=()=>{
        box.style.pointerEvents='';
        if (options.remove) el.remove();
        else el.style.backgroundImage='url(/static/FEED0030)';
        if (++count<5) placeTools(options);
        else if (!options.stay) finish();
      };
      if (options.lag) {
        box.style.pointerEvents='none';
        original(repair,options.lag);
      } else repair();
      return;
    }
    if (current===29) {
      if (box.style.pointerEvents==='none') throw Error('Clicked while Woby was eating');
      const {index:i,options}=el;
      if (!i) {
        if (held) throw Error('Selected Woby twice');
        held=true;
        el.remove();
        return;
      }
      if (!held) throw Error('Food before Woby');
      if (options.miss===i && !el.missed) { el.missed=true; return; }
      const eat=()=>{
        box.style.pointerEvents='';
        if (options.replace) el.style.backgroundImage='url(/static/CAFE0029)';
        else el.remove();
        if (--count===0 && !options.stay) finish();
      };
      if (options.lag) {
        box.style.pointerEvents='none';
        original(eat,options.lag);
      } else eat();
      return;
    }
    if (current===28) {
      if (el.dataset.role!=='target' || box.style.pointerEvents==='none') throw Error('Missed den or busy map');
      if (el.index===4) {
        if (box.querySelectorAll('[data-role="spider"]').length!==11) throw Error('Wrong number of spiders');
        if (!el.options.stay) finish();
        return;
      }
      const update=()=>{
        setSpiders(el,(el.childrenOut.length+1)%5);
        box.style.pointerEvents='';
      };
      if (el.options.lag) {
        box.style.pointerEvents='none';
        original(update,el.options.lag);
      } else update();
      return;
    }
    if (current===27) {
      if (box.style.pointerEvents==='none') throw Error('Tapped during balloon repaint');
      const {index:i,remaining,options}=el;
      if (!remaining) throw Error('Popped a floating balloon');
      if (el.getAnimations().some(a=>a.playState==='running')) throw Error('Tapped a bouncing balloon');
      const r=el.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      const [cx,cy]=options.bounce===i ? [0.5,0.90] :
        remaining===1 ? [0.42,0.71] : remaining===2 ? [0.6,0.81] : [0.5,0.90];
      if (options.missCentre===i && Math.abs(x-cx)<0.05) {
        // The map may redraw the same frame even after a missed click.
        el.remove();
        balloon(i,remaining,options);
        return;
      }
      if (Math.abs(x-cx)>0.14 || Math.abs(y-cy)>0.055) return;
      // The map can animate the existing deflated sprite without replacing
      // its element or URL. Only the last tap creates the floating layers.
      if (options.bounce===i && remaining>1) {
        el.style.transformOrigin='50% 95%';
        if (options.animate) el.animate([{transform:'scale(1.06)'},{transform:'scale(1)'}],32);
        else {
          el.style.transform='scale(1.06)';
          original(()=>{el.style.transform='';},3);
        }
        el.remaining--;
        return;
      }
      box.style.pointerEvents='none';
      original(()=>{
        el.remove();
        if (options.gap && remaining>1) original(()=>balloon(i,remaining-1,options),options.gap);
        else if (remaining>1 || !options.remove) balloon(i,remaining-1,options);
        box.style.pointerEvents='';
        if (remaining===1 && ++count===11 && !options.stay) finish();
      },options.lag || 3);
      return;
    }
    if (current===26) {
      if (box.style.pointerEvents==='none') throw Error('Tapped during WX-78 repaint');
      const {index:i,taken,options}=el;
      const r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      if (el.style.backgroundImage.includes('BADC0FFE')) throw Error('Unrecognized WX-78 part');
      if ((i===0 && Math.abs(x-0.5)<0.11) || (i===2 && x<0.5) || (i===3 && x>0.47) || (i===4 && x>0.61)) return;
      if (y<0.12 || y>0.8) return;
      if (options.miss===i && !el.missed) { el.missed=true; return; }
      if (i!==0 && !taken.has(0)) return;
      if (i===4 && taken.size!==4) return;
      if (options.handsFirst && i===1 && !(taken.has(2) && taken.has(3))) return;
      if (!options.handsFirst && (i===2 || i===3) && !taken.has(1)) return;
      box.style.pointerEvents='none';
      original(()=>{
        taken.add(i);
        el.remove();
        item([66,30+i],wx[i][0],'decoy');
        box.style.pointerEvents='';
        if (taken.size===5 && !options.stay) original(finish,options.giftDelay || 0);
      },options.lag || 3);
      return;
    }
    if (current===25) {
      if (box.style.pointerEvents==='none') throw Error('Tapped while chopping');
      const r=el.getBoundingClientRect(), options=el.options;
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      const pickup=el.dataset.role==='axe';
      if (pickup && held) throw Error('Already holding an axe');
      if (pickup && (x<0.52 || y<0.24 || y>0.75)) return;
      if (!pickup && (!held || Math.abs(x-0.5)>0.14 || y<0.28 || y>0.7)) return;
      if (!pickup && options.miss===el.index && !el.missed) { el.missed=true; return; }
      box.style.pointerEvents='none';
      original(()=>{
        box.style.pointerEvents='';
        el.remove();
        held=pickup;
        if (pickup) return;
        item(anchors[25][el.index],'DEAD1234','stump');
        if (++count===6) {
          if (!options.stay) finish();
        } else placeAxe(options);
      },options.lag || 3);
      return;
    }
    if (current===24) {
      if (box.style.pointerEvents==='none') throw Error('Clicked a moving goose');
      const r=el.getBoundingClientRect(), options=el.options;
      if (options.stay && count===6) return;
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      const [cx,cy]=options.poses ? poses[count] : [0.51,options.wing ? 0.71 : 0.26];
      if (Math.abs(x-cx)>0.05 || Math.abs(y-cy)>0.06) return;
      box.style.pointerEvents='none';
      el.remove();
      original(()=>{
        box.style.pointerEvents='';
        if (++count===(options.route?.length || 6) && !options.stay) {
          if (options.giftDelay) original(finish,options.giftDelay);
          else finish();
          if (options.persist) placeGoose(options);
        } else placeGoose(options);
      },options.lag || 3);
      return;
    }
    if (current===23) {
      if (box.style.pointerEvents==='none') throw Error('Torch map busy');
      const pickup=el.dataset.role==='lighter';
      if (pickup===held) throw Error('Expected alternating lighter and torch taps');
      const r=el.getBoundingClientRect();
      if (Math.abs(e.clientX-r.left-r.width/2)>r.width*0.12 ||
          Math.abs((e.clientY-r.top)/r.height-(pickup?0.61:0.55))>0.1) throw Error('Missed solid area');
      const update=()=>{
        box.style.pointerEvents='';
        held=pickup;
        if (pickup) return;
        if (el.ignore) {el.ignore=false;return;}
        if (!el.style.backgroundImage.includes(torches[el.index])) throw Error('Tapped a lit torch');
        if (!window.keepSticks) el.style.backgroundImage='url(/static/FEED1234)';
        if (++count===5 && !window.stayOnTorches) finish();
      };
      if (el.lag) {box.style.pointerEvents='none';original(update,el.lag);}
      else update();
      return;
    }
    if (current===22) {
      if (box.style.pointerEvents==='none' || !el.style.backgroundImage.includes(gear[el.index])) throw Error('Unexpected gear click');
      const r=el.getBoundingClientRect();
      const dx=(e.clientX-r.left)/r.width,dy=(e.clientY-r.top)/r.height;
      if ((el.index===2 && dx>0.4) || (el.index===0 && dy<0.5)) throw Error('Missed solid area');
      el.style.backgroundImage='url(/static/'+picked[el.index]+')';
      if (++count===3) {
        item([66,30],'20C6586C','wolfgang');
        if(window.tableReward) item([47.6,47.6],'4C9E1D0C','present');
        else if(!window.stayOnWorkout) finish();
      }
      return;
    }
    if (current===21) {
      if (box.style.pointerEvents==='none') throw Error('Grove still loading');
      const r=el.getBoundingClientRect();
      if (Math.abs(e.clientX-r.left-110)>9 || Math.abs(e.clientY-r.top-133)>9) throw Error('Missed the eye');
      el.remove();
      item([74.6,64.6],'8723B19E','found');
      if(window.tableReward) item([47.5,47.9],'54D1BC1D','present');
      else if(!window.stayInGrove) finish();
      return;
    }
    if (current===20) {
      if (box.style.pointerEvents==='none') throw Error('Map is busy');
      if (el.dataset.role==='bucket') {
        if (held) throw Error('Already holding bucket');
        held=true;
        return;
      }
      if (el.index!==count) throw Error('Wrong pile or duplicate castle');
      if (!held) return;
      const r=el.getBoundingClientRect();
      if ((e.clientY-r.y)/r.height<0.56) throw Error('Above sand pile');
      box.style.pointerEvents='none';
      original(()=>{
        box.style.pointerEvents='';
        el.style.backgroundImage='url(/static/'+builtImages[el.index]+')';
        if (++count===5 && !window.stayOnBeach) finish();
      },20);
      return;
    }
    if (current===19) {
      if (el.visited || box.style.pointerEvents==='none') throw Error('Repeated or premature seed click');
      const r=el.getBoundingClientRect();
      if (Math.abs(e.clientX-r.x-r.width/2)>8 || Math.abs(e.clientY-r.y-r.height/2)>8) throw Error('Missed seeds');
      el.taps=(el.taps||0)+1;
      box.style.pointerEvents='none';
      original(()=>{
        box.style.pointerEvents='';
        if (el.taps===[5,2,7][el.index]) {
          el.visited=true;
          land(el.index);
          if (++count===3) finish();
        }
      },20);
      return;
    }
    if (current===18) {
      const r=el.getBoundingClientRect();
      const x=(e.clientX-r.x)/r.width, y=(e.clientY-r.y)/r.height;
      if (x<0.35 || x>0.65 || y<0.55 || y>0.8) throw Error('Missed bubble');
      if (el.style.backgroundImage.includes('C0FFEE00')) throw Error('Already surfaced');
      el.style.backgroundImage='url(/static/C0FFEE00)';
      if (++count===9) finish();
      return;
    }
    if (current===17) {
      const r=box.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>=r.right) throw Error('Outside board');
      if (el.taps || el.style.backgroundImage.includes('DEADBEEF')) throw Error('Duplicate or unexpected target');
      el.taps=1;
      if (++count===3) finish();
      return;
    }
    if (current===16) {
      if (!el.style.backgroundImage.includes('E17848BF')) throw Error('Already rescued');
      el.taps=(el.taps||0)+1;
      if (el.taps===[13,7,18][el.index]) {
        el.style.backgroundImage='url(/static/BE779703)';
        if (++count===3) finish();
      }
      return;
    }
    if (current===5) {
      const i=el.index, r=el.getBoundingClientRect();
      const dx=(e.clientX-r.left)/r.width, dy=(e.clientY-r.top)/r.height;
      if (!el.style.backgroundImage.includes(shut5[i])) throw Error('Door already open');
      if (Math.abs(dx-[.31,.36,.31,.59,.64][i])>.08 || dy<.63 || dy>.90) throw Error('Missed door');
      if (box.style.pointerEvents==='none') throw Error('Door still busy');
      if (el.ignore>0) {el.ignore--;return;}
      const knock=()=>{
        box.style.pointerEvents='';
        if (++el.taps===3) {
          el.style.backgroundImage='url(/static/'+open5[i]+')';
          if (++count===5 && !window.stayAtDoors) finish();
        }
      };
      if (el.lag) {
        box.style.pointerEvents='none';
        original(knock,el.lag);
      } else knock();
      return;
    }
    el.taps=(el.taps||0)+1;
    if (current===1 && el.taps<4) return;
    const end={1:'D71124E4',2:'A3EB41CC',3:'D3FE5E17',4:'0AC3B47B',8:'5B8C9C2A',9:'27E4923A',13:'64FEC2E3',14:'D08E961A'};
    if (end[current]) el.style.backgroundImage='url(/static/'+end[current]+')';
    if (++count===anchors[current].length)finish();
  };
  setup(1);
}

(async()=>{
  assert.deepEqual(anchors.map(a=>a.length),[0,11,16,7,9,5,12,15,9,7,5,6,6,8,12,5,3,3,9,3,5,1,3,5,1,6,5,11,5,7,5,9]);
  assert.deepEqual(anchors[31],[[18,32.9],[61,31.1],[66,30],[86.3,49.3],[88.4,47.6],[52,59.5],[54.5,58],[75.7,83.9],[80,83]]);
  assert.deepEqual(anchors[30],[[92.3,62.7],[80,92],[94.4,23.9],[41.6,30.7],[10.1,80.4]]);
  assert.deepEqual(anchors[29],[[48,85.4],[41.9,86.6],[76,80],[67.3,55.9],[80.4,26],[7,29],[18,37]]);
  assert.deepEqual(anchors[28],[[67.6,43],[74.1,38.5],[77,38],[80,37],[76.6,43]]);
  assert.deepEqual(anchors[27],[[61,16.9],[97,30],[9.6,34.7],[28,47],[91.2,51.8],[29,75.8],[59,84],[57.3,85],[86,85.4],[20,90],[72,91.4]]);
  assert.deepEqual(anchors[26],[[59,41],[38,25.2],[92.7,64.6],[73,25.6],[91.5,24.8]]);
  assert.deepEqual(anchors[25],[[10.9,17.1],[13.2,16.8],[9.3,15.8],[12.5,15.9],[14.1,16.4],[17.3,16.6]]);
  assert.deepEqual(anchors[24],[[61.1,18.2]]);
  assert.deepEqual(anchors[23],[[59,22.7],[7.3,30.3],[12,33],[34,66.7],[59,71]]);
  assert.deepEqual(anchors[22],[[87,28],[54.7,36.9],[48,57.9]]);
  assert.deepEqual(anchors[21],[[93.5,54]]);
  assert.deepEqual(anchors[20],[[25,16.2],[31.9,17],[44.6,14.6],[60.9,14.8],[87.6,17.9]]);
  assert.deepEqual(anchors[19],[[77,59],[91,83],[32,87]]);
  assert.deepEqual(anchors[18],[[44.5,22.4],[37.6,27.4],[36.2,27.9],[45.3,31.8],[44.4,32.8],[48.4,33.6],[51.5,34.5],[45.8,34.7],[86.3,66]]);
  assert.deepEqual(anchors[17],[[96,25],[-2.7,53],[93,83]]);
  assert.deepEqual(anchors[16],[[88,57.3],[90.61,59.1],[1,85.6]]);
  assert.deepEqual(anchors[11],[[44.8,23.1],[25.3,25.9],[46.6,26.1],[55.9,30.1],[45.4,36.9],[41.3,38.1]]);
  assert.deepEqual(anchors[12],[[94,27],[77,35],[92,37],[12,42],[92,68],[7,76]]);
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:920,height:640}});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.route('**/*',r=>r.request().resourceType()==='document' ?
      r.fulfill({contentType:'text/html',body:html}) : r.abort());
    // Synthetic alpha masks exercise partially inflated balloons and a
    // floating one whose string and shadow still touch the ground.
    await page.route('**/static/BADD000*',route=>{
      const [cx,cy,rx,ry]=[[50,24,41,21],[42,71,37,19],[60,81,26,12]][+route.request().url().slice(-1)];
      return route.fulfill({contentType:'image/svg+xml',body:
        `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
          <path d="M50 96 L${cx} ${cy}" stroke="black" stroke-width="2"/>
          <ellipse cx="50" cy="96" rx="39" ry="2"/>
          <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></svg>`});
    });
    const init=async()=>{
      await page.goto('https://fixture.invalid/');
      await page.evaluate(fixture,{anchors,hints,zh});
      await page.addScriptTag({content:source});
    };
    await init();
    const panel=page.locator('#feast-navigator');
    const control=id=>panel.locator('#'+id);
    async function click(id) {
      await control(id).click();
      await page.waitForFunction(()=>document.querySelector('#feast-navigator').shadowRoot.getElementById('stop').disabled);
      return control('message').innerText();
    }
    // Map measurements independent of the script's list; place the last bush outside the viewport.
    await page.evaluate(()=>{
      setup(2);
      const map=document.querySelector('#openmap');
      const points=[[56.7,35.9],[38.1,74.8],[83.3,92.2],[68.2,25.7],[31.1,34.3],[2.2,60.3],[3.1,49.4],[62.8,63.1],
        [85.1,35.7],[81.5,56.2],[94.1,33.3],[20.2,26.7],[33.8,92.6],[88.4,87.5],[95.4,22.8],[15.7,86.3]];
      map.style.width='2400px';map.style.height='2400px';
      map.querySelectorAll('[data-role="target"]').forEach((el,i)=>{
        el.style.left=points[i][0]+'%';el.style.top=points[i][1]+'%';
        el.style.width='1.975%';el.style.height='1.925%';
      });
      window.scrollTo(700,1300);
      window.reward=true;
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    const berries=await page.evaluate(()=>actions.map(a=>a[2]));
    assert.equal(berries.length,16);
    assert.equal(new Set(berries).size,16);
    await init();
    await page.evaluate(()=>{setup(2);window.freeze=true;});
    assert.match(await click('one'),/没有观察到/);
    assert.match(await control('progress').innerText(),/ 1 \/ 31/);
    await init();
    // Reproduce the four open doors on the saved map at 33% scale.
    await page.evaluate(()=>{
      setup(5,{opened:[0,1,2,4],lag:18});
      const box=document.getElementById('openmap');
      box.style.width=box.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('signal').innerText(),/4 \/ 5/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),Array(3).fill([5,'target',3]));

    await init();
    await page.evaluate(()=>setup(5,{opened:[0,1,2,4],partial:{3:2},ignore:3}));
    assert.match(await click('one'),/进入下一关/);
    assert.deepEqual(await page.evaluate(()=>actions),Array(4).fill([5,'target',3]));

    await init();
    await page.evaluate(()=>{setup(5,{opened:[0,1,2,4]});window.stayAtDoors=true;});
    assert.match(await click('one'),/5 扇门都已打开/);
    assert.match(await click('one'),/600/);
    assert.equal(await page.evaluate(()=>actions.length),3);

    await init();
    for (const opts of [{missingDoor:3},{unknownDoor:3}]) {
      await page.evaluate(o=>setup(5,o),opts);
      assert.match(await click('one'),/未能核对全部/);
      assert.equal(await page.evaluate(()=>actions.length),0);
    }
    await page.evaluate(()=>{setup(5,{opened:[0,1,2,4]});window.freeze=true;});
    assert.match(await click('one'),/最左侧的窄屋/);
    assert.deepEqual(await page.evaluate(()=>actions),Array(6).fill([5,'target',3]));

    // At 33% zoom the first two veins were clear and no pickaxe was on the ground.
    await init();
    await page.evaluate(()=>{
      setup(6,{mined:2,charges:2,durability:13,lag:14});
      const box=document.getElementById('openmap');
      box.style.width=box.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('signal').innerText(),/2 \/ 12/);
    assert.match(await click('one'),/^新礼盒已出现/);
    const mineActions=await page.evaluate(()=>actions);
    assert.deepEqual(mineActions[0],[6,'target',2]);
    assert.equal(mineActions.filter(a=>a[1]==='pick').length,5);
    assert.ok(mineActions.every(a=>a[1]==='pick' || (a[1]==='target' && a[2]>=2)));

    // A tool can remain held past the old 15-click cutoff.
    await init();
    await page.evaluate(()=>setup(6,{durability:100}));
    assert.match(await click('one'),/进入下一关/);
    assert.deepEqual(await page.evaluate(()=>actions.filter(a=>a[1]!=='target').map(a=>a[1])),['pick']);

    await init();
    for (const opts of [{missingVein:4},{unknownVein:11}]) {
      await page.evaluate(o=>setup(6,o),opts);
      assert.match(await click('one'),/未能核对全部 12 处金矿/);
    }
    await page.evaluate(()=>setup(6,{mined:12}));
    assert.match(await click('one'),/地图呈现完成状态/);
    assert.equal(await page.evaluate(()=>actions.length),0);

    await init();
    await page.evaluate(()=>{setup(6);window.freeze=true;});
    assert.match(await click('one'),/未确认拿到镐子/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[1])),['pick']);

    await init();
    await page.evaluate(()=>{
      setup(6,{noPick:true});
      // An unrelated small sprite between the houses and logs is not a tool.
      const fake=document.querySelector('[data-role="target"]').cloneNode();
      fake.dataset.role='decoy';
      fake.style.cssText='left:94%;top:42%;background-image:url(/static/DEADBEEF)';
      document.querySelectorAll('[data-role="decoy"]')[1].before(fake);
    });
    assert.match(await click('one'),/矿石没有继续变化/);
    assert.deepEqual(await page.evaluate(()=>actions),Array(11).fill([6,'target',0]));

    // The stalled map had 2, 3, 0, 0, 0 bees. A tap can leave a count
    // unchanged, and the second hive can jump straight from three to one.
    await init();
    await page.evaluate(()=>{
      setup(10,{bees:[2,3,0,0,0],sequence:{1:[3,1,2],2:[3,1,2]}});
      const box=document.getElementById('openmap');
      box.style.width=box.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('signal').innerText(),/2 · 3 · 0 · 0 · 0/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[1,1,1,2,2,2,3,3,4,4]);

    await init();
    await page.evaluate(()=>setup(10,{bees:[2,1,2,2,2],lag:55}));
    assert.match(await click('one'),/进入下一关/);
    assert.deepEqual(await page.evaluate(()=>actions),[[10,'target',1]]);

    await init();
    await page.evaluate(()=>setup(10,{bees:[2,2,2,2,2]}));
    assert.match(await click('one'),/地图呈现完成状态/);
    for (const opts of [{missingHive:4},{unknownHive:2}]) {
      await page.evaluate(o=>setup(10,o),opts);
      assert.match(await click('one'),/未能核对全部 5 个大蜂窝/);
    }
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(10,{bees:[2,3,0,0,0]});window.freeze=true;});
    assert.match(await click('one'),/第 2 个蜂窝仍有 3 只蜜蜂/);
    assert.deepEqual(await page.evaluate(()=>actions),Array(4).fill([10,'target',1]));

    // 33% zoom, five prone Merms and one already upright on the stalled board.
    await init();
    await page.evaluate(()=>{
      setup(11,{standing:[4],lag:110});
      const box=document.getElementById('openmap');
      box.style.width=box.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('signal').innerText(),/已站直 1 \/ 6/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[0,0,1,1,2,2,3,3,5,5]);
    assert.equal(await page.locator('[data-role="target"][style*="A123E099"]').count(),6);

    await init();
    await page.evaluate(()=>setup(11,{standing:[4,5],seated:[3]}));
    assert.match(await click('one'),/进入下一关/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[0,0,1,1,2,2,3]);

    await init();
    await page.evaluate(()=>{
      setup(11,{standing:[0,1,3,4,5],seated:[2],ignore:1});
      window.stayAtMerms=true;
    });
    assert.match(await click('one'),/6 只鱼人都已站直/);
    assert.match(await control('signal').innerText(),/6 \/ 6/);
    assert.match(await click('one'),/节日潘趣茶几/);
    assert.deepEqual(await page.evaluate(()=>actions),Array(2).fill([11,'target',2]));

    await init();
    for (const opts of [{missingMerm:4},{unknownMerm:2}]) {
      await page.evaluate(o=>setup(11,o),opts);
      assert.match(await click('one'),/未能核对全部 6 只鱼人/);
    }
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(11,{standing:[0,1]});window.freeze=true;});
    assert.match(await click('one'),/第 3 只鱼人仍未站直/);
    assert.deepEqual(await page.evaluate(()=>actions),Array(3).fill([11,'target',2]));

    // Two separate repaints outlast the old pose and verification timeouts combined.
    await init();
    await page.evaluate(()=>{
      setup(11,{standing:[2,3,4,5],redraw:140});
      window.reward=true;
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[0,0,1,1]);

    // The missing pose only comes back after the second scroll recheck.
    await init();
    await page.evaluate(()=>{
      setup(11,{standing:[0,1,2,3,4],unknownMerm:5});
      window.reward=true;
      let reads=0;
      document.getElementById('close-button').addEventListener('click',()=>{
        if (++reads===3) document.querySelector('[style*="DEADBEEF"]').style.backgroundImage='url(/static/886D26E1)';
      });
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),[[11,'target',5]]);

    await init();
    await page.evaluate(()=>{
      setup(12,{lag:60});
      const box=document.getElementById('openmap');
      box.style.width=box.style.height='1333px';
      window.reward=true;
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[0,1,2,3,4,5]);
    await init();
    await page.evaluate(()=>{setup(12,{miss:1,selected:[0,3]});window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[0,1,2,3,4,5,0,1]);
    await init();
    await page.evaluate(()=>setup(12,{awake:2}));
    assert.match(await click('one'),/未能核对全部 6 只睡着的猎犬/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(12);window.freeze=true;});
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.equal(await page.evaluate(()=>actions.length),12);
    assert.match(await control('progress').innerText(),/11 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(12,{selected:[0,1,3,4,5]});});
    assert.match(await click('one'),/进入下一关/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[0,1,2]);
    await init();
    await page.evaluate(()=>{setup(12);window.breakAt=1;});
    assert.match(await click('one'),/已停止/);
    assert.equal(await page.evaluate(()=>actions.length),1);

    await init();
    await page.evaluate(()=>setup(15,{older:true,awake:true}));
    await click('scan');
    assert.match(await control('heading').innerText(),/15/);
    assert.match(await control('signal').innerText(),/疑似/);
    await click('one');
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(16,{open:true,rescued:1}); window.reward=true;
      document.querySelector('#scroll-line-container').textContent='平原上面来闲逛，小牛脱困要帮忙！';
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.match(await control('heading').innerText(),/16.*小牛脱困/);
    assert.match(await control('signal').innerText(),/3 \/ 3/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[...Array(7).fill(1),...Array(18).fill(2)]);
    await init();
    await page.evaluate(()=>setup(16,{rescued:3}));
    assert.match(await click('one'),/地图呈现完成状态/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(16);window.freeze=true;});
    assert.match(await click('one'),/牛毛堆仍未变化/);
    assert.equal(await page.evaluate(()=>actions.length),32);
    await init();
    await page.evaluate(()=>{
      setup(17,{open:true,partial:true});
      document.querySelector('#scroll-line-container').textContent='针叶林里好朋友！\n绿色丛中藏得好！';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/17.*树精守卫/);
    assert.match(await control('signal').innerText(),/2 \/ 3/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),[[17,'target',1],[17,'target',2]]);
    await init();
    await page.evaluate(()=>{setup(17);window.freeze=true;});
    assert.match(await click('one'),/没有观察到/);
    assert.equal(await page.evaluate(()=>actions.length),3);
    assert.match(await control('progress').innerText(),/16 \/ 31/);
    await init();
    await page.evaluate(()=>{
      setup(18,{open:true,surfaced:4});
      document.querySelector('#scroll-line-container').textContent='那些泡泡是个啥？\n快来沼泽走一趟，\n让咱上来透口气！';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/18.*沼泽气泡/);
    assert.match(await control('signal').innerText(),/5 \/ 9/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[4,5,6,7,8]);
    assert.match(await control('progress').innerText(),/18 \/ 31/);
    await init();
    await page.evaluate(()=>setup(18,{surfaced:9}));
    assert.match(await click('one'),/未识别到气泡/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(18);window.freeze=true;});
    assert.match(await click('one'),/没有观察到/);
    assert.equal(await page.evaluate(()=>actions.length),9);
    assert.match(await control('progress').innerText(),/17 \/ 31/);
    await init();
    await page.evaluate(()=>{
      setup(19,{open:true,visited:1});
      document.querySelector('#scroll-line-container').textContent='我们肚子有点饿，\n一群乌鸦满天过！\n地上散着一大堆';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/19.*引来乌鸦/);
    assert.match(await control('signal').innerText(),/1 \/ 3/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[1,1,2,2,2,2,2,2,2]);
    assert.match(await control('progress').innerText(),/19 \/ 31/);
    await init();
    await page.evaluate(()=>setup(19,{visited:3}));
    assert.match(await click('one'),/地图呈现完成状态/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(19);document.querySelector('[data-role="target"]').remove();});
    assert.match(await click('one'),/未找到全部/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(19);window.freeze=true;});
    assert.match(await click('one'),/未见乌鸦/);
    assert.equal(await page.evaluate(()=>actions.length),32);
    assert.match(await control('progress').innerText(),/18 \/ 31/);
    await init();
    await page.evaluate(()=>{
      setup(20,{open:true,built:2,held:true});
      document.querySelector('#scroll-line-container').textContent='工具快快收集齐！\n建起堡垒高又大，\n一场雨来全融化！';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/20.*建造沙堡/);
    assert.match(await control('signal').innerText(),/2 \/ 5/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[2,3,4]);
    assert.match(await control('progress').innerText(),/20 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(20,{built:3});window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2]??a[1])),[3,'bucket',3,4]);
    await init();
    await page.evaluate(()=>{setup(20,{built:4,held:true});window.stayOnBeach=true;});
    await click('scan');
    assert.match(await control('signal').innerText(),/4 \/ 5/);
    assert.match(await click('one'),/5 座沙堡.*奖励/);
    assert.deepEqual(await page.evaluate(()=>actions),[[20,'target',4]]);
    assert.match(await control('progress').innerText(),/地图完成 20 \/ 31/);
    assert.match(await control('signal').innerText(),/5 \/ 5/);
    await click('all');
    assert.equal(await page.evaluate(()=>actions.length),1);
    await init();
    await page.evaluate(()=>{
      setup(20,{built:4,held:true});
      window.stayOnBeach=true;
      document.querySelectorAll('[data-role="target"]')[3].style.backgroundImage='url(/static/BAADF00D)';
    });
    await click('one');
    assert.deepEqual(await page.evaluate(()=>actions),[[20,'target',4]]);
    assert.match(await control('progress').innerText(),/19 \/ 31/);
    assert.match(await control('signal').innerText(),/请核对海滩/);
    await init();
    await page.evaluate(()=>setup(20,{built:5}));
    assert.match(await click('one'),/5 座沙堡.*奖励/);
    await page.evaluate(()=>setup(20,{missing:true}));
    assert.match(await click('one'),/未找到.*沙桶/);
    await page.evaluate(()=>{setup(20);document.querySelector('[data-role="target"]').remove();});
    assert.match(await click('one'),/未能核对/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(20);window.freeze=true;});
    assert.match(await click('one'),/沙堆未变成沙堡/);
    assert.equal(await page.evaluate(()=>actions.length),2);
    assert.match(await control('progress').innerText(),/19 \/ 31/);
    await init();
    await page.evaluate(()=>{
      setup(21,{open:true});
      document.querySelector('#scroll-line-container').textContent='满身鹿角一只眼？ 我藏得可真是妙';
      window.tableReward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/21.*独眼巨鹿/);
    assert.match(await control('signal').innerText(),/已定位独眼/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),[[21,'target',0]]);
    assert.match(await control('progress').innerText(),/21 \/ 31/);
    await init();
    await page.evaluate(()=>{
      setup(21);
      window.stayInGrove=true;
      const map=document.querySelector('#openmap');
      map.style.pointerEvents='none';
      setTimeout(()=>{map.style.pointerEvents='';},50);
    });
    assert.match(await click('one'),/Festive Mini Sign/);
    assert.match(await control('progress').innerText(),/地图完成 21 \/ 31/);
    await click('all');
    assert.deepEqual(await page.evaluate(()=>actions),[[21,'target',0]]);
    await init();
    await page.evaluate(()=>setup(21,{found:true}));
    assert.match(await click('one'),/巨鹿已走出/);
    await page.evaluate(()=>setup(21,{missing:true}));
    assert.match(await click('one'),/未能核对/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(21);window.freeze=true;});
    assert.match(await click('all'),/没有观察到/);
    assert.deepEqual(await page.evaluate(()=>actions),[[21,'target',0]]);
    assert.match(await control('progress').innerText(),/20 \/ 31/);
    await init();
    await page.evaluate(()=>setup(20,{built:5}));
    await click('scan');
    await page.evaluate(()=>{
      setup(21,{open:true});
      const next=document.querySelector('#arrow-right');
      next.disabled=false;
      next.onclick=()=>{};
    });
    assert.match(await click('one'),/翻页超时/);
    assert.match(await control('heading').innerText(),/等待读取/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>{
      setup(21,{open:true});
      document.querySelector('#arrow-left').click();
      const next=document.querySelector('#arrow-right');
      const advance=next.onclick;
      next.onclick=()=>setTimeout(advance,55);
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/21.*独眼巨鹿/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>{
      setup(22,{open:true});
      document.querySelector('#scroll-line-container').textContent='找齐壶铃、实心球、哑铃，我就又生龙活虎！';
      window.tableReward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/22.*沃尔夫冈/);
    assert.match(await control('signal').innerText(),/0 \/ 3/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),[0,1,2].map(i=>[22,'target',i]));
    assert.match(await control('progress').innerText(),/22 \/ 31/);
    await init();
    await page.evaluate(()=>{
      setup(22,{collected:[0,2]});
      window.stayOnWorkout=true;
    });
    await click('scan');
    assert.match(await control('signal').innerText(),/2 \/ 3/);
    assert.match(await click('all'),/巨型姜饼猪屋/);
    assert.match(await control('progress').innerText(),/地图完成 22 \/ 31/);
    await click('one');
    assert.deepEqual(await page.evaluate(()=>actions),[[22,'target',1]]);
    await init();
    await page.evaluate(()=>setup(22,{found:true,collected:[0,1,2]}));
    assert.match(await click('one'),/沃尔夫冈已现身/);
    await page.evaluate(()=>setup(22,{missing:true}));
    assert.match(await click('one'),/未能核对全部器材/);
    await page.evaluate(()=>setup(22,{unexpected:true}));
    assert.match(await click('one'),/未能核对全部器材/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(22);window.freeze=true;});
    assert.match(await click('one'),/器材状态未变化/);
    assert.deepEqual(await page.evaluate(()=>actions),[[22,'target',0]]);
    await init();
    await page.evaluate(()=>{
      setup(23,{open:true,lag:35});
      document.querySelector('#scroll-line-container').textContent='地上插着根根木棒。我的宝贝能让它们更亮，“咔哒”一声，火苗就旺！';
      const box=document.getElementById('openmap');
      box.style.width=box.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/23.*薇洛/);
    assert.match(await control('signal').innerText(),/5 \/ 5/);
    assert.match(await click('one'),/^新礼盒已出现/);
    const fireActions=indices=>indices.flatMap(i=>[[23,'lighter',undefined],[23,'target',i]]);
    assert.deepEqual(await page.evaluate(()=>actions),fireActions([0,1,2,3,4]));
    assert.match(await control('progress').innerText(),/23 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(23,{lit:[0,2,3],miss:1});window.reward=true;});
    await click('scan');
    assert.match(await control('signal').innerText(),/2 \/ 5/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),fireActions([1,4,1]));
    await init();
    await page.evaluate(()=>{setup(23);window.keepSticks=window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),fireActions([0,1,2,3,4]));
    await init();
    await page.evaluate(()=>setup(23,{missing:true}));
    assert.match(await click('one'),/未找到右下方的打火机/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(23,{lit:[0,1,2,3]});window.stayOnTorches=true;});
    assert.match(await click('one'),/没有观察到/);
    assert.match(await control('progress').innerText(),/22 \/ 31/);
    assert.match(await click('one'),/未找到待点火把/);
    assert.deepEqual(await page.evaluate(()=>actions),fireActions([4]));
    await init();
    await page.evaluate(()=>{setup(23);window.freeze=true;});
    assert.match(await click('one'),/第 1 支火把未变化/);
    assert.deepEqual(await page.evaluate(()=>actions),fireActions([0,1,2,3,4,0]));
    await init();
    await page.evaluate(()=>{setup(23);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),[[23,'lighter',undefined]]);
    await init();
    await page.evaluate(()=>{
      setup(24,{open:true,changed:true,lag:35});
      document.querySelector('#scroll-line-container').textContent='追只野鹅满场忙！我会不停换地方！被找到六回就累瘫，我就落到地面上。';
      const box=document.getElementById('openmap');
      box.style.width=box.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/24.*追踪野鹅/);
    assert.match(await control('signal').innerText(),/已定位野鹅/);
    assert.match(await click('one'),/^新礼盒已出现/);
    const birdActions=indices=>indices.map(i=>[24,'target',i]);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([0,1,2,3,4,5]));
    assert.match(await control('progress').innerText(),/24 \/ 31/);
    await init();
    // Six observed positions from the interrupted chase, then a simulated
    // fresh position on the same scroll before a gift is awarded.
    const route24=[[61.1,18.2],[55.4,24.4],[58.1,33.4],[71.7,36.5],[51.3,45.3],[39.7,57.4],[71,57]];
    await page.evaluate(route=>{
      setup(24,{route,changed:true,lag:15});
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
      window.reward=true;
    },route24);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([0,1,2,3,4,5,6]));
    assert.match(await control('progress').innerText(),/24 \/ 31/);
    await init();
    await page.evaluate(route=>{
      setup(24,{route,changed:true});
      window.animateGift=true;
      window.breakAt=8;
    },route24);
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),[...birdActions([0,1,2,3,4,5,6]),[25,'axe',0]]);
    assert.deepEqual(await page.evaluate(()=>results),[24]);
    await init();
    // A delayed gift takes precedence over an apparent seventh position.
    await page.evaluate(()=>{setup(24,{persist:true,giftDelay:32});window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([0,1,2,3,4,5]));
    await init();
    // Continual motion without a reward cannot trigger endless extensions.
    await page.evaluate(route=>setup(24,{route:[...route,...route]}),route24);
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.equal(await page.evaluate(()=>actions.length),12);
    assert.match(await control('progress').innerText(),/23 \/ 31/);
    await init();
    // A lingering sprite on the next scroll is no longer a target.
    await page.evaluate(()=>setup(24,{persist:true}));
    await click('one');
    assert.match(await control('heading').innerText(),/25/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([0,1,2,3,4,5]));
    await init();
    await page.evaluate(()=>{setup(24,{found:4,wing:true,changed:true});window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([4,4,5,5]));
    await init();
    await page.evaluate(()=>{setup(24,{found:1,poses:true});window.reward=true;});
    // The saved pose is off-centre. Simulate unavailable image data for it,
    // then provide different transparent masks on each subsequent move.
    await page.route('**/static/FADE000*',route=>{
      const [cx,cy]=[[25,45],[65,65],[32,28],[76,44]][Number(route.request().url().slice(-1))-2];
      return route.fulfill({contentType:'image/svg+xml',body:
        `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="${cx}" cy="${cy}" r="7"/></svg>`});
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([1,2,3,4,5]));
    // Repaint the target while the previous pose's image is still loading.
    await init();
    await page.evaluate(()=>{setup(24,{found:1,poses:true});window.reward=true;});
    let repaint=true;
    await page.route('**/static/0DFA9B9C',async route=>{
      if (repaint) {
        repaint=false;
        await page.evaluate(()=>setup(24,{found:2,poses:true}));
      }
      await route.abort();
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([2,3,4,5]));
    await page.unroute('**/static/0DFA9B9C');
    await page.unroute('**/static/FADE000*');
    for (const options of [{missing:true},{duplicate:true}]) {
      await init();
      await page.evaluate(opts=>setup(24,opts),options);
      assert.match(await click('one'),/无法确认野鹅/);
      assert.equal(await page.evaluate(()=>actions.length),0);
    }
    await init();
    await page.evaluate(()=>setup(24,{stay:true}));
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([0,1,2,3,4,5,6,6]));
    assert.match(await control('progress').innerText(),/23 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(24);window.freeze=true;});
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([0,0]));
    await init();
    await page.evaluate(()=>{setup(24);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),birdActions([0]));
    await init();
    const chops=(indices,first=0)=>indices.flatMap((i,k)=>[[25,'axe',first+k],[25,'target',i]]);
    await page.evaluate(()=>{
      setup(25,{open:true,lag:30,reskin:true});
      document.querySelector('#scroll-line-container').textContent='先别急着刀斧入库！这趟差事得找几把才行。砍光那片褐色树丛，只为这一个幽灵。';
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/25.*褐色树丛/);
    assert.match(await control('signal').innerText(),/6 \/ 6/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),chops([0,1,2,3,4,5]));
    assert.match(await control('progress').innerText(),/25 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(25,{held:true,cut:[0,2,5],miss:3});window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),[[25,'target',1],...chops([3],4),[25,'target',3],...chops([4],5)]);
    await init();
    await page.evaluate(()=>setup(25,{cut:[0,1,2,3,4],stay:true}));
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),chops([5],5));
    assert.match(await control('progress').innerText(),/24 \/ 31/);
    await init();
    await page.evaluate(()=>setup(25,{cut:[0,1,2,3,4,5]}));
    assert.match(await click('one'),/未找到左上角/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>setup(25,{missing:true}));
    assert.match(await click('one'),/褐色树未变化/);
    assert.deepEqual(await page.evaluate(()=>actions),[[25,'target',0],[25,'target',0]]);
    await init();
    await page.evaluate(()=>{setup(25);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),[[25,'axe',0]]);
    await init();
    const wxActions=indices=>indices.map(i=>[26,'target',i]);
    await page.evaluate(()=>{
      setup(26,{open:true,lag:32,giftDelay:24});
      document.querySelector('#scroll-line-container').textContent='照着说明书来探索！噢，那可真是壮观！从底到顶依次找，两只手可以互换！';
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/26.*WX-78/);
    assert.match(await control('signal').innerText(),/5 \/ 5/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),wxActions([0,1,2,3,4]));
    assert.match(await control('progress').innerText(),/26 \/ 31/);
    for (const hand of [2,3]) {
      await init();
      await page.evaluate(i=>{setup(26,{taken:[0,1,i]});window.reward=true;},hand);
      assert.match(await click('one'),/^新礼盒已出现/);
      assert.deepEqual(await page.evaluate(()=>actions),wxActions([5-hand,4]));
    }
    for (const options of [{handsFirst:true},{miss:0},{miss:1},{miss:2},{miss:4}]) {
      await init();
      await page.evaluate(opts=>{setup(26,opts);window.reward=true;},options);
      assert.match(await click('one'),/^新礼盒已出现/,JSON.stringify(options));
      assert.equal(await page.evaluate(()=>actions.every(a=>a[1]==='target')),true);
    }
    await init();
    await page.evaluate(()=>setup(26,{unknown:true}));
    assert.match(await click('one'),/未找到 WX-78/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>setup(26,{taken:[0,1,2,3],stay:true}));
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.match(await control('progress').innerText(),/25 \/ 31/);
    assert.deepEqual(await page.evaluate(()=>actions),wxActions([4]));
    await init();
    await page.evaluate(()=>{setup(26);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),wxActions([0]));
    await init();
    const balloonActions=remaining=>remaining.flatMap((n,i)=>Array.from({length:n},()=>[27,'target',i]));
    const inflation=[4,1,3,2,5,3,2,3,1,2,4];
    await page.evaluate(()=>{
      setup(27,{open:true,lag:18,remaining:Array(11).fill(3)});
      document.querySelector('#scroll-line-container').textContent='我们个个泄了气，都想好好透透气。可别给我们充太满，不然“砰”！千万留意！';
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/27.*气球/);
    assert.match(await control('signal').innerText(),/11 \/ 11/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),balloonActions(Array(11).fill(3)));
    assert.match(await control('progress').innerText(),/27 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(27);window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),balloonActions(inflation));
    await init();
    const bouncing=[8,...Array(10).fill(3)];
    await page.evaluate(remaining=>{
      setup(27,{remaining,bounce:0,layers:true});
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1000px';
      window.reward=true;
    },bouncing);
    await click('scan');
    assert.match(await control('signal').innerText(),/11 \/ 11/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),balloonActions(bouncing));
    await init();
    await page.evaluate(()=>{
      setup(27,{remaining:[7,...Array(10).fill(0)],bounce:0,animate:true,layers:true});
      window.reward=true;
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),balloonActions([7]));
    await init();
    // Feedback alone cannot confirm a lift or allow unlimited taps.
    await page.evaluate(()=>setup(27,{remaining:[20,...Array(10).fill(0)],bounce:0,layers:true}));
    assert.match(await click('one'),/仍未确认飘起/);
    assert.equal(await page.evaluate(()=>actions.length),12);
    assert.match(await control('progress').innerText(),/26 \/ 31/);
    await init();
    // Issue #1: resume with ten balloons grounded at reduced map size.
    const resumed=[3,3,3,3,3,3,3,3,0,3,3];
    await page.evaluate(remaining=>{
      setup(27,{remaining,missCentre:0,layers:true,lag:18});
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1000px';
      window.reward=true;
    },resumed);
    await click('scan');
    assert.match(await control('signal').innerText(),/10 \/ 11/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),balloonActions([6,...resumed.slice(1)]));
    await init();
    // The panel can accept input before the next frame is inserted. The
    // first download of that frame can fail independently of the redraw.
    let frameRequests=0;
    await page.route('**/static/BADD0002',route=>++frameRequests===1 ? route.abort() : route.fallback());
    await page.evaluate(()=>{
      setup(27,{remaining:[3,...Array(10).fill(0)],gap:12,layers:true});
      window.reward=true;
    });
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.ok(frameRequests>=2);
    assert.deepEqual(await page.evaluate(()=>actions),balloonActions([3]));
    await page.unroute('**/static/BADD0002');
    await init();
    const partial=[0,2,0,0,1,0,1,3,0,0,0];
    await page.evaluate(remaining=>{setup(27,{remaining,remove:true});window.reward=true;},partial);
    await click('scan');
    assert.match(await control('signal').innerText(),/4 \/ 11/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),balloonActions(partial));
    await init();
    await page.evaluate(()=>setup(27,{remaining:[1,...Array(10).fill(0)],stay:true}));
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),[[27,'target',0]]);
    assert.match(await control('progress').innerText(),/26 \/ 31/);
    await init();
    await page.evaluate(()=>setup(27,{unknown:0}));
    assert.match(await click('one'),/无法确认第 1 个气球/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>{
      setup(27);window.freeze=true;window.taps=[];
      document.querySelector('[data-role="target"]').style.transformOrigin='50% 95%';
      document.querySelector('.panel-background').addEventListener('click',e=>{
        if (actions.length) taps.push([e.clientX,e.clientY].join(','));
      });
    });
    assert.match(await click('one'),/第 1 个气球.*无响应/);
    assert.equal(await page.evaluate(()=>new Set(taps).size),5);
    assert.equal(await page.evaluate(()=>actions.length),5);
    await init();
    await page.evaluate(()=>{setup(27);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),[[27,'target',0]]);
    await init();
    const spiderActions=indices=>indices.map(i=>[28,'target',i]);
    await page.evaluate(()=>{
      setup(28,{open:true,lag:21});
      document.querySelector('#scroll-line-container').textContent='一切为了女王陛下！井井有条好安排！替她凑齐一打孩子，再把她本尊点出来！';
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/28.*蜘蛛女王/);
    assert.match(await control('signal').innerText(),/小蜘蛛 0 \/ 11/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),spiderActions([0,0,0,0,1,1,1,1,2,2,2,4]));
    assert.match(await control('progress').innerText(),/28 \/ 31/);
    for (const counts of [[3,1,2,2],[4,4,4,4],[0,4,4,4],[4,0,3,4]]) {
      await init();
      await page.evaluate(counts=>{setup(28,{counts});window.reward=true;},counts);
      assert.match(await click('one'),/^新礼盒已出现/);
      assert.equal(await page.evaluate(()=>actions.filter(a=>a[2]===4).length),1);
    }
    await init();
    await page.evaluate(()=>setup(28,{counts:[4,3,2,2],stay:true}));
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),spiderActions([4]));
    assert.match(await control('progress').innerText(),/27 \/ 31/);
    await init();
    await page.evaluate(()=>setup(28,{missing:4}));
    assert.match(await click('one'),/未能核对蜘蛛巢/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>{setup(28);window.freeze=true;});
    assert.match(await click('one'),/未能核对蜘蛛巢/);
    assert.deepEqual(await page.evaluate(()=>actions),spiderActions([0]));
    await init();
    await page.evaluate(()=>{setup(28);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),spiderActions([0]));
    await init();
    const wobyActions=indices=>indices.map(i=>[29,'target',i]);
    await page.evaluate(()=>{
      setup(29,{open:true,lag:22,replace:true});
      document.querySelector('#scroll-line-container').textContent='几份吓人的零嘴！多喂她一些吧！吃顿怪物大餐，她就会长得好大！';
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/29.*沃比/);
    assert.match(await control('signal').innerText(),/食物 6 \/ 6/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),wobyActions([0,1,2,3,4,5,6]));
    assert.match(await control('progress').innerText(),/29 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(29,{held:true,eaten:[1,3,5],miss:2});window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),wobyActions([2,4,6,2]));
    await init();
    await page.evaluate(()=>setup(29,{eaten:[2,3,4,5],stay:true}));
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),wobyActions([0,1,6]));
    assert.match(await control('progress').innerText(),/28 \/ 31/);
    await init();
    await page.evaluate(()=>setup(29,{eaten:[1,2,3,4,5,6]}));
    assert.match(await click('one'),/未找到怪物肉/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>{setup(29);window.breakAt=2;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),wobyActions([0,1]));
    await init();
    const repairs=indices=>indices.flatMap((i,j)=>[[30,'tools',5-indices.length+j],[30,'target',i]]);
    await page.evaluate(()=>{
      setup(30,{open:true,lag:24,shifted:true});
      document.querySelector('#scroll-line-container').textContent='有张脸，有几只手，肚里齿轮塞得满满。记得备好工具，不然要折腾好多年！';
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/30.*怀表/);
    assert.match(await control('signal').innerText(),/怀表 5 \/ 5/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),repairs([0,1,2,3,4]));
    assert.match(await control('progress').innerText(),/30 \/ 31/);
    await init();
    await page.evaluate(()=>{setup(30,{fixed:[0,2],held:true,miss:1,remove:true});window.reward=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions),[[30,'target',1],[30,'target',1],...repairs([3,4])]);
    await init();
    await page.evaluate(()=>setup(30,{fixed:[0,1,2,3],stay:true}));
    assert.match(await click('one'),/没有观察到新礼盒/);
    assert.match(await control('progress').innerText(),/29 \/ 31/);
    assert.match(await click('one'),/未找到待修怀表/);
    assert.deepEqual(await page.evaluate(()=>actions),repairs([4]));
    await init();
    await page.evaluate(()=>{setup(30);window.freeze=true;});
    assert.match(await click('one'),/怀表未变化/);
    assert.deepEqual(await page.evaluate(()=>actions),[...repairs([0,1,2,3,4]).slice(0,2),[30,'tools',0],[30,'target',0]]);
    await init();
    await page.evaluate(()=>{setup(30);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),[[30,'tools',0]]);
    await init();
    const visits=indices=>indices.map(i=>[31,'target',i]);
    await page.evaluate(()=>{
      setup(31,{open:true,lag:24,delayGift:48});
      document.querySelector('#scroll-line-container').textContent='最后一位冒险家！眼看就要大功告成！挨个去串个门，这个节日季就稳赢！';
      const map=document.querySelector('#openmap');
      map.style.width=map.style.height='1333px';
    });
    await click('scan');
    assert.match(await control('heading').innerText(),/31.*拜访冒险家/);
    assert.match(await control('signal').innerText(),/冒险家 9 \/ 9/);
    assert.match(await click('one'),/已完成全部 31 关/);
    assert.match(await control('progress').innerText(),/31 \/ 31/);
    await page.evaluate(()=>document.getElementById('opengift').hidden=true);
    assert.match(await click('all'),/已完成全部 31 关/);
    assert.deepEqual(await page.evaluate(()=>actions),visits([0,1,2,3,4,5,6,7,8]));
    await init();
    await page.evaluate(()=>setup(31,{visited:[0,2,5,8],miss:4}));
    assert.match(await click('all'),/已完成全部 31 关/);
    assert.deepEqual(await page.evaluate(()=>actions),visits([1,3,4,6,7,4]));
    await init();
    await page.evaluate(()=>setup(31,{still:true,stay:true}));
    assert.match(await click('one'),/未看到最终礼盒/);
    assert.match(await control('progress').innerText(),/30 \/ 31/);
    assert.deepEqual(await page.evaluate(()=>actions),visits([0,1,2,3,4,5,6,7,8]));
    await init();
    await page.evaluate(()=>setup(31,{visited:[0,1,2,3,4,5,6,7,8]}));
    assert.match(await click('all'),/未找到营火旁的冒险家/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>{setup(31);window.breakAt=2;});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>actions),visits([0,1]));
    await init();
    await page.evaluate(()=>setup(32,{open:true}));
    assert.match(await click('one'),/尚未适配/);
    assert.match(await control('heading').innerText(),/32.*待适配/);
    assert.equal(await control('guide').innerText(),hints[32]);
    assert.equal(await page.locator('#scroll-line-container').innerText(),hints[32]);
    assert.equal(await page.locator('#arrow-right').isDisabled(),true);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>document.querySelector('#arrow-left').remove());
    assert.match(await click('scan'),/无法确认关卡编号/);
    assert.doesNotMatch(await control('heading').innerText(),/32/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>setup(2,{gift:true}));
    assert.match(await click('all'),/现有礼盒/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>setup(2,{cleared:15}));
    await click('one');
    assert.deepEqual(await page.evaluate(()=>actions),[[2,'target',15]]);
    // Continue must wait out the reward tab, reread a stale scroll and
    // solve the remaining days without another button press.
    await init();
    await page.evaluate(()=>{setup(19,{visited:2});window.animateGift=true;});
    const continued=await click('all');
    assert.deepEqual(await page.evaluate(()=>results),[19,20,21,22,23,24,25,26,27,28,29,30,31],continued);
    assert.match(continued,/已完成全部 31 关/);
    assert.equal(await page.evaluate(()=>actions.some(a=>!['target','bucket','lighter','axe','tools'].includes(a[1]))),false);
    await init();
    await page.evaluate(()=>{setup(21);window.animateGift='stay';});
    assert.match(await click('all'),/暂无下一条卷轴/);
    assert.deepEqual(await page.evaluate(()=>results),[21]);
    assert.equal(await page.evaluate(()=>actions.length),1);
    await init();
    await page.evaluate(()=>{setup(21);window.animateGift='escape';});
    assert.match(await click('all'),/已停止/);
    assert.deepEqual(await page.evaluate(()=>results),[21]);
    await init();
    await page.evaluate(()=>{setup(21);window.animateGift=true;});
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>results),[21]);
    await init();
    await page.evaluate(()=>{actions.length=0;setup(1);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.equal(await page.evaluate(()=>actions.length),1);
    await init();
    await page.evaluate(()=>{
      setup(3,{reordered:true,filled:[0,1,2,3,4,6],pickupDelay:24});
      document.querySelector('#openmap').style.width='1333px';
      document.querySelector('#openmap').style.height='1333px';
      window.scrollTo(0,210);
      window.reward=true;
    });
    await click('scan');
    assert.match(await control('signal').innerText(),/6 \/ 7/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[1])),['egg','target']);
    assert.equal(await page.evaluate(()=>actions[1][2]),5);
    await init();
    await page.evaluate(()=>setup(3,{missingNest:2}));
    assert.match(await click('one'),/数量不符/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>setup(3,{filled:[0,1,2,3,4,5,6]}));
    await click('one');
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(3,{reordered:true});window.freeze=true;});
    assert.match(await click('all'),/未确认拿到鸟蛋/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[1])),['egg']);
    await init();
    await page.evaluate(()=>{setup(3,{held:true});window.reward=true;});
    await click('scan');
    assert.match(await control('signal').innerText(),/手上有蛋/);
    assert.match(await click('one'),/^新礼盒已出现/);
    assert.equal(await page.evaluate(()=>actions.length),13);
    assert.equal(await page.evaluate(()=>actions[0][1]),'target');
    const handle=await control('handle').boundingBox();
    await page.mouse.move(handle.x+10,handle.y+8);
    await page.mouse.down();
    await page.mouse.move(handle.x-150,handle.y-90,{steps:4});
    await page.mouse.up();
    const moved=await panel.boundingBox();
    assert(moved.x<470);
    await init();
    assert(Math.abs((await panel.boundingBox()).x-moved.x)<2);
    await control('handle').dblclick();
    await page.setViewportSize({width:320,height:425});
    await control('fold').click();
    assert.equal(await control('one').isVisible(),false);
    await control('fold').click();
    const size=await panel.boundingBox();
    assert(size.x>=0 && size.x+size.width<=320);
    await page.setViewportSize({width:920,height:640});
    await page.evaluate(()=>setup(16,{open:true,rescued:1}));
    await click('scan');
    assert.match(await control('signal').innerText(),/1 \/ 3/);
    await page.evaluate(()=>setup(17,{open:true}));
    await click('scan');
    assert.match(await control('signal').innerText(),/3 \/ 3/);
    await page.evaluate(()=>setup(18,{open:true}));
    await click('scan');
    assert.match(await control('signal').innerText(),/9 \/ 9/);
    await page.evaluate(()=>setup(19,{open:true,visited:1}));
    await click('scan');
    assert.match(await control('signal').innerText(),/1 \/ 3/);
    await page.evaluate(()=>setup(20,{open:true,built:2,held:true}));
    await click('scan');
    assert.match(await control('signal').innerText(),/2 \/ 5/);
    await page.evaluate(()=>setup(22,{open:true}));
    await click('scan');
    assert.match(await control('signal').innerText(),/0 \/ 3/);
    if(process.env.PREVIEW_DIR) {
      // Match the guide rows for the localized README screenshots only.
      const guide = control('guide');
      const zhHeight = (await guide.boundingBox()).height;
      const switchLanguage = async () => {
        await control('language').click();
        await click('scan');
      };
      await switchLanguage();
      const height = Math.max(zhHeight, (await guide.boundingBox()).height);
      const capture = async file => {
        await guide.evaluate((el, h) => { el.style.minHeight = h + 'px'; }, height);
        return panel.screenshot({path:path.join(process.env.PREVIEW_DIR,file+'.png')});
      };
      const en = await capture('en');
      await switchLanguage();
      const zh = await capture('zh');
      // The PNG IHDR stores width and height at bytes 16 through 23.
      assert.deepEqual(zh.subarray(16,24), en.subarray(16,24), 'README preview sizes differ');
    }
    await init();
    const msg=await click('all');
    const run=await page.evaluate(()=>({results,wrong:actions.filter(a=>!a[1]||a[1]==='decoy'),taps:actions.length}));
    console.log({msg,...run,errors});
    assert.deepEqual(run.results,Array.from({length:31},(_,i)=>i+1));
    assert.deepEqual(run.wrong,[]);
    assert.deepEqual(errors,[]);
    assert.match(msg,/已完成全部 31 关|All 31 puzzles complete/);
    assert.match(await control('heading').innerText(),/31/);
    assert.ok(await page.locator('#openscroll').isHidden());
    console.log('PASS: scroll, solved map, stale gift, partial map, Escape, held egg, reordered eggs, delayed pickup, missing nest, gift, drag, resize, 31 simulated levels, final camp visits, moving watch tools, Woby and both kinds of food, Spider Queen, variable balloon inflation, partial WX-78 and interchangeable hands, overlapping trees and respawning axes, moving Weregoose, delayed and unresponsive Merms, partial and completed workouts, missing gear and unresponsive targets, hidden and revealed Deerclops, slow scroll, sandcastles and bucket recovery, seed piles and delayed crows, marsh bubbles, calf rescue, edge Treeguards, unknown scroll');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
