// Run with Node.js and playwright-core installed. All pages below are local fixtures.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.resolve(__dirname, '../finders-feast.user.js'),'utf8');
const anchors = [...source.split('const landmarks = [')[1].split('].map(row')[0].matchAll(/'([0-9., -]*)'/g)]
  .map(m => m[1] ? m[1].split(' ').map(pair => pair.split(',').map(Number)) : []);
const hints = ['','planks sand','globes sixteen','fragile glare','carrots hole','gumdrops knocks','stones tool','tall sideways','ammunition round','rickety lit','combs duo','fins upright','fang lullaby','smoke poke','gills dozen','hibernating beastie','A roam on the plains, our calves need extracting!','Some coniferous friends!\namongst all the greens!', 'What are all those bubbles?\nCome visit these marshes,\nmake us come up for air!', "We feel a mite peckish,\na murder's inbound!\nstrewn over the ground!", 'Gather up all your tools!\nThen build up fortresses\nThat dissolve in the rain!', 'All antlers, one eye?\nI have hidden most finely', 'Find bell, ball and weights,\nand I’ll be about!', 'Another riddle'];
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
  let current, view, held, charges, count, steps;
  const box = byId('openmap');
  const next = byId('arrow-right');
  const back = byId('arrow-left');
  const original = window.setTimeout.bind(window);
  const time = performance.now.bind(performance);
  performance.now = () => time()*65;
  window.setTimeout = (fn,ms) => original(fn,ms >= 60 ? 2 : ms);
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
  const gear=['4539ECB9','EECE4566','A15F74BA'];
  const picked=['D5D6016F','BB1A085C','3D8B535F'];
  const builtImages=['C55B98EC','F8E73FDF','F8E73FDF','5AF75677','5AF75677'];
  window.results=[]; window.actions=[];
  window.setup=(n,options={})=>{
    current=n; view=options.older ? 1 : n;
    held=!!options.held; charges=0; steps=0; count=0;
    byId('openscroll').hidden=true;byId('opengift').hidden=!options.gift;
    box.querySelectorAll('.dynamic-element').forEach(el=>el.remove());
    item([47.9,49],'12345678','scroll').id='scroll';
    if (n>22) {
      if (options.open) show();
      return;
    }
    if (n===3 || n===6) item(anchors[n-1][0],'11111111','decoy');
    anchors[n].forEach((point,i)=>{
      let key='AA0000'+String(i).padStart(2,'0');
      if (n===12) key='92F59F5D';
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
      const target=item(point,key,'target');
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
    if(n===3) for(let i=0;i<(held?6:7);i++) item([5+i*5,70],'ABCD1234','egg');
    if(n===6) item([88,47],'1234ABCD','pick');
    if(n===3 || n===6) item(anchors[n+1][0],'11111111','decoy');
    if(n===2) item([51,71],'11111111','decoy');
    if(options.open) show();
  };
  function finish() {
    results.push(current);
    if(window.reward) byId('opengift').hidden=false;
    else if (current===22) current=view=23; // leave the finished workout visible
    else setup(current+1);
  }
  box.querySelector('.panel-background').onclick=e=>{
    const el=[...box.querySelectorAll('.dynamic-element')].find(el=>{
      if(current===21 && el.dataset.role==='decoy') return false;
      const r=el.getBoundingClientRect();
      return e.clientX>=r.x && e.clientX<=r.right && e.clientY>=r.y && e.clientY<=r.bottom;
    });
    if (el?.id==='scroll'){show();return;}
    actions.push([current,el?.dataset.role,el?.index]);
    if(window.breakAt===actions.length) document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    if(!el || el.dataset.role==='decoy' || window.freeze) return;
    if (current===3 && el.dataset.role==='egg') {if(!held){held=true;el.remove();}return;}
    if (current===6 && el.dataset.role==='pick') {charges=15;return;}
    if (current===3) {if(!held)return;held=false;}
    if (current===6 && !charges--) return;
    if (current===7) {if(++steps===4)finish();return;}
    if (current===10) {
      const [x,y]=anchors[10][el.index];
      item([x+2,y+1],'8F19039C','bee').classList.add('floating-bee');
      if(++steps===10)finish();
      return;
    }
    if (current===15) {
      if (el.dataset.role==='crafted'){finish();return;}
      if (el.index!==steps) return;
      if (++steps===4) item([20,62],'CAB01234','crafted');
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
    if(current===5 && e.clientY < el.getBoundingClientRect().top+19)return;
    el.taps=(el.taps||0)+1;
    if (el.taps<({1:4,5:3,6:5,11:3}[current]||1)) return;
    const end={1:'D71124E4',2:'A3EB41CC',3:'D3FE5E17',4:'0AC3B47B',6:'5DFEFD12',8:'5B8C9C2A',9:'27E4923A',11:'A123E099',13:'64FEC2E3',14:'D08E961A'};
    if (end[current]) el.style.backgroundImage='url(/static/'+end[current]+')';
    if (++count===anchors[current].length)finish();
  };
  setup(1);
}

(async()=>{
  assert.deepEqual(anchors.map(a=>a.length),[0,11,16,7,9,5,12,15,9,7,5,6,6,8,12,5,3,3,9,3,5,1,3]);
  assert.deepEqual(anchors[22],[[87,28],[54.7,36.9],[48,57.9]]);
  assert.deepEqual(anchors[21],[[93.5,54]]);
  assert.deepEqual(anchors[20],[[25,16.2],[31.9,17],[44.6,14.6],[60.9,14.8],[87.6,17.9]]);
  assert.deepEqual(anchors[19],[[77,59],[91,83],[32,87]]);
  assert.deepEqual(anchors[18],[[44.5,22.4],[37.6,27.4],[36.2,27.9],[45.3,31.8],[44.4,32.8],[48.4,33.6],[51.5,34.5],[45.8,34.7],[86.3,66]]);
  assert.deepEqual(anchors[17],[[96,25],[-2.7,53],[93,83]]);
  assert.deepEqual(anchors[16],[[88,57.3],[90.61,59.1],[1,85.6]]);
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:920,height:640}});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.route('**/*',r=>r.request().resourceType()==='document' ?
      r.fulfill({contentType:'text/html',body:html}) : r.abort());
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
    assert.match(await click('one'),/新礼盒/);
    const berries=await page.evaluate(()=>actions.map(a=>a[2]));
    assert.equal(berries.length,16);
    assert.equal(new Set(berries).size,16);
    await init();
    await page.evaluate(()=>{setup(2);window.freeze=true;});
    assert.match(await click('one'),/没有观察到/);
    assert.match(await control('progress').innerText(),/ 1 \/ 22/);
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
    assert.match(await click('one'),/新礼盒/);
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
    assert.match(await click('one'),/新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),[[17,'target',1],[17,'target',2]]);
    await init();
    await page.evaluate(()=>{setup(17);window.freeze=true;});
    assert.match(await click('one'),/没有观察到/);
    assert.equal(await page.evaluate(()=>actions.length),3);
    assert.match(await control('progress').innerText(),/16 \/ 22/);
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
    assert.match(await click('one'),/新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[4,5,6,7,8]);
    assert.match(await control('progress').innerText(),/18 \/ 22/);
    await init();
    await page.evaluate(()=>setup(18,{surfaced:9}));
    assert.match(await click('one'),/未识别到气泡/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>{setup(18);window.freeze=true;});
    assert.match(await click('one'),/没有观察到/);
    assert.equal(await page.evaluate(()=>actions.length),9);
    assert.match(await control('progress').innerText(),/17 \/ 22/);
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
    assert.match(await click('one'),/新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[1,1,2,2,2,2,2,2,2]);
    assert.match(await control('progress').innerText(),/19 \/ 22/);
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
    assert.match(await control('progress').innerText(),/18 \/ 22/);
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
    assert.match(await click('one'),/新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2])),[2,3,4]);
    assert.match(await control('progress').innerText(),/20 \/ 22/);
    await init();
    await page.evaluate(()=>{setup(20,{built:3});window.reward=true;});
    assert.match(await click('one'),/新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions.map(a=>a[2]??a[1])),[3,'bucket',3,4]);
    await init();
    await page.evaluate(()=>{setup(20,{built:4,held:true});window.stayOnBeach=true;});
    await click('scan');
    assert.match(await control('signal').innerText(),/4 \/ 5/);
    assert.match(await click('one'),/5 座沙堡.*奖励/);
    assert.deepEqual(await page.evaluate(()=>actions),[[20,'target',4]]);
    assert.match(await control('progress').innerText(),/地图完成 20 \/ 22/);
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
    assert.match(await control('progress').innerText(),/19 \/ 22/);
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
    assert.match(await control('progress').innerText(),/19 \/ 22/);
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
    assert.match(await click('one'),/新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),[[21,'target',0]]);
    assert.match(await control('progress').innerText(),/21 \/ 22/);
    await init();
    await page.evaluate(()=>{
      setup(21);
      window.stayInGrove=true;
      const map=document.querySelector('#openmap');
      map.style.pointerEvents='none';
      setTimeout(()=>{map.style.pointerEvents='';},50);
    });
    assert.match(await click('one'),/Festive Mini Sign/);
    assert.match(await control('progress').innerText(),/地图完成 21 \/ 22/);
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
    assert.match(await control('progress').innerText(),/20 \/ 22/);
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
    assert.match(await click('one'),/新礼盒/);
    assert.deepEqual(await page.evaluate(()=>actions),[0,1,2].map(i=>[22,'target',i]));
    assert.match(await control('progress').innerText(),/22 \/ 22/);
    await init();
    await page.evaluate(()=>{
      setup(22,{collected:[0,2]});
      window.stayOnWorkout=true;
    });
    await click('scan');
    assert.match(await control('signal').innerText(),/2 \/ 3/);
    assert.match(await click('all'),/巨型姜饼猪屋/);
    assert.match(await control('progress').innerText(),/地图完成 22 \/ 22/);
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
    await page.evaluate(()=>setup(23,{open:true}));
    assert.match(await click('one'),/尚未适配/);
    assert.match(await control('heading').innerText(),/23.*待适配/);
    assert.equal(await control('guide').innerText(),hints[23]);
    assert.equal(await page.locator('#scroll-line-container').innerText(),hints[23]);
    assert.equal(await page.locator('#arrow-right').isDisabled(),true);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await page.evaluate(()=>document.querySelector('#arrow-left').remove());
    assert.match(await click('scan'),/无法确认关卡编号/);
    assert.doesNotMatch(await control('heading').innerText(),/23/);
    assert.equal(await page.evaluate(()=>actions.length),0);
    await init();
    await page.evaluate(()=>setup(2,{gift:true}));
    assert.match(await click('all'),/现有礼盒/);
    await page.evaluate(()=>setup(2,{cleared:15}));
    await click('one');
    assert.deepEqual(await page.evaluate(()=>actions),[[2,'target',15]]);
    await init();
    await page.evaluate(()=>{actions.length=0;setup(1);window.breakAt=1;});
    assert.match(await click('all'),/已停止/);
    assert.equal(await page.evaluate(()=>actions.length),1);
    await page.evaluate(()=>{actions.length=0;window.breakAt=0;setup(3,{held:true});window.reward=true;});
    assert.match(await click('one'),/新礼盒/);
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
    assert.deepEqual(run.results,Array.from({length:22},(_,i)=>i+1));
    assert.deepEqual(run.wrong,[]);
    assert.deepEqual(errors,[]);
    assert.match(msg,/未适配|Unsupported/);
    assert.match(await control('heading').innerText(),/23/);
    assert.ok(await page.locator('#openscroll').isHidden());
    console.log('PASS: scroll, solved map, stale gift, partial map, Escape, held egg, gift, drag, resize, 22 simulated levels, partial and completed workouts, missing gear and unresponsive targets, hidden and revealed Deerclops, slow scroll, sandcastles and bucket recovery, seed piles and delayed crows, marsh bubbles, calf rescue, edge Treeguards, unknown scroll');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
