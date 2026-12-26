import assert from 'node:assert/strict'
import { existsSync,readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = path => readFileSync(path,'utf8')
const projects = JSON.parse(read('src/projects.json'))
const home = read('index.html')
const sitemap = read('sitemap.xml')
const cases = projects.filter(p => p.featured)
const paths = ['/', ...cases.map(p => '/projects/'+p.id+'/')]
assert.equal(new Set(projects.map(p=>p.id)).size,projects.length)
assert.equal(home.match(/class="row"/g).length,projects.length)
assert.equal(home.match(/class="practice"/g).length, projects.filter(p=>p.practice).length)
assert.equal(home.match(/class="feature f/g).length,cases.length)
assert.equal(cases[0].id,'scm')
for (const [id,value] of [['cursor-count','24'],['draw-speed','0.75']]) {
  const select = home.split('<select id="'+id+'"')[1]?.split('</select>')[0] ?? ''
  assert.deepEqual([...select.matchAll(/<option value="([^"]+)" selected>/g)].map(m=>m[1]),[value],id)
}
let links = 0
for (const path of paths) {
  const html = read('.'+path+'index.html')
  const ids = [...html.matchAll(/ id="(.+?)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length,path+' duplicate id')
  for (const id of ['terrain','motion','cursor-count','draw-speed','rebuild','exit-rebuild']) {
    assert.equal(ids.includes(id),path==='/',path+' #'+id)
  }
  assert.deepEqual([...html.matchAll(/<script defer src="\/assets\/(\w+)\.js\?v=[a-f0-9]{10}"/g)].map(m=>m[1]),
    path==='/' ? ['site','terrain','swarm'] : ['site'])
  assert.equal(html.match(/<h1>/g).length,1)
  assert.ok(sitemap.includes('https://cloudliu1008.github.io'+path+'</loc>'))
  assert.ok(!/undefined|\bNaN\b|\u9886\u732b/.test(html),path)
  for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if (/^(https:|mailto:|tel:)/.test(ref)) continue
    const {pathname,hash}=new URL(ref,'https://cloudliu1008.github.io'+path)
    const file='.'+pathname+(pathname.endsWith('/')?'index.html':'')
    assert.ok(existsSync(file),file)
    if(hash) assert.ok(read(file).includes('id="'+hash.slice(1)+'"'),ref)
    links++
  }
}
assert.ok(existsSync('assets/share.png'))
console.log(`${paths.length} pages, ${projects.length} projects, ${links} local references verified.`)
