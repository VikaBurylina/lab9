import("./landscape.js").catch(() => document.querySelector("canvas").hidden = true)

const $ = id => document.getElementById(id)
const words = {
  brand:['Студентські проєкти','Student Projects'],
  label:['Особистий простір','Personal workspace'],
  hero:['Від задуму\nдо захисту.','From idea\nto final review.'],
  passwordLabel:['Пароль','Password'],
  show:['Показати','Show'], hide:['Сховати','Hide'],
  hint:['Від 12 до 128 символів','12 to 128 characters'],
  welcome:['З поверненням','Welcome back'],
  start:['Створити акаунт','Create account'],
  subtitle:['Увійди, щоб продовжити роботу над проєктами.','Sign in to continue working on your projects.'],
  join:['Введи пошту й придумай пароль.','Enter your email and choose a password.'],
  enter:['Увійти','Sign in'], register:['Зареєструватися','Sign up'],
  already:['Уже є акаунт?','Already registered?'], first:['Ще немає акаунта?','New here?'],
  out:['Вийти','Sign out'], mine:['Мої проєкти','My projects'],
  finished:['виконано','complete'], total:['Усього','Total'],
  planned:['Заплановано','Planned'], active:['У роботі','In progress'], done:['Готово','Done'],
  name:['Назва проєкту','Project title'], rule:['Від 5 до 80 символів','5 to 80 characters'],
  status:['Статус виконання','Project status'], cancel:['Скасувати','Cancel'],
  create:['Новий проєкт','New project'], change:['Редагування','Edit project'],
  save:['Зберегти зміни','Save changes'], add:['Додати проєкт','Add project'],
  search:['Пошук за назвою','Search by title'], filter:['Статус','Status'], all:['Усі','All'],
  sort:['Сортування','Sort by'], new:['Спочатку нові','Newest first'], old:['Спочатку старі','Oldest first'], az:['За назвою','Title'],
  edit:['Редагувати','Edit'], remove:['Видалити','Delete'], confirm:['Видалити проєкт','Delete project'],
  empty:['Додай свій перший проєкт','Add your first project'], none:['За цим запитом нічого не знайдено','No matching projects'],
  signed:['Вхід успішний','Signed in'], registered:['Акаунт створено. Тепер увійди.','Account created. Please sign in.'],
  bye:['Вихід виконано','Signed out'],
  added:['Проєкт додано','Project added'], updated:['Зміни збережено','Changes saved'], deleted:['Проєкт видалено','Project deleted'],
  invalid:['Перевір email і довжину пароля','Check your email and password length'],
  credentials:['Неправильний email або пароль','Incorrect email or password'],
  expired:['Сеанс завершено. Увійди ще раз.','Session expired. Sign in again.'],
  taken:['Цей email уже зареєстровано','Email already registered'],
  limit:['Забагато спроб. Спробуй за хвилину.','Too many attempts. Try again in a minute.'],
  missing:['Проєкт не знайдено','Project not found'],
  error:['Не вдалося виконати запит. Спробуй ще раз.','Request failed. Please try again.']
}
let en = localStorage.getItem('language') === 'en'
let token = '', items = [], editId = null, registering = false, timer
const t = key => words[key][Number(en)]
const states = ['planned','active','done']
for(const id of ['filter','status']){
  for(const state of id==='filter'?['',...states]:states){
    const option = new Option('',state)
    option.dataset.i = state || 'all'
    $(id).add(option)
  }
}
function translate(){
  document.documentElement.lang = en?'en':'uk'
  document.title = t('brand')
  $('lang').textContent = en?'UA':'EN'
  document.querySelectorAll('[data-i]').forEach(node=>node.textContent=t(node.dataset.i))
  $('heading').textContent = t(registering?'start':'welcome')
  $('subtitle').textContent = t(registering?'join':'subtitle')
  $('prompt').textContent = t(registering?'already':'first')
  $('register').textContent = t(registering?'enter':'register')
  $('enter').textContent = t(registering?'register':'enter')+'  →'
  $('password').autocomplete = registering?'new-password':'current-password'
  editor()
  render()
}
function editor(){
  $('editor').textContent=t(editId?'change':'create')
  $('save').textContent=t(editId?'save':'add')
}
function reset(){
  editId=null
  $('project').reset()
  editor()
}
function notice(key,error=false){
  clearTimeout(timer)
  $('message').textContent=key?t(key):''
  $('message').classList.toggle('error',error)
  timer=setTimeout(()=>$('message').textContent='',4500)
}
function logout(){
  token=''
  items=[]
  reset()
  $('search').value=$('filter').value=''
  $('sort').value='new'
  $('account').textContent=''
  $('cabinet').hidden=$('logout').hidden=true
  $('welcome').hidden=false
  render()
  notice('bye')
}
async function api(path,method='GET',body){
  const headers={}
  if(token) headers.Authorization='Bearer '+token
  if(body) headers['Content-Type']='application/json'
  const response=await fetch('/api/'+path,{method,headers,body:JSON.stringify(body)})
  if(response.status===401 && token){
    logout()
    throw Error('expired')
  }
  if(!response.ok) throw Error(({400:path.startsWith('auth')?'invalid':'rule',401:'credentials',404:'missing',409:'taken',429:'limit'})[response.status] || 'error')
  return response.status===204?null:response.json()
}
let busy=false
const action=fn=>async event=>{
  event.preventDefault()
  if(busy) return
  busy=true
  const controls=document.querySelectorAll('button:not(#lang),form input,form select')
  try{
    const work=fn()
    controls.forEach(node=>node.disabled=true)
    await work
  }catch(err){
    notice(Object.hasOwn(words,err.message)?err.message:'error',true)
  }finally{
    controls.forEach(node=>node.disabled=false)
    busy=false
  }
}
$('lang').onclick=()=>{
  en=!en
  localStorage.setItem('language',en?'en':'uk')
  if($('message').textContent) notice('')
  translate()
}
$('eye').onclick=()=>{
  const show=$('password').type==='password'
  $('password').type=show?'text':'password'
  $('eye').dataset.i=show?'hide':'show'
  $('eye').textContent=t($('eye').dataset.i)
}
$('register').onclick=()=>{
  registering=!registering
  translate()
}
$('login').onsubmit=action(async()=>{
  const data=Object.fromEntries(new FormData($('login')))
  if(!$('email').validity.valid || data.password.length<12 || data.password.length>128) throw Error('invalid')
  const result=await api(registering?'auth/register':'auth/login','POST',data)
  if($('password').type==='text') $('eye').onclick()
  if(registering){
    registering=false
    translate()
    return notice('registered')
  }
  token=result.token
  try{items=await api('projects')}catch(err){token='';throw err}
  $('login').reset()
  $('welcome').hidden=true
  $('cabinet').hidden=$('logout').hidden=false
  $('account').textContent=data.email
  render()
  notice('signed')
})
$('logout').onclick=logout
$('cancel').onclick=reset
$('project').onsubmit=action(async()=>{
  const data=Object.fromEntries(new FormData($('project')))
  data.title=data.title.trim()
  if(data.title.length<5 || data.title.length>80) throw Error('rule')
  const item=await api(editId?'projects/'+editId:'projects',editId?'PATCH':'POST',data)
  items=editId?items.map(x=>x.id===editId?item:x):[item,...items]
  notice(editId?'updated':'added')
  reset()
  render()
})
function element(tag,text,cls=''){
  const node=document.createElement(tag)
  node.textContent=text
  node.className=cls
  return node
}
function render(){
  const count=s=>items.filter(x=>x.status===s).length
  const percent=items.length?Math.round(count('done')*100/items.length):0
  $('percent').textContent=percent+'%'
  document.querySelector('progress').value=percent
  $('stats').replaceChildren(...['total',...states].map(s=>{
    const btn=element('button',t(s),s)
    btn.append(element('b',s==='total'?items.length:count(s)))
    btn.setAttribute('aria-pressed',($('filter').value||'total')===s)
    btn.onclick=()=>{$('filter').value=s==='total'?'':s;render()}
    return btn
  }))
  const q=$('search').value.trim().toLowerCase()
  const status=$('filter').value
  const shown=items.filter(x=>x.title.toLowerCase().includes(q)&&(!status||x.status===status))
  const sort=$('sort').value
  shown.sort((a,b)=>sort==='az'?a.title.localeCompare(b.title,document.documentElement.lang):sort==='old'?a.id-b.id:b.id-a.id)
  $('items').replaceChildren()
  if(!shown.length) $('items').append(element('li',t(items.length?'none':'empty')))
  for(const item of shown){
    const li=element('li','')
    const info=element('div','')
    info.append(element('span',t(item.status),'badge '+item.status),element('time',item.created_at.slice(0,10)),element('h3',item.title))
    const actions=element('div','','actions')
    const edit=element('button',t('edit'))
    edit.onclick=()=>{
      if(busy) return
      editId=item.id
      $('title').value=item.title
      $('status').value=item.status
      editor()
      $('title').focus()
    }
    const del=element('button',t('remove'),'danger')
    del.onclick=action(async()=>{
      if(!confirm(t('confirm')+' «'+item.title+'»?')) return
      await api('projects/'+item.id,'DELETE')
      items=items.filter(x=>x.id!==item.id)
      if(editId===item.id) reset()
      render()
      notice('deleted')
    })
    for(const btn of [edit,del]) btn.setAttribute('aria-label',btn.textContent+' '+item.title)
    actions.append(edit,del)
    li.append(info,actions)
    $('items').append(li)
  }
}
$('search').oninput=$('filter').onchange=$('sort').onchange=render
translate()
