import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cleanPortfolio,cleanSource} from '../src/check.mjs'
import {makeView} from '../src/view.mjs'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url))
const minimal=()=>({version:1,author:{id:'sample',name:'示例',bio:'试读'},projects:[{id:'book',title:'绘本',kind:'read',summary:'在线试读',url:'https://example.org/book',action:'阅读'}]})
const state={lang:'zh',saved:[],page:'home',q:'',kind:'all'}

test('示例和个人清单均可读',async()=>{
 const m=cleanPortfolio(minimal())
 assert.equal(m.author.featured,'book')
 const a=cleanPortfolio(JSON.parse((await readFile(join(root,'portfolio.json'),'utf8')).replace(/^\uFEFF/,'')))
 assert.ok(a.projects.length>0)
})
test('不收录未声明字段或格式错误的链接',()=>{
 const m=minimal();m.author.notes='internal';m.projects[0].draft='private'
 assert.ok(!JSON.stringify(cleanPortfolio(m)).includes('internal'))
 assert.ok(!JSON.stringify(cleanPortfolio(m)).includes('private'))
 for(const bad of ['http://example.org','broken','https://user:pw@example.org','https://localhost/']){
   m.projects[0].url=bad
   assert.throws(()=>cleanPortfolio(m))
 }
})
test('拒绝重复项目、失效引用、无效封面与不明来源',()=>{
 for(const mutate of [m=>m.projects.push(m.projects[0]),m=>m.author.featured='missing',m=>m.projects[0].related=['other'],m=>m.projects[0].cover='other/p.png']){
  const m=minimal();mutate(m);assert.throws(()=>cleanPortfolio(m))
 }
 assert.throws(()=>cleanSource({github:'invalid name'}))
 assert.throws(()=>cleanSource({github:'someone/project',path:'other.json'}))
 assert.deepEqual(cleanSource({github:'someone/site'}),{github:'someone/site',path:'portfolio.json',ref:'main'})
})
test('本地搜索、切换分类、详情和作者归属',()=>{
 const m=cleanPortfolio(minimal())
 const s={...state}
 const ui=makeView({mode:'gallery',name:'目录',portfolios:[m]},s)
 assert.equal(ui.selection().length,1)
 assert.match(ui.detail(ui.find('sample/book')),/绘本/)
 s.kind='tool';assert.equal(ui.filtered(ui.selection()).length,0)
 s.kind='all';s.q='示例';assert.equal(ui.filtered(ui.selection()).length,1)
 s.q='xx';assert.equal(ui.filtered(ui.selection()).length,0)
})
test('正文保留作者原文，特殊字符显示为文字',()=>{
 const m=minimal();m.author.name='A & B <独立制作>';m.projects[0].title='今日的 <书> & 音乐'
 const html=makeView({mode:'personal',portfolios:[cleanPortfolio(m)]},state).main()
 assert.ok(html.includes('A &amp; B &lt;独立制作&gt;'))
 assert.ok(html.includes('今日的 &lt;书&gt; &amp; 音乐'))
})

test('附加链接的英语地址也要通过公开网址检查',()=>{
 const sample=minimal()
 sample.projects[0].links=[{name:'挑战',url:'https://example.org/play',urlEn:'http://localhost/play'}]
 assert.throws(()=>cleanPortfolio(sample))
})

test('碰碰炮保留原地址，中英文卡片和两个挑战入口都能直接打开对应版本',async()=>{
 const shared=JSON.parse(await readFile(join(root,'portfolio.json'),'utf8'))
 if(shared.author.id!=='themajunjian')return
 assert.ok(!shared.projects.some(p=>p.id==='chamber-siege'))
 await import('../build.mjs')
 const published=JSON.parse(await readFile(join(root,'dist/portfolio.json'),'utf8'))
 assert.deepEqual(published,shared)
 const home=await readFile(join(root,'dist/index.html'),'utf8')
 const data=JSON.parse(home.match(/<script type="application\/json" id="data">([^<]+)<\/script>/)[1])
 const m=cleanPortfolio(data.portfolios[0])
 assert.equal(m.author.featured,shared.author.featured)
 assert.deepEqual(m.projects.filter(p=>p.id!=='chamber-siege').map(p=>p.id),shared.projects.map(p=>p.id))
 const game=m.projects.find(p=>p.id==='chamber-siege')
 assert.ok(game)
 assert.equal(game.title,'碰碰炮')
 assert.equal(game.titleEn,'Bounce Bounce Boom!')
 assert.ok(game.summary.includes('炮手别贪，再弹就炸！'))
 assert.doesNotMatch(home,/弹仓战争|Chamber Siege|The game is in Chinese/)
 assert.equal(game.kind,'play')
 assert.equal(game.access,'web')
 const entry=new URL('play/chamber-siege/',m.author.site).href
 assert.equal(game.url,entry)
 assert.equal(game.urlEn,entry+'?lang=en')
 assert.deepEqual(game.links.map(l=>l.url),[entry+'#level-7',entry+'#endless'])
 Object.assign(game,{coverKey:'game-cover',bookKeys:[]})
 for(const lang of ['zh','en']){
  const ui=makeView({mode:'personal',portfolios:[m]},{...state,lang})
  const p=ui.find(m.author.id+'/'+game.id)
  const detail=ui.detail(p)
  const launch=lang==='en'?entry+'?lang=en':entry
  assert.ok(ui.grid([p]).includes('href="'+launch+'"'))
  for(const url of [launch,launch+'#level-7',launch+'#endless'])assert.ok(detail.includes('href="'+url+'"'))
  assert.match(detail,/shot-siege game-cover/)
  assert.ok(detail.includes(ui.tr(game,'action')))
 }
 const html=await readFile(join(root,'play','chamber-siege','index.html'),'utf8')
 assert.ok(html===await readFile(join(root,'dist/play/chamber-siege/index.html'),'utf8'))
 assert.doesNotMatch(home,/<canvas id="field"/)
 assert.match(html,/<canvas id="field"/)
 assert.match(html,/<meta name="application-name" content="碰碰炮"/)
 assert.match(html,/id="languagePicker"/)
 for(const lang of ['zh-CN','zh-TW','en','ja','ko']) assert.ok(html.includes('lang="'+lang+'"'))
 assert.match(html,/id="matter-license"/)
 assert.ok(Buffer.byteLength(html)<500000 && gzipSync(html).length<330000,'游戏冷启动入口超过传输预算')
 const battle=html.indexOf('<!--battle-ready-->')
 assert.ok(battle>html.indexOf('<canvas id="field"')&&battle<html.indexOf('SiegeBoot.fillStyles('),'缺少主线与扩展内容的分隔点')
 assert.ok(gzipSync(html.slice(0,battle)).length<215000,'主线开炮前需下载的内容超过预算')
 assert.doesNotMatch(home,/<link[^>]+rel="(?:preload|prefetch)"[^>]+chamber-siege/,'仅浏览首页时不预取游戏')
 const words=html.match(/data-words="(words-[a-f0-9]{16}\.js)"/)[1]
 const folder='play/chamber-siege/'
 const lite=await readFile(join(root,folder,'lite.html'),'utf8')
 const extra=lite.match(/data-tools="(tools-[a-f0-9]{16}\.js)"/)[1]
 assert.equal(extra,'tools-'+createHash('sha256').update(html).digest('hex').slice(0,16)+'.js')
 const script=await readFile(join(root,folder,extra),'utf8')
 assert.ok(lite===await readFile(join(root,'dist',folder,'lite.html'),'utf8'))
 assert.ok(script===await readFile(join(root,'dist',folder,extra),'utf8'))
 assert.ok(lite.includes('data-words="'+words+'"')&&lite.includes('id="matter-license"'))
 assert.ok(lite.includes('<canvas id="field"')&&!lite.includes('SiegeBoot.more=new'))
 assert.ok(html.includes(script)&&!lite.includes(script)&&!home.includes(extra))
 assert.ok(gzipSync(lite).length<215000&&gzipSync(script).length<110000,'省流入口或扩展下载量超过预算')
 const path='play/chamber-siege/'+words
 const src=await readFile(join(root,path),'utf8')
 assert.equal(await readFile(join(root,'dist',path),'utf8'),src)
 assert.ok(src.startsWith('globalThis.SiegeWords=')&&src.includes('Bounce Bounce Boom!'))
 assert.ok(!home.includes(words),'作品集首页不预载游戏词表')
 const boot=html.indexOf('id="loading"')
 assert.ok(boot>0 && boot<8192 && boot<html.indexOf('data:image/webp;base64,'))
 assert.match(html,/重新加载/)
 assert.doesNotMatch(home,/play\/chamber-siege\/art\//)
 const detail=html.match(/\bdata-hd-art="([a-z ]+)"/)[1].split(' ')
 assert.equal(new Set(detail).size,detail.length)
 for(const key of ['valley','cliff','bastion','keep','sunhall','wyrmhall','nian','lantern','crab','yeti','ginger','owl','mininian','miniowl','minicitadel','minisunspire'])assert.ok(detail.includes(key))
 for(const name of detail){
  const path='play/chamber-siege/art/'+name+'.webp'
  assert.deepEqual(await readFile(join(root,'dist',path)),await readFile(join(root,path)))
 }
 assert.doesNotMatch(html,/<(?:img|script)[^>]+ src="(?!data:)/)
})

test('界面封面保留完整截图，卡片和详情共用同一入口',()=>{
 const sample=minimal()
 sample.author.id='themajunjian'
 Object.assign(sample.projects[0],{cover:'media/growth.webp',extraCovers:['media/growth-week.webp'],action:'查看进度',actionEn:'View progress'})
 const m=cleanPortfolio(sample)
 Object.assign(m.projects[0],{coverKey:'cover0',bookKeys:['cover1']})
 for(const lang of ['zh','en']){
  const ui=makeView({mode:'personal',portfolios:[m]},{...state,lang})
  const p=ui.find('themajunjian/book')
  const card=ui.grid([p]),detail=ui.detail(p)
  assert.match(card,/app-focus cover0/)
  assert.match(detail,/shot-growth cover0/)
  assert.match(detail,/shot-week cover1"[^>]* hidden/)
  assert.match(detail,/data-zoom aria-expanded="false"/)
  for(const html of [card,detail]){
   assert.ok(html.includes('href="'+p.url+'"'))
   assert.ok(html.includes('>'+ui.tr(p,'action')+'</a>'))
  }
 }
 m.author.id='sample'
 const ui=makeView({mode:'personal',portfolios:[m]},state)
 const other=ui.detail(ui.find('sample/book'))
 assert.match(other,/photo standard cover0/)
 assert.doesNotMatch(other,/screen-switch|data-zoom/)
})
