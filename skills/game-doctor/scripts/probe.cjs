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
  const report = {version:browser.version(), viewport:cfg.viewport, touch:!!cfg.touch, steps:[], errors:[]};
  try {
    const p = await browser.newPage({viewport:cfg.viewport,hasTouch:!!cfg.touch});
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>report.errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error') report.errors.push(m.text())});
    const response=await p.goto(url.href);
    if(response && !response.ok()) throw Error('HTTP '+response.status());
    const snap = async name=>p.screenshot({path:path.join(out,name+'.png')});
    await snap('00');
    for(const s of cfg.steps){
      const row={...s};
      report.steps.push(row);
      switch(s.op){
        case 'tap': await p.touchscreen.tap(s.x,s.y); break;
        case 'click': await p.mouse.click(s.x,s.y); break;
        case 'key': await p.keyboard.press(s.key,{delay:s.ms||50}); break;
        case 'wait': await p.waitForTimeout(s.ms); break;
        case 'drag':
          await p.mouse.move(s.x,s.y); await p.mouse.down();
          await p.mouse.move(s.toX,s.toY,{steps:20}); await p.mouse.up(); break;
        case 'check':
          row.actual=await p.locator(s.selector).innerText();
          row.pass=row.actual.trim()===s.text;
          if(!row.pass) process.exitCode=1;
          break;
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
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    await browser.close();
  }
}
run().catch(e=>{console.error(e.message);process.exitCode=2});
