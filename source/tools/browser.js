/* shared test browser + static server (serves src/ or app/, and fills in every src/js/s-*.js file) */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
function findExe(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){const r=findExe(p);if(r)return r;}else if(e.name==='chrome-headless-shell')return p;}}
exports.serve=async function(dir,only){const ROOT=path.resolve(__dirname,'..',dir);
 const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
  if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.statusCode=404;return r.end();}
  r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'}[path.extname(f)]||'application/octet-stream');
  let body=fs.readFileSync(f);
  if(dir==='src'&&f.endsWith('index.html')){const files=fs.readdirSync(ROOT+'/js').filter(n=>/^s-.*\.js$/.test(n)&&(!only||n==='s-0common.js'||only.includes(n))).sort();
   body=body.toString().replace(/<!--sports-->[\s\S]*<!--\/sports-->/,'<!--sports-->'+files.map(n=>'<script src="js/'+n+'"></script>').join('\n')+'<!--/sports-->');}
  r.end(body);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));return {srv,url:'http://127.0.0.1:'+srv.address().port+'/index.html'};};
exports.launch=()=>chromium.launch({executablePath:findExe('/home/user/testbrowser/cache/chrome-headless-shell'),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
