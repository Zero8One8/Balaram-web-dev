const $=s=>document.querySelector(s)
const en=location.search.includes('lang=en'), i=Number(en)
const t=(ru,eng)=>en?eng:ru
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const tg='https://t.me/BroBalaram'
const api='https://balaram-web-dev-bot.vercel.app/api/bot'
const sections={sites:t('Сайты','Websites'),bots:t('Telegram-боты','Telegram bots'),apps:t('Приложения','Apps'),studio:'AI Content Studio',calc:t('Стоимость','Estimate')}
document.documentElement.lang=t('ru','en')
document.title=t('Баларам','Balaram')+' · Web Developer'
$('#lang').innerHTML=t('<span>RU</span> / EN','RU / <span>EN</span>')
$('#lang').onclick=()=>location.search=en?'':'?lang=en'
$('nav').innerHTML=Object.entries(sections).map(([k,v])=>'<a href="#'+k+'">'+v+'</a>').join('')
$('#close').onclick=()=>$('dialog').close()
function modal(html){
 $('#detail').innerHTML=html
 $('dialog').showModal()
}
function gallery(key,list){
 const section=$('#'+key)
 const bot=key==='bots'
 section.innerHTML=`<div class="row"><h2>${sections[key]}</h2><small></small><button aria-label="${t('Назад','Previous')}">←</button><button aria-label="${t('Далее','Next')}">→</button></div><div class="picker">${list.map(x=>'<button>'+esc(x[i])+'</button>').join('')}</div><div class="body"></div>`
 let index=0
 function show(step){
  index=(index+step+list.length)%list.length
  const item=list[index],title=esc(item[i]),data=item[4]
  section.querySelector('small').textContent=(index+1)+' / '+list.length
  const link=key==='studio'?'https://zero8one8.github.io/AI--site/'+(en?'en.html':'')+'#'+item[5]:item[5]
  section.querySelectorAll('.picker button').forEach((button,n)=>{
   button.setAttribute('aria-pressed',String(n===index))
   button.onclick=()=>show(n-index)
  })
  const live=['gem.html','svet.html'].includes(data)
  const media=live?`<iframe title="${title}" src="${data}"></iframe>`:data==='fire.mp4'?'<video autoplay muted loop playsinline controls src="fire.mp4"></video>':''
  const visual=media||(bot?`<div class="phone"><div class="chat"><small>Telegram · Admin Demo</small><p></p>${data.map(x=>'<button>'+esc(x[i])+'</button>').join('')}</div></div>`:`<img src="${typeof data==='number'?data+'.webp':esc(data)}" alt="${title}">`)
  section.querySelector('.body').innerHTML=`<div class="slide">${visual}<article><h3>${title}</h3><p>${esc(item[2+i])}</p>${bot?'<button>'+t('Инструкция администратора','Admin guide')+' →</button>':'<a target="_blank" rel="noopener" href="'+esc(link)+'">'+t('Смотреть проект','View project')+' →</a>'}</article></div>`
  if(bot){
   const select=n=>section.querySelector('.chat p').textContent=title+'\n\n'+data[n][2+i]
   section.querySelectorAll('.chat button').forEach((b,n)=>b.onclick=()=>select(n))
   select(0)
   section.querySelector('article button').onclick=()=>modal('<h3>'+title+'</h3>'+data.map(x=>'<p><b>'+esc(x[i])+'</b><br>'+esc(x[2+i])+'</p>').join(''))
  }else{
   const img=section.querySelector('img')
   if(img)img.onclick=()=>modal(img.outerHTML)
  }
 }
 section.querySelectorAll('.row button').forEach((b,n)=>b.onclick=()=>show(n?1:-1))
 let start
 section.ontouchstart=e=>start=e.touches[0].clientX
 section.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>65)show(dx<0?1:-1)}
 show(0)
}
fetch('content.json').then(r=>r.json()).then(config=>{
 const services=en?['Website','Telegram bot','Web app','Telegram admin','Payments','Second language']:['Сайт','Telegram-бот','Веб-приложение','Админка в Telegram','Приём оплаты','Второй язык']
 const money=x=>x.toLocaleString('ru-RU')+' ₽'
 $('main').innerHTML=`<section class="hero"><img class="portrait" src="portrait.webp" alt="Balaram"><div class="orbit"></div><small>● &nbsp; Full-stack developer</small><h1>${t('Баларам','Balaram')}</h1><p>${t('Разрабатываю сайты,<br>ботов и приложения','I build websites,<br>bots and web apps')}</p><div class="row"><a class="cta" href="${tg}">${t('Обсудить проект','Discuss a project')} →</a><a href="#sites">　${t('Мои работы','My work')} ↓</a></div></section>
 <section id="sites"></section><section id="bots"></section>
 <section><small>Telegram CMS</small><h2>${t('Управление сайтом из Telegram','Run your site from Telegram')}</h2><p>${t('Настрою полное управление содержимым сайта через бота. Обновляйте тексты, фотографии, каталог и цены, принимайте заявки и назначайте менеджеров. Состав команд зависит от проекта.','I build Telegram dashboards for full site content management. Update copy, images, catalog and prices, receive leads and assign managers. Commands vary by project.')}</p></section>
 <section id="apps"></section><section id="studio"></section><section id="calc"><h2>${t('Оценить проект','Estimate your project')}</h2><form><div><select aria-label="${t('Проект','Project')}">${services.slice(0,3).map((v,n)=>'<option>'+v+' · '+money(config.prices[n])+'</option>').join('')}</select>${services.slice(3).map((v,n)=>'<label><input type="checkbox"> '+v+' + '+money(config.prices[n+3])+'</label>').join('')}<output></output><small>${t('Предварительная оценка','Indicative price')}</small></div>
 <div><input required maxlength="100" placeholder="${t('Telegram или email','Telegram or email')}"><textarea required maxlength="900" rows="4" placeholder="${t('Что нужно разработать?','What do you need?')}"></textarea><button class="cta">${t('Отправить заявку','Send request')} →</button><p role="status"></p></div></form></section><footer>B / DEV <a href="${tg}">@BroBalaram →</a></footer>`
 for(const key of ['sites','bots','apps','studio'])gallery(key,config[key])
 const form=$('form')
 function estimate(){
  const choices=[$('select').selectedIndex]
  form.querySelectorAll('input[type=checkbox]').forEach((box,n)=>{if(box.checked)choices.push(n+3)})
  $('output').textContent=money(choices.reduce((sum,n)=>sum+config.prices[n],0))
  return choices.map(n=>services[n]).join(', ')+' · '+$('output').textContent
 }
 form.onchange=estimate
 estimate()
 form.onsubmit=async e=>{
  e.preventDefault()
  const button=form.querySelector('button'),status=$('[role=status]')
  const text=[estimate(),$('input[required]').value,$('textarea').value].join('\n')
  button.disabled=true
  status.textContent='…'
  try{
   const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:AbortSignal.timeout(10000)})
   if(!r.ok||!(await r.json()).ok)throw Error()
   status.textContent=t('Заявка отправлена','Request sent')
   form.reset()
   estimate()
  }catch{
   status.innerHTML='<a href="'+tg+'?text='+encodeURIComponent(text)+'">'+t('Доставка не подтверждена. Отправить через Telegram','Delivery unconfirmed. Send via Telegram')+' →</a>'
  }finally{button.disabled=false}
 }
 if(Object.hasOwn(sections,location.hash.slice(1)))$(location.hash).scrollIntoView()
})
