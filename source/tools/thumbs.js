/* a square picture of every sport into src/img/<id>.jpg.  node tools/thumbs.js [id,id] ; --missing = only new ones */
const fs=require('fs'),path=require('path');const B=require('./browser.js');
const OUT=path.resolve(__dirname,'../src/img')+'/';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {srv,url}=await B.serve('src');const b=await B.launch();
const pg=await b.newPage({viewport:{width:344,height:900}});await pg.goto(url);
const arg=process.argv[2];let ids=arg&&!arg.startsWith('--')?arg.split(','):await pg.evaluate(()=>window.S360.items.map(i=>i.id));
if(arg==='--missing')ids=ids.filter(i=>!fs.existsSync(OUT+i+'.jpg'));
await pg.addStyleTag({content:'#stage{height:auto!important;aspect-ratio:1/1;width:320px!important} .ov,.tags,.score,.banner,#top,#nav{display:none!important}'});
for(const id of ids){await pg.evaluate(id=>{location.hash='#i-'+id},id);await pg.waitForTimeout(100);
 await pg.evaluate(()=>{const h=window.S360.current,it=h.steps();h.labels(false);const s=it[2].shot==null?0.45:it[2].shot;h.seek(2,s,'auto');h.zoom(0.72);h.seek(2,s,'auto');});
 await pg.evaluate(()=>{const h=window.S360.current;const s=h.steps()[2].shot==null?0.45:h.steps()[2].shot;h.seek(2,s,'close')});
 const SP={chess:['top',1],xiangqi:['top',0],go:['top',1],congkak:['top',0],gasing:['close',1],'batu-seremban':['auto',0]}[id];
 if(SP)await pg.evaluate(([v,i])=>{const h=window.S360.current;h.zoom(1);h.seek(i,0.55,v)},SP);
 await pg.locator('#stage').screenshot({path:OUT+id+'.jpg',type:'jpeg',quality:72});}
console.log(ids.length,'thumbnails');await b.close();srv.close();})();
