const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => setMenu(!nav.classList.contains('open'))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
document.querySelector('header').addEventListener('focusout', e => {
  if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
})

const archive = document.querySelector('#archive')
if (archive) {
  const items = [...archive.children]
  const search = document.querySelector('input[type=search]')
  const select = document.querySelector('.filters select')
  const reset = document.querySelector('#reset')
  const expand = document.querySelector('#expand')
  const kinds = [...document.querySelectorAll('.kinds button')]
  let kind = kinds[0]
  const normalize = s => s.toLowerCase().normalize('NFKC').replace(/[\s.·-]/g, '')
  const terms = items.map(el => normalize(el.textContent + el.dataset.terms))
  const visible = () => items.filter(el => !el.hidden && el.tagName === 'DETAILS')
  function sync() {
    const list = visible()
    expand.hidden = !list.length
    expand.textContent = list.every(el => el.open) ? '收起全部' : '展开全部'
  }
  function filter(){
    const query = normalize(search.value)
    let n = 0
    items.forEach((el,i)=>{
      el.hidden = !terms[i].includes(query) ||
        (kind !== kinds[0] && el.dataset.kind !== kind.textContent) ||
        (select.value && !el.dataset.fields.split('|').includes(select.value))
      if(!el.hidden) n++
    })
    kinds.forEach(el => el.setAttribute('aria-pressed',String(el === kind)))
    document.querySelector('#count').textContent = '共 '+n+' 个项目'
    document.querySelector('#empty').hidden = n > 0
    reset.hidden = !search.value && !select.value && kind === kinds[0]
    sync()
  }
  function clear(){
    kind = kinds[0]
    search.value = select.value = ''
    filter()
  }
  reset.onclick = () => {clear(); search.focus()}
  kinds.forEach(el=>el.onclick=()=>{kind=el; filter()})
  search.oninput = select.onchange = filter
  archive.addEventListener('toggle', sync, true)
  expand.onclick = () => {
    const list = visible()
    const open = !list.every(el=>el.open)
    list.forEach(el=>el.open=open)
    sync()
  }
  const aliases = {'operations-hub':'operations','member-studio':'membership'}
  const legacy = ['kiwi-desk','goldsail','talentbay','scm','operations','membership']
  function targetHash(){
    const key = location.hash.slice(1)
    const id = aliases[key] || (/^v-panel-[0-5]$/.test(key) ? legacy[key.at(-1)] : key)
    const target = document.getElementById(id)
    if (!target) return
    if(target.matches('details.row')){
      if(target.hidden) clear()
      target.open = true
      target.querySelector('summary').focus({preventScroll:true})
    }
    if(target.matches('details.row, .feature')) target.scrollIntoView({block:'start'})
  }
  window.addEventListener('hashchange',targetHash)
  document.addEventListener('click',e=>{
    const a=e.target.closest('a')
    if (a && a.hash && a.hash===location.hash && a.pathname===location.pathname) targetHash()
  })
  window.addEventListener('pageshow',filter)
  filter()
  targetHash()
}
