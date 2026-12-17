import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cleanPortfolio,cleanSource} from '../src/check.mjs'
import {makeView} from '../src/view.mjs'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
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
