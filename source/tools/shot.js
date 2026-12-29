/* Screenshot sports and report errors.
     node tools/shot.js --file s-ball-a.js               all sports in that file (only that file is loaded)
     node tools/shot.js badminton,tennis                 these ids (all files loaded)
   Writes test/shots/<id>.jpg = one sheet per sport: the 5 steps (auto camera) on top, then
   tactics / player / referee / close-up / x-ray views of step 3. Add --full for big single frames too. */
const fs=require('fs'),path=require('path');const B=require('./browser.js');
const OUT=path.resolve(__dirname,'../test/shots')+'/';fs.mkdirSync(OUT,{recursive:true});
const args=process.argv.slice(2);const fi=args.indexOf('--file');const full=args.includes('--full');
const file=fi>=0?args[fi+1]:null;
(async()=>{const {srv,url}=await B.serve('src',file?[file]:null);const b=await B.launch();
const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});let errs=[],cur='';
pg.on('pageerror',e=>errs.push(cur+': '+e.message));pg.on('console',m=>{if((m.type()==='error'&&!/Failed to load resource/.test(m.text()))||(m.type()==='warning'&&/THREE/.test(m.text())&&!/GPU stall|WebGL-/.test(m.text())))errs.push(cur+': '+m.text())});
await pg.goto(url);
let ids=(args[0]&&!args[0].startsWith('--'))?args[0].split(','):await pg.evaluate(()=>window.S360.items.map(i=>i.id));
if(!ids.length)errs.push('no sports registered');
const sheetPg=await b.newPage({viewport:{width:1500,height:800}});
for(const id of ids){cur=id;
 await pg.evaluate(id=>{location.hash='#i-'+id},id);await pg.waitForTimeout(120);
 const info=await pg.evaluate(id=>{const it=window.S360.byId[id];if(!it)return null;const bad=[];
  ['id','fam','region','e','n','what','how','rules','score','fouls','field','equip','squad','time','hist','year','place','comps','safety','tips','quiz','calls','body','cmp','wiki','media','ctrl','view','play'].forEach(k=>{if(it[k]==null)bad.push('missing '+k)});
  if(it.quiz&&it.quiz.length!==3)bad.push('quiz must have 3 questions');if(it.calls&&it.calls.length<2)bad.push('need 2+ referee calls');
  const bi=(s,w)=>{if(typeof s!=='string'||s.indexOf('|')<0)bad.push(w+' not bilingual')};
  ['n','what','score','field','equip','squad','time','hist','safety'].forEach(k=>it[k]&&bi(it[k],k));['how','rules','fouls','comps','tips'].forEach(k=>(it[k]||[]).forEach((s,i)=>bi(s,k+' '+i)));
  (it.quiz||[]).forEach((q,i)=>{bi(q[0],'quiz '+i);bi(q[3],'quiz why '+i)});
  const h=window.S360.current;if(h){const st=h.steps();if(st.length!==5)bad.push('needs exactly 5 steps, has '+st.length);st.forEach((s,i)=>bi(s.c,'step '+i));}
  return {bad,has:!!h}},id);
 if(!info){errs.push(id+': not registered');continue;}
 if(info.bad.length)errs.push(id+': '+info.bad.join(', '));
 if(!info.has){errs.push(id+': 3D failed to start');continue;}
 const frames=[];
 const shot=async(name,i,f,view)=>{await pg.evaluate(([i,f,view])=>window.S360.current.seek(i,f,view),[i,f,view]);const buf=await pg.locator('#stage').screenshot({type:'jpeg',quality:82});frames.push([name,buf]);if(full)fs.writeFileSync(OUT+id+'-'+name+'.jpg',buf);};
 const fr=await pg.evaluate(()=>window.S360.current.steps().map(s=>s.shot==null?0.45:s.shot));
 for(let s=0;s<5;s++)await shot('step'+(s+1),s,fr[s]||0.45,'auto');
 for(const v of ['top','eye','ref','close','xray'])await shot(v,2,fr[2]||0.45,v);
 /* exercise the control's ends */
 await pg.evaluate(()=>{const h=window.S360.current,c=h.ctrl;for(const v of [c.min,c.max,c.val]){h.value(v);for(let s=0;s<5;s++){h.seek(s,0.3);h.seek(s,0.95);}}});
 const over=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(over>1)errs.push(id+' page overflows sideways by '+over);
 await sheetPg.setContent('<body style="margin:0;background:#fff;font:14px sans-serif;display:grid;grid-template-columns:repeat(5,300px);width:1500px">'+frames.map(f=>'<div style="position:relative"><img style="width:298px;display:block" src="data:image/jpeg;base64,'+f[1].toString('base64')+'"><b style="position:absolute;right:4px;bottom:2px;background:#000;color:#fff;padding:0 4px">'+f[0]+'</b></div>').join('')+'</body>');
 await sheetPg.screenshot({path:OUT+id+'.jpg',type:'jpeg',quality:80,fullPage:true});
 process.stdout.write(id+' ');
}
console.log('\n'+(errs.length?[...new Set(errs)].slice(0,40).join('\n'):'no errors'),'|',ids.length,'sports');await b.close();srv.close();})();
