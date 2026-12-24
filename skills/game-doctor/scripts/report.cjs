const fs=require('node:fs'),path=require('node:path');
const escapeHtml=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label={blocked:'运行受阻',failed:'需要排查','checks-passed':'已执行的断言通过','needs-review':'等待人工检查'};
function html(report,dir){
  const h=escapeHtml;
  function img(name){
    if(!/^\d+\.png$/.test(name)||!fs.existsSync(path.join(dir,name)))return '';
    return '<img alt="操作截图 '+name+'" src="data:image/png;base64,'+fs.readFileSync(path.join(dir,name)).toString('base64')+'">';
  }
  function block(r,i){
    const state=r.pass===false?'fail':r.pass===true?'ok':'';
    const metrics=r.perf, gpu=r.resources;
    return '<article class="'+state+'"><small>'+String(i).padStart(2,'0')+' / '+h(r.op)+'</small><h2>'+h(r.label||r.selector||r.key||'画面记录')+'</h2>'+
      (r.pass!=null?'<p>'+ (r.pass?'✓ 符合预期':'✗ 未通过')+'　期望 '+h(r.text)+' ／ 实际 '+h(r.actual)+(r.reason?' · '+h(r.reason):'')+'</p>':'')+
      (r.x!=null?'<p>坐标 '+h(r.x)+', '+h(r.y)+'</p>':'')+
      (metrics?'<p>rAF '+metrics.fps+' FPS · P50 '+metrics.p50+' ms · P95 '+metrics.p95+' ms · 超 50 ms '+metrics.long+' / '+metrics.n+' 帧</p>':'')+
      (gpu?'<p>绘制 '+h(gpu.calls)+' 次 · '+h(gpu.triangles)+' 三角面 · 几何 '+h(gpu.geometries)+' · 纹理 '+h(gpu.textures)+'</p>':'')+
      img(r.image)+'</article>';
  }
  const counts=report.steps.filter(s=>s.op==='check'),bad=counts.filter(s=>s.pass===false);
  return '<!doctype html><html lang="zh-CN"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>Game Doctor · 诊断报告</title>'+
  '<style>*{box-sizing:border-box}body{margin:auto;max-width:1160px;background:#f3f5f0;color:#183934;font:16px/1.6 system-ui;padding:4%;overflow-wrap:anywhere}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,375px),1fr));gap:16px}article{border-radius:16px;background:white;padding:20px;border-top:5px solid #a0b9b0}small{font:bold 15px monospace}img{display:block;width:100%;max-height:460px;object-fit:contain;background:#eff1f4;border-radius:8px}.ok{border-color:#53b568}.fail{border-color:#e16744;color:#942e14}h2{font-size:20px}h1{line-height:1.25}a{color:inherit}</style>'+
  '<small>GAME DOCTOR / '+h(report.version)+'</small><h1>'+h(report.title||'游戏诊断')+' · '+h(label[report.status])+'</h1>'+
  '<p>'+h(report.viewport.width)+' × '+h(report.viewport.height)+' · '+(report.touch?'模拟触控':'桌面')+' · 完成 '+counts.filter(s=>s.pass!=null).length+' 次检查，失败 '+bad.length+' 次</p>'+
  '<p>'+h(report.notes)+'</p><p>'+h(report.trend)+'</p><p>检查结果仅适用于指定断言。截图需人工审阅。帧间隔来自浏览器回调，资源数为采样瞬间引擎计数，不能单独证明泄漏。</p>'+
  report.errors.map(s=>'<p class="fail">'+h(s)+'</p>').join('')+'<main>'+[{op:'start',label:'起始画面',image:'00.png'},...report.steps].map(block).join('')+'</main></html>';
}
module.exports=html;
