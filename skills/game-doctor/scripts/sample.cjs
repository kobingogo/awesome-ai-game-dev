// Runs in the page. No screenshots during rAF sampling.
module.exports=async function sample(ms){
  if(document.hidden)throw Error('tab hidden');
  const times=[];
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('frame sampling timed out')),ms+5000);
    function tick(t){
      if(document.hidden){clearTimeout(timer);reject(Error('tab hidden'));return}
      times.push(t);
      if(t-times[0]<ms||times.length<3)requestAnimationFrame(tick);
      else{clearTimeout(timer);resolve()}
    }
    requestAnimationFrame(tick);
  });
  const dt=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b);
  const n=dt.length,q=p=>+dt[Math.ceil(n*p)-1].toFixed(2);
  const perf={n,p50:q(.5),p95:q(.95),long:dt.filter(x=>x>50).length,fps:+(1000*n/(times[n]-times[0])).toFixed(1)};
  const hook=typeof window.__gameDoctor==='function'?window.__gameDoctor():null;
  const resources=hook?{calls:hook.render?.calls,triangles:hook.render?.triangles,geometries:hook.memory?.geometries,textures:hook.memory?.textures}:null;
  return {perf,resources};
};
