import {readFile, writeFile, mkdir, realpath, copyFile} from 'node:fs/promises'
import {dirname, extname, resolve, sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {cleanPortfolio, cleanSource} from './src/check.mjs'
import {makeView} from './src/view.mjs'

const root=dirname(fileURLToPath(import.meta.url))
const read=f=>readFile(resolve(root,f),'utf8')
const parse=s=>JSON.parse(s.replace(/^\uFEFF/,''))
const css=await read('src/style.css'), client=await read('src/app.js')
const extMap={'.png':'png','.jpg':'jpeg','.jpeg':'jpeg','.webp':'webp'}
const binLimit=3*1024*1024
const kb=1024
const room=300*kb
const cache=new Map()
async function load(source){
  const local=typeof source?.local==='string'
  let get,site
  if (local) {
    if(!/^(?:[\w-]+\/){0,6}portfolio\.json$/.test(source.local)) throw Error('清单路径有误')
    const dir=await realpath(resolve(root,dirname(source.local)))
    if (!(dir+sep).startsWith(await realpath(root)+sep)) throw Error('请把本地清单放在本项目内')
    get=async (name,limit)=>{
      const target=await realpath(resolve(dir,name))
      if (!target.startsWith(dir+sep)) throw Error('文件不在作者目录')
      const buf=await readFile(target)
      if(buf.length>limit)throw Error('文件过大 '+name)
      return buf
    }
    site=dir
  } else { throw Error("Only local manifests are supported here") }
  if (cache.has(site)) return cache.get(site)
  const personal=parse((await get('portfolio.json',room)).toString('utf8'))
  // The gallery reads portfolio.json directly. Only the personal page gets this card.
  if(personal.author.id==='themajunjian'){
    const card=parse(await read('play/chamber-siege/project.json'))
    personal.projects.splice(3,0,card)
  }
  const m=cleanPortfolio(personal)
  const images=new Map()
  for(const p of m.projects){
    for (const path of [p.cover,...p.extraCovers].filter(Boolean)){
      if(images.has(path)) continue
      const bytes=await get(path,binLimit)
      const type=extMap[extname(path).toLowerCase()]
      const valid=type==='jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:
        type==='webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':
        bytes.toString('hex',0,8)==='89504e470d0a1a0a'
      if(!valid)throw Error('图片内容与文件类型不匹配 '+path)
      images.set(path,'data:image/'+type+';base64,'+bytes.toString('base64'))
    }
  }
  const bundle={m,images}
  cache.set(site,bundle)
  return bundle
}
function makePage(bundles,settings){
  const seen=new Set()
  const rules=[]
  const portfolios=bundles.map(({m,images})=>{
    if (seen.has(m.author.id)) throw Error('作者重复 '+m.author.id)
    seen.add(m.author.id)
    const names=new Map()
    for(const [path,data] of images) {
      const key='cover'+rules.length
      names.set(path,key)
      rules.push('.'+key+'{background-image:url("'+data+'")}')
    }
    return {version:m.version,author:m.author,projects:m.projects.map(p=>({...p,coverKey:names.get(p.cover)||'',bookKeys:p.extraCovers.map(k=>names.get(k)||'')}))}
  })
  const data={...settings,portfolios}
  const state={lang:'zh',q:'',kind:'all',saved:[],page:'home'}
  const v=makeView(data,state)
  const isGallery=data.mode==='gallery'
  const title=isGallery?data.name+' · 独立创作者的作品集':portfolios[0].author.name+' · 个人作品集'
  const description=isGallery?'按作者或用途，发现可以阅读、体验和使用的独立作品。':portfolios[0].author.bio
  const json=JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026')
  const js=[cleanPortfolio.toString(),cleanSource.toString(),makeView.toString(),client].join('\n')
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="theme-color" content="#f8f9fc">
<title>${v.esc(title)}</title>
<meta name="description" content="${v.esc(description)}">
<meta property="og:title" content="${v.esc(title)}">
<meta property="og:description" content="${v.esc(description)}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
${settings.home?'<link rel="canonical" href="'+v.esc(settings.home)+'"><meta property="og:url" content="'+v.esc(settings.home)+'">':''}
${settings.home&&settings.share?'<meta property="og:image" content="'+v.esc(new URL(settings.share,settings.home).href)+'">':''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 34 34'%3E%3Crect width='34' height='34' rx='7' fill='%233d4ace'/%3E%3Cpath d='M17 3Q17 16 31 17Q17 18 17 31Q17 18 3 17Q17 16 17 3' fill='white'/%3E%3C/svg%3E">
<style id="theme">${css}</style><style id="covers">${rules.join('\n')}</style>
</head>
<body class="${data.mode}">
<div id="site">${v.main()}</div>
<dialog id="panel" aria-labelledby="dialogTitle"><button type="button" class="close" aria-label="关闭" data-close>${v.icon('close',20)}</button><div id="contents"></div></dialog>
<div class="toast" role="status" aria-live="polite" hidden></div>
<script type="application/json" id="data">${json}</script>
<script id="runtime">${js}</script>
</body></html>`
}
// Serve only explicitly selected, public data and artwork.
const source=cleanPortfolio(parse(await read('portfolio.json')))
const {m,images}=await load({local:'portfolio.json'})
const dist=resolve(root,'dist')
await mkdir(resolve(dist,'media'),{recursive:true})
const html=makePage([{m,images}],{mode:'personal',home:source.author.site,share:source.projects.find(p=>p.id===source.author.featured)?.cover})
for(const path of images.keys())await writeFile(resolve(dist,path),await readFile(resolve(root,path)))
await writeFile(resolve(dist,'portfolio.json'),JSON.stringify(parse(await read('portfolio.json')),null,2)+'\n')
await writeFile(resolve(dist,'index.html'),html)
// Keep the game and its optional artwork out of the portfolio's initial download.
if(m.projects.some(p=>p.id==='chamber-siege' && new URL(p.url).pathname==='/play/chamber-siege/')){
  const game='play/chamber-siege/index.html'
  const art=dirname(game)+'/art/'
  const html=await read(game)
  const detail=html.match(/\bdata-hd-art="([a-z ]+)"/)?.[1]
  const words=html.match(/\bdata-words="(words-[a-f0-9]{16}\.js)"/)?.[1]
  if(!detail)throw Error('游戏入口缺少高清图片清单')
  if(!words)throw Error('游戏入口缺少翻译词表')
  await mkdir(resolve(dist,art),{recursive:true})
  await copyFile(resolve(root,game),resolve(dist,game))
  // The smaller entry pauses the same compressed stream. Its continuation
  // must come from this exact build, rather than a cached older release.
  const base=await realpath(root)+sep
  const lite=dirname(game)+'/lite.html'
  const source=await realpath(resolve(root,lite))
  if(!source.startsWith(base))throw Error('省流入口不在作品集目录')
  const metered=await readFile(source,'utf8')
  const pair=createHash('sha256').update(html).digest('hex').slice(0,16)
  const extra='tools-'+pair+'.js'
  if(!metered.includes('data-tools="'+extra+'"')||!metered.includes('data-words="'+words+'"')||
    !metered.includes('data-hd-art="'+detail+'"'))throw Error('省流入口与普通入口版本不一致')
  const script=dirname(game)+'/'+extra
  const tools=await realpath(resolve(root,script))
  if(!tools.startsWith(base))throw Error('游戏扩展不在作品集目录')
  const block=await readFile(tools,'utf8')
  if(!block.includes('SiegeBoot.complete(')||!html.includes('<script>'+block+'</script>'))throw Error('游戏扩展与主线版本不一致')
  await writeFile(resolve(dist,lite),metered)
  await writeFile(resolve(dist,script),block)
  const dict=dirname(game)+'/'+words
  const file=await realpath(resolve(root,dict))
  if(!file.startsWith(base))throw Error('词表不在作品集目录')
  const contents=await readFile(file)
  const digest=createHash('sha256').update(contents).digest('hex').slice(0,16)
  if(words!=='words-'+digest+'.js')throw Error('游戏与翻译词表版本不一致')
  await writeFile(resolve(dist,dict),contents)
  for(const name of new Set(detail.split(' '))){
    const path=art+name+'.webp'
    const actual=await realpath(resolve(root,path))
    if(!actual.startsWith(base))throw Error('游戏图片不在作品集目录')
    const bytes=await readFile(actual)
    if(bytes.length>binLimit || bytes.toString('ascii',0,4)!=='RIFF' || bytes.toString('ascii',8,12)!=='WEBP')throw Error('无效的游戏图片 '+path)
    await writeFile(resolve(dist,path),bytes)
  }
}
console.log('Published files ready in dist/ · '+m.projects.length+' projects')
