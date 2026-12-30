import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const projects = JSON.parse(readFileSync('src/projects.json', 'utf8'))
const cases = projects.filter(p => p.featured)
const practices = projects.filter(p => p.practice).sort((a,b) => a.practice-b.practice)
const origin = 'https://cloudliu1008.github.io'
const trial = 'https://119.45.248.237:8443'
const github = 'https://github.com/cloudliu1008'
const title = 'Kiwi | 全栈工程师与独立产品开发者'
const description = 'Kiwi 的个人项目与工程实践，涵盖企业供应链、会员积分小程序、电商 AIGC 无限画布、AI 招聘、投标与合同核验、直播电商及工业物联网。'
const number = i => String(i).padStart(2,'0')
const headingName = p => p.name.replace('企业级供应链管理系统','<span class="keep">企业级供应链</span><span class="keep">管理系统</span>')
const page = p => p.featured ? `/projects/${p.id}/` : `/#${p.id}`
const each = (list, render) => list.map(render).join('\n')
// Keep the homepage, its styles and cooperating scripts on the same revision.
function asset(name) {
  const path = '/assets/'+name
  const version = createHash('sha256').update(readFileSync('.'+path,'utf8').replaceAll('\r\n','\n')).digest('hex').slice(0,10)
  return path+'?v='+version
}
const icons = {
 arrow:'M4 12h16m-6-6 6 6-6 6', out:'M5 19 19 5M6 5h13v13', down:'M12 4v16m-6-6 6 6 6-6',
 search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 pause:'M8 5v14M16 5v14', play:'m7 4 12 8-12 8z', menu:'M3 7h18M3 16h18',
 manufacturing:'M2 20V9l7 4V8l6 4 1-9h4l2 17zM6 17h2m3 0h2m3 0h2',
 warehouse:'M2 21V8l10-5 10 5v13H2zm4 0V11h12v10m-12-6h12m-12 3h12',
 'print-agent':'M6 8V3h12v5M6 17H2V8h20v9h-4M6 13h12v8H6zM17 11h1',
 'live-room':'M4 4h16v14H4zM8 22h8m-6-14 5 3-5 3z'
}
const icon = key => `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`
const linkOut = (url, text, cls='') => `<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${url}">${text} ${icon('out')}</a>`
function shell(content, project) {
  const url = origin+(project ? page(project) : '/')
  const name = project ? project.name+' | Kiwi' : title
  const desc = project ? project.intro : description
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${name}</title>
  <meta name="description" content="${desc}">
  <meta name="theme-color" content="#0a1012">
  <meta name="color-scheme" content="dark">
  <link rel="canonical" href="${url}">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:type" content="${project?'article':'website'}">
  <meta property="og:title" content="${name}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin}/assets/share.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="${asset('site.css')}">
  ${(project ? ['site'] : ['site','terrain','swarm']).map(name=>`<script defer src="${asset(name+'.js')}"></script>`).join('\n  ')}
</head>
<body id="top">
<a href="#main" class="skip">跳到正文</a>
<header><div class="wrap bar">
  <a href="/#top" class="brand"><img width="34" height="34" src="/favicon.svg" alt="">Kiwi<span>.</span></a>
  <nav id="nav" aria-label="主导航">
    ${each([['featured','代表作品'],['practice','跨领域实践'],['work','项目档案'],['about','关于我'],['contact','联系我']],([id,n])=>`<a href="/#${id}">${n}</a>`)}
  </nav>
  ${linkOut(github,'GitHub','github')}
  <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="导航菜单">${icon('menu')}</button>
</div></header>
<main id="main">${content}</main>
<footer id="contact"><div class="wrap">
  <div class="contact">
    <h2>联系我<span>.</span></h2>
    <div><small>EMAIL</small><a href="mailto:kiwi1008@foxmail.com">kiwi1008@foxmail.com</a></div>
    <div><small>GITHUB</small>${linkOut(github,'cloudliu1008')}</div>
    <div><small>PHONE</small><a href="tel:+8617682307996">+86 176 8230 7996</a></div>
  </div>
  <div class="bottom"><span>© Kiwi</span><span lang="en">Talk is cheap. Show me the code.</span><a href="#top">返回顶部 ↑</a></div>
</div></footer>
</body></html>`.replace(/[ \t]+$/gm, '') + '\n'
}
function head(i,title,english,action=''){
  return `<div class="heading"><span class="index">${number(i)} /</span><h2>${title}</h2><small>${english}</small>${action}</div>`
}
const tags = list => `<ul class="tags">${each(list,t=>`<li>${t}</li>`)}</ul>`
function status(p) {
  const [state,update] = p.state.split(' · ')
  const label = update ? `<span>${state}<span class="state-note"><span> · </span>${update}</span></span>` : state
  return `<span class="status" data-state="${p.state}">${label}</span>`
}
function feature(p,i) {
  const isTrial = p.id==='talentbay'
  const img = isTrial ? 'talentbay-evidence.jpg' : p.id+'.svg'
  return `<article class="feature f${i}" id="${p.id}">
  <div class="copy">
    <div class="meta"><b>${number(i+1)}</b> ${p.kind} ${status(p)}</div>
    <h3><a class="stretched" href="${page(p)}">${headingName(p)}</a></h3>
    <p>${p.intro}</p>
    ${p.id==='scm'?tags(['SCM','BOM','生产跟单','仓储质检']):''}
    <div class="actions"><span aria-hidden="true">查看案例 ${icon('arrow')}</span>${isTrial?linkOut(trial+'/register','免费试用 30 天'):''}</div>
  </div>
  <div class="art"><img loading="lazy" src="/assets/${img}" alt="${isTrial?'虚构简历的原文与评分核对界面':''}"></div>
</article>`
}
function practice(p){
 return `<article class="practice">
 <div class="meta">${icon(p.id)} ${p.label}<small>${p.role}</small></div>
 <h3><a class="stretched" href="#${p.id}">${p.name} ${icon('arrow')}</a></h3>
 <p>${p.intro}</p></article>`
}
function row(p,i){
 const main=`<span class="no">${number(i+1)}</span><span class="rowtitle">${p.name}<small>${p.subtitle}</small></span><span class="field">${p.fields[0]}</span><span class="kind">${p.kind}</span>${status(p)}`
 const attrs=`class="row" data-kind="${p.kind}" data-fields="${p.fields.join('|')}" data-terms="${[p.intro,p.role,p.scope,p.summary,p.progress,...p.stack,...p.fields].filter(Boolean).join(' ')}"`
 if(p.featured)return `<a ${attrs} href="${page(p)}">${main} ${icon('out')}</a>`
 return `<details ${attrs} id="${p.id}">
  <summary>${main}<span class="plus" aria-hidden="true"></span></summary>
  <div class="expanded">
    <div><strong>${p.role}</strong> · ${p.progress}<p>${p.summary}</p>
    ${each(p.sections,([heading,body])=>`<h4>${heading}</h4><p>${body}</p>`)}
    ${tags(p.stack)}</div>
    <figure><img width="800" height="500" loading="lazy" src="/${p.image}" alt="${p.name}流程图"><figcaption>${p.flow}</figcaption></figure>
  </div>
 </details>`
}
const skills = [
 ['前端与多端','Vue 2 / 3、TypeScript、React、微信小程序、uni-app、Electron'],
 ['后端与数据','Java、Spring Boot、Python、FastAPI、Node.js、MySQL、PostgreSQL、SQL Server、Redis'],
 ['AI 工程','Agent、RAG、向量检索、OCR、视觉模型与工作流评测'],
 ['设备与流媒体','PLC、Modbus、STM32、RFID、RTMP、HLS、WebSocket'],
 ['部署运维','Linux、Docker、Nginx、HTTPS、CI/CD']
]
function home(){
 const fields=[...new Set(projects.flatMap(p=>p.fields))]
 return shell(`
<section class="hero" aria-label="个人介绍">
  <canvas aria-hidden="true" id="terrain"></canvas>
  <div class="wrap hero-inner">
    <div class="identity"><span></span> KIWI <i></i> 资深全栈工程师 · 独立产品开发者</div>
    <h1><span>理解业务，</span><br><em>交付系统。</em></h1>
    <p>从制造车间的 PLC，到仓库里的智能货架，从企业供应链到 AI 招聘平台，我一直在做同一件事——用软件解决真实业务中的问题。</p>
    <div class="hero-links"><a class="btn primary" href="#featured">浏览代表作品 ${icon('down')}</a>
    ${linkOut(trial+'/product','体验 TalentBay','btn')}<a class="text-link" href="#contact">联系我 ${icon('arrow')}</a></div>
    <div class="map-control">
      <span>${icon('pin')} 杭州 · HANGZHOU</span>
      <div class="swarm-options" hidden>
        <label title="光标数量"><select id="cursor-count" aria-label="光标数量">
          ${each([6,8,12,18,24],n=>`<option value="${n}"${n===24?' selected':''}>${n}</option>`)}
        </select></label>
        <label title="绘制速度"><select id="draw-speed" aria-label="绘制速度">
          <option value="0.5">0.5×</option><option value="0.75" selected>0.75×</option><option value="1">1×</option><option value="1.5">1.5×</option>
        </select></label>
      </div>
      <button hidden id="rebuild" type="button" aria-pressed="false" title="让光标重新绘制首页，向下滚动可继续观看">重绘页面</button>
      <button hidden type="button" aria-pressed="false" id="motion" aria-label="暂停动效" title="暂停动效">${icon('pause')}${icon('play')}</button>
    </div>
    <div class="stats">${each([[projects,'项目实践','work'],[cases,'重点案例','featured'],[practices,'跨领域实践','practice']],([arr,label,id])=>`<a href="#${id}"><b>${number(arr.length)}</b>${label}</a>`)}</div>
  </div>
</section>
<button hidden type="button" id="exit-rebuild" title="结束重绘 (Esc)">结束重绘 <span aria-hidden="true">×</span></button>
<div class="wrap">
 <section id="featured">${head(1,'代表作品','Selected work','<a href="#work">全部项目 '+icon('arrow')+'</a>')}
 <div class="grid">${each(cases,feature)}</div></section>
 <section id="practice">${head(2,'跨领域实践','Engineering practice')}
 <div class="practice-grid">${each(practices,practice)}</div></section>
 <section id="work">${head(3,'项目档案','Project archive')}
 <div class="filters">
   <label class="search">${icon('search')}<input type="search" aria-label="搜索项目名称或技术关键词" placeholder="搜索项目名称或技术关键词"></label>
   <div class="kinds">${each(['全部',...new Set(projects.map(p=>p.kind))],(n,i)=>`<button aria-pressed="${!i}" type="button">${n}</button>`)}</div>
   <select aria-label="业务领域"><option value="">全部领域</option>${each(fields,n=>`<option>${n}</option>`)}</select>
 </div>
 <div class="results"><span role="status" id="count">共 ${projects.length} 个项目</span><button id="reset" hidden>清除筛选</button><button id="expand">展开全部</button></div>
 <div id="archive">${each(projects,row)}</div>
 <p hidden id="empty">没有匹配的项目。试试其他关键词，或清除筛选。</p>
 </section>
 <section id="about">${head(4,'关于我','About')}
 <div class="bio"><div><h3>你好，我是 Kiwi。</h3>
 <p>我常驻杭州，是全栈工程师，也是独立产品开发者。早期参与制造业 ERP、设备联网和智能仓储，后来开发直播电商经营中台、供应链系统和 AI 产品。</p>
 <p>接手一项业务时，我习惯先跟着使用者走完一张单据的流程，弄清谁录入、谁确认、出错时谁来核对，再着手设计系统。最近我在探索 AI Agent 和企业招聘软件怎样进入团队的日常工作。</p></div>
 <dl>${each(skills,([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl></div></section>
</div>`)
}

function detail(p,i) {
 const prev=cases.at(i-1), next=cases[(i+1)%cases.length]
 const isTrial=p.id==='talentbay'
 return shell(`<article class="wrap case">
 <div class="crumb"><a href="/#featured">← 代表作品</a> / ${number(i+1)} · ${p.kind} ${status(p)}</div>
 <div class="case-intro"><div>
   <h1>${headingName(p)}</h1><strong>${p.subtitle}</strong><p>${p.summary}</p>
   ${isTrial?`<div class="actions">${linkOut(trial+'/product','产品介绍','btn')}${linkOut(trial+'/register','免费试用 30 天','btn primary')}</div><small>公开测试中，请只使用虚构资料。</small>`:''}
 </div>
 <img src="/assets/${p.id}.svg" alt="${p.flow}"></div>
 <dl class="scope"><div><dt>我的工作</dt><dd>${p.scope}</dd></div><div><dt>项目进度</dt><dd>${p.progress}</dd></div></dl>
 <section><h2>业务流程与架构</h2>
 <ol class="flow">${each(p.flow.split(' → '),(step,j)=>`<li><b>${number(j+1)}</b>${step}</li>`)}</ol>
 <p>${p.architecture}</p>
 ${p.domains?`<details class="domains"><summary>查看 ${p.domains.length} 个业务模块与对接范围</summary><dl>${each(p.domains,([n,t])=>`<div><dt>${n}</dt><dd>${t}</dd></div>`)}</dl><p>以上为业务梳理范围，包含适配设计。外部 ERP 与合同平台的正式接入仍需联调。</p></details>`:''}
 </section>
 <section><h2>业务难点与实现</h2><div class="breakdown">
 ${each(p.sections,([h,b],j)=>`<div><small>${number(j+1)} /</small><h3>${h}</h3><p>${b}</p></div>`)}
 </div></section>
 ${isTrial?`<section><h2>产品实录</h2><div class="gallery">${each([['rank','按岗位条件查看匹配结果'],['evidence','对照原文复核评分依据'],['week','按周查看招聘进展']],([id,txt])=>`<figure><a href="/assets/talentbay-${id}.jpg" target="_blank" rel="noopener"><img src="/assets/talentbay-${id}.jpg" loading="lazy" alt="${txt}（虚构资料）"><figcaption>${txt} ↗</figcaption></a></figure>`)}</div></section>`:''}
 <section><h2>技术栈</h2>${tags(p.stack)}</section>
 <section><h2>关联项目</h2><div class="related">${each(p.related,id=>{
   const target=projects.find(q=>q.id===id)
   return `<a href="${page(target)}"><h3>${target.name} ${icon('arrow')}</h3><p>${target.intro||target.summary}</p></a>`
 })}</div></section>
 <nav class="pager" aria-label="案例翻页"><a href="${page(prev)}">← 上一个案例<span>${prev.name}</span></a><a href="/#work">全部项目</a><a href="${page(next)}">下一个案例 →<span>${next.name}</span></a></nav>
 </article>`,p)
}
writeFileSync('index.html',home())
cases.forEach((p,i)=>{
 const dir='.'+page(p)
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'index.html',detail(p,i))
})
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${each(['/',...cases.map(page)],path=>`  <url><loc>${origin}${path}</loc></url>`)}
</urlset>\n`)
