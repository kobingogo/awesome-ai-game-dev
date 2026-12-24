// Node 20+, Playwright. Local browser regression, not a sandbox.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function run() {
  const [input, plan, out] = process.argv.slice(2);
  if (!out) throw Error('usage: node probe.cjs local.html plan.json new-output-dir');
  const cfg = JSON.parse(fs.readFileSync(plan,'utf8'));
  const url = /^https?:/.test(input) ? new URL(input) : pathToFileURL(fs.realpathSync(input));
  if (url.protocol !== 'file:' && !['localhost','127.0.0.1','[::1]'].includes(url.hostname))
    throw Error('use a local target');
  fs.mkdirSync(out);
  const browser = await chromium.launch(process.env.CHROME_CHANNEL ? {channel:process.env.CHROME_CHANNEL} : {});
  const report = {title:cfg.title,notes:cfg.notes,version:browser.version(), viewport:cfg.viewport||{width:1280,height:720}, touch:!!cfg.touch, steps:[], errors:[]};
  try {
    const p = await browser.newPage({viewport:cfg.viewport||{width:1280,height:720},hasTouch:!!cfg.touch});
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>report.errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error') report.errors.push(m.text())});
    const response=await p.goto(url.href);
    if(response && !response.ok()) throw Error('HTTP '+response.status());
    const snap = async name=>p.screenshot({path:path.join(out,name+'.png')});
    if(cfg.ready) await p.locator(cfg.ready).waitFor({state:'visible'});
    await snap('00');
    for(const s of cfg.steps){
      const row={...s};
      for(const key of ['pass','reason','actual','image','perf','resources'])delete row[key];
      report.steps.push(row);
      switch(s.op){
        case 'tap': await p.touchscreen.tap(s.x,s.y); break;
        case 'click': await p.mouse.click(s.x,s.y); break;
        case 'key': await p.keyboard.press(s.key,{delay:s.ms||50}); break;
        case 'wait': await p.waitForTimeout(s.ms); break;
        case 'drag':
          await p.mouse.move(s.x,s.y); await p.mouse.down();
          await p.mouse.move(s.toX,s.toY,{steps:20}); await p.mouse.up(); break;
        case 'sample': {
          if(!Number.isInteger(s.ms)||s.ms<500||s.ms>30000) throw Error('sample ms: 500..30000');
          Object.assign(row,await p.evaluate(require('./sample.cjs'),s.ms));
          break;
        }
        case 'check': {
          const locator=p.locator(s.selector);
          const count=await locator.count();
          if(count!==1){row.actual='';row.reason='匹配元素数 '+count}
          else {
            const result=await locator.evaluate(e=>{
              const rect=e.getBoundingClientRect();
              if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true})||!rect.width||!rect.height)
                return {reason:'元素不可见'};
              let inside=false,hit=false;
              // Non-interactive HUD text can still be visible. Restore before returning.
              const passive=getComputedStyle(e).pointerEvents==='none';
              const style=e.getAttribute('style');
              if(passive)e.style.setProperty('pointer-events','auto','important');
              try{for(const x of [.2,.5,.8])for(const y of [.2,.5,.8]){
                const a=rect.left+rect.width*x,b=rect.top+rect.height*y;
                if(a<0||b<0||a>=innerWidth||b>=innerHeight)continue;
                inside=true;
                if(e.contains(document.elementFromPoint(a,b)))hit=true;
              }
              }finally{
                if(passive){if(style===null)e.removeAttribute('style');else e.setAttribute('style',style)}
              }
              if(!hit)return {reason:inside?'遮挡或无法命中，请检查截图':'元素在视口外'};
              return {actual:e.innerText.trim()};
            });
            Object.assign(row,result);
          }
          row.pass=!row.reason&&row.actual===s.text;
          if(!row.pass)process.exitCode=1;
          break;
        }
        default: throw Error('unknown op '+s.op);
      }
      row.image=String(report.steps.length).padStart(2,'0')+'.png';
      await snap(row.image.slice(0,-4));
    }
    if(report.errors.length) process.exitCode=1;
    report.status=process.exitCode ? 'failed' : cfg.steps.some(s=>s.op==='check')?'checks-passed':'needs-review';
  } catch(e) {
    report.status='blocked';report.errors.push(e.message);process.exitCode=2;
  } finally {
    const samples=report.steps.filter(s=>s.resources&&s.series);
    const trends=[];
    for(const series of new Set(samples.map(s=>s.series))){
      const group=samples.filter(s=>s.series===series);
      if(group.length<2)continue;
      for(const k of ['geometries','textures']){
        const values=group.map(s=>s.resources[k]);
        if(!values.every(Number.isFinite))continue;
        const rising=values.length>=3&&values.slice(1).every((n,i)=>n>values[i]);
        trends.push(series+' '+k+' '+values.join(' → ')+(rising?' 持续增长，检查 dispose 和缓存':''));
      }
    }
    report.trend=trends.join(' / ');
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    try{fs.writeFileSync(path.join(out,'report.html'),require('./report.cjs')(report,out))}
    finally{await browser.close()}
  }
}
run().catch(e=>{console.error(e.message);process.exitCode=2});
