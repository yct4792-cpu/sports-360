/* walk through the built app at phone size */
const B=require('./browser.js'),path=require('path');const S=path.resolve(__dirname,'../test/shots')+'/';
(async()=>{const {srv,url}=await B.serve(process.argv[2]||'app');const b=await B.launch();
const pg=await b.newPage({viewport:{width:375,height:740},hasTouch:true});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|CORS|frame/.test(m.text()))errs.push(m.text())});
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL '+m)}};const wait=ms=>pg.waitForTimeout(ms);
const over=async n=>ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+': no sideways scroll');
await pg.goto(url);await wait(1200);await pg.screenshot({path:S+'u-home.png'});await over('home');
const N=await pg.evaluate(()=>window.S360.items.length);
ok(await pg.evaluate(()=>[...document.querySelectorAll('#nav a')].every(a=>a.getBoundingClientRect().right<=innerWidth-60)),'bottom-right corner clear');
ok(await pg.evaluate(()=>{const r=document.querySelector('#nav').getBoundingClientRect();return Math.abs(r.bottom-innerHeight)<1&&r.width===innerWidth}),'tab bar reaches the bottom edge');
await pg.click('#nav a[href="#list"]');await wait(600);ok(await pg.locator('.card').count()===N,'all cards');await pg.screenshot({path:S+'u-list.png'});await over('list');
await pg.fill('#q','羽毛');ok(await pg.locator('.card').count()>=1,'search 羽毛');await pg.fill('#q','');
await pg.click('.card[href="#i-badminton"]');await wait(2500);await pg.screenshot({path:S+'u-item.png'});await over('item');
const st=()=>pg.evaluate(()=>{const c=window.S360.current;return {step:c.S.step,t:c.S.t,play:c.st.playing,view:c.st.view,x:c.S.xray,v:c.S.v}});
let a=await st();ok(a.play&&a.t>0,'plays by itself');
await pg.click('#pp');a=await st();await wait(600);let c=await st();ok(!c.play&&Math.abs(c.t-a.t)<1e-6,'pause');await pg.click('#pp');
await pg.click('#steps [data-i="3"]');await wait(400);ok((await st()).step===3&&(await pg.textContent('#cap')).includes('4/5'),'step buttons and caption');
await pg.click('#nx');ok((await st()).step===4,'next');await pg.click('#pre');ok((await st()).step===3,'previous');await pg.click('#re');await wait(200);ok((await st()).step===0,'replay');
await pg.selectOption('#spd','2');
await pg.locator('#ctrl').evaluate(e=>{e.value=3;e.dispatchEvent(new Event('input'))});await wait(500);ok((await st()).v===3&&(await st()).step===2&&(await pg.textContent('#reads')).includes('出界'),'control changes the result');
for(const v of ['top','eye','ref','close','xray','auto']){await pg.click('#modes [data-m='+v+']');await wait(500);ok((await st()).view===v,'view '+v);if(v==='xray'){ok((await st()).x,'x-ray on');await pg.screenshot({path:S+'u-xray.png'});}}
await pg.click('#sound');ok((await pg.textContent('#sound'))==='🔊','sound on');await wait(900);await pg.click('#sound');
for(const id of ['#zin','#zout','#rst','#tags','#tags'])await pg.click(id);
const bx=await pg.locator('#stage').boundingBox();await pg.mouse.move(bx.x+150,bx.y+200);await pg.mouse.down();await pg.mouse.move(bx.x+260,bx.y+230,{steps:5});await pg.mouse.up();
await pg.click('#full');await wait(800);ok(await pg.evaluate(()=>document.querySelector('#simbox').classList.contains('fs')),'full screen');await pg.screenshot({path:S+'u-full.png'});await pg.click('#full');await wait(300);
for(const q of await pg.locator('.quiz').all())await q.locator('button[data-ok="1"]').click();ok((await pg.textContent('#score')).includes('3 / 3'),'quiz');
for(const t of ['wiki','photo','video','map']){await pg.click('.media [data-t='+t+']');await wait(500);ok(await pg.isVisible('#modal'),'pop-up '+t);await pg.click('#mclose');}
await pg.click('#nav a[href="#calls"]');await wait(300);for(let k=0;k<3;k++){await pg.click('.two button[data-f="1"]');ok(await pg.isVisible('#why'),'referee game answer');if(k===0)await pg.screenshot({path:S+'u-calls.png'});await pg.click('#nextc');}await over('calls');
await pg.click('#nav a[href="#compare"]');await wait(400);await pg.screenshot({path:S+'u-compare.png'});await over('compare');await pg.selectOption('#ca','football');await wait(300);ok((await pg.textContent('.cmp')).includes('足球'),'compare picks');
await pg.click('#nav a[href="#time"]');await wait(500);ok(await pg.locator('#line li').count()===N,'timeline');await pg.screenshot({path:S+'u-time.png'});await over('time');
await pg.click('#nav a[href="#home"]');await pg.click('.shortcuts a[href="#quiz"]');await wait(300);ok(await pg.locator('.quiz').count()===10,'big quiz');
await pg.click('#nav a[href="#home"]');await pg.click('a[href="#about"]');await over('about');
for(const l of ['zh','en','both']){await pg.click('[data-l='+l+']');const bad=[];
 for(const id of await pg.evaluate(()=>window.S360.items.map(i=>i.id))){await pg.evaluate(id=>location.hash='#i-'+id,id);await wait(60);
  if(await pg.evaluate(()=>!window.S360.current||document.documentElement.scrollWidth>innerWidth+1))bad.push(id);}
 ok(!bad.length,l+' pages fit and start '+bad.join());}
console.log(errs.length?[...new Set(errs)].slice(0,20).join('\n'):'no errors','| fails',fails,'|',N,'sports');await b.close();srv.close();})();
