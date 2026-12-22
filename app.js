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
const journeys={
 'Бот магазина':[['bag','Выбор товара','Choose item'],['message','Заявка менеджеру','Manager alert'],['check','Статус заказа','Order status']],
 ROLE:[['calendar','21 день уроков','21 days of lessons'],['star','Оплата Stars','Stars checkout'],['book','Читалка с защитой','Secure reader']],
 'Balaram Dev':[['calc','Расчёт цены','Quote'],['message','Заявка с сайта','Website request'],['plane','Личный чат','Private chat']],
 NF100:[['layers','Уровень доступа','Access tier'],['calendar','30 / 60 / 100 дней','30 / 60 / 100 days'],['chart','Прогресс','Progress']],
 'Magic Stone · Бот':[['edit','Правка товара','Edit product'],['screen','Витрина сайта','Online store'],['bag','Заказы','Orders']],
 Diagnostic:[['photo','Два фото','Two photos'],['list','Очередь заявок','Request queue'],['plane','Отправка результата','Deliver results']]
}
const symbols={
 bag:'M5 8h14l2 13H3L5 8M9 10V6a3 3 0 0 1 6 0v4',
 message:'M3 4h18v13H9l-5 4v-4H3z M7 9h10M7 12h6',
 check:'M9 12l3 3 8-10M21 12a9 9 0 1 1-7-9',
 calendar:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M7 14h3M14 14h3M7 17h3',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 calc:'M5 2h14v20H5zM8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 18h2M14 18h2',
 plane:'M2 11L22 3l-4 18-7-6-4 3v-5zM7 13l10-6-6 8',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 chart:'M3 3v18h18M7 17v-5M12 17V7M17 17V4',
 edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
 screen:'M2 4h20v13H2zM12 17v4M7 21h10',
 photo:'M3 3h18v18H3zM3 17l6-6 5 5 3-3 4 4M16 7h1v1h-1z',
 list:'M3 5h2M8 5h13M3 12h2M8 12h13M3 19h2M8 19h13'
}
function flow(name){
 const steps=journeys[name]
 if(!steps)return ''
 return '<div class="flow">'+steps.map(([symbol,ru,eng],n)=>
  `<div style="--step:${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[symbol]}"/></svg>${t(ru,eng)}</div>`
 ).join('')+'</div>'
}
const demos={
 ROLE:[
 ['Админ-панель','Admin panel','Цены и оплата|Тексты бота|Документы|Книга, читалка, тетрадь|Статистика|Отправить материал|Персональное предложение|Уведомления об оплатах|Резервная копия сейчас|Автокопия каждый день','Меняйте цены, отправляйте материалы отдельным читателям и включайте ежедневные копии.','Manage pricing, send materials to individual readers and schedule daily backups.'],
 ['Читалка','Reader','Загрузить книгу (PDF) в читалку|Название книги в читалке|Вход в читалку|Защита контента в чате|Яркость водяного знака (0.05–0.6)|Загрузить рабочую тетрадь|Ссылка на книгу|← В админку','Настройте вход по почте, защиту книги и яркость водяного знака.','Configure email access, content protection and watermark opacity.']],
 'Magic Stone · Бот':[
 ['Витрина','Storefront','💎 Витрина|🛒 Корзина|🎯 Квиз: подобрать камень|🔎 Поиск|🔮 Совместимость|📚 База знаний|🌅 Камень дня|✨ Портрет судьбы|Судьба отношений|🌙 Фаза Луны|Диагностика|✨ Услуги|👤 Мой профиль|FAQ|Связь с мастером|Сайт magic-stone.org','Покупатель проходит квиз, выбирает камень, собирает корзину и связывается с мастером.','Shoppers take a quiz, select a stone, fill the cart and contact the maker.'],
 ['Админ-панель','Admin panel','📦 Заказы|💎 Товары|📚 Контент|🎟 Промокоды|📊 Статистика|📣 Рассылки|📥 Экспорт|⚙ Настройки|Как пользоваться админкой|Планировщик|Диагностика|🌐 Сайт|Портрет судьбы|Судьба отношений','Владелец управляет товарами и заказами, обновляет сайт и планирует рассылки из Telegram.','The owner manages orders, updates the website and schedules broadcasts in Telegram.']],
 Biocomputer_bot:[
 ['Админ-панель','Admin panel','📝 Тексты|🧩 Продукты и меню|👥 Пользователи|📣 Рассылка|📊 Статистика|📈 Воронка|📎 Загрузить файл|Список файлов|📖 Инструкция|← Выход','Загрузите чек-лист, привяжите его к продукту и посмотрите, как пользователи проходят воронку.','Upload a checklist, link it to a product and review the user funnel.'],
 ['Инструкция','Guide','Файлы и чек-листы|Продукты и кнопки|Действия кнопок|Тексты и рассылки|Отчёты и проверка|🏠 Админ-панель','Встроенная справка объясняет связи между продуктом, файлом и кнопкой на примерах sleep и sleep_plan.','The built-in guide shows how product keys like sleep connect to files like sleep_plan.']]
}
function demo(name,n){
 const x=demos[name][n],wide=name!=='ROLE'&&!(name==='Biocomputer_bot'&&n)
 return `<div class="case"><div class="phone"><strong>‹　 ${name==='ROLE'?'Yours_role':name}　 ⋮</strong><div class="keys ${wide?'pair':''}">${x[2].split('|').map(k=>'<span>'+esc(k)+'</span>').join('')}</div></div><div class="story"><small>${t('Реконструкция меню','Menu reconstruction')} · 0${n+1} / 02</small><h3>${x[i]}</h3><p>${x[3+i]}</p><div>${demos[name].map((y,j)=>`<button data-panel="${j}" aria-pressed="${j===n}">${y[i]}</button>`).join('')}</div></div></div>`
}

function gallery(key,list){
 const section=$('#'+key)
 const bot=key==='bots'
 section.innerHTML=`<div class="row"><h2>${sections[key]}</h2><small></small><button aria-label="${t('Назад','Previous')}">←</button><button aria-label="${t('Далее','Next')}">→</button></div><div class="picker">${list.map(x=>'<button>'+esc(x[i])+'</button>').join('')}</div><div class="body"></div>`
 const apps=key==='apps'
 function picture(x){
  if(x[4]==='moon-page.webp')return '<div class="moon"></div>'
  const src=esc(typeof x[4]==='number'?x[4]+'.webp':x[4])
  const mobile=/^(builder|magic|moon|portraits|quiz)-page\.webp$/.test(src)?`<source media="(max-width:600px)" srcset="m-${src.replace('.webp','.jpg')}">`:''
  return `<picture>${mobile}<img src="${src}" alt="${esc(x[i])}" decoding="async"></picture>`
 }
 if(apps){
  section.querySelector('.body').innerHTML=`<div class="slide"><div class="stage" tabindex="0" role="group" aria-label="${sections[key]}"><div class="track">${list.map(picture).join('')}</div></div><article></article></div>`
  section.querySelector('.stage').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}}
 }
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
  if(key==='studio'){
   const active=section.querySelector('[aria-pressed=true]')
   const bar=active.parentElement
   bar.scrollLeft=active.offsetLeft-(bar.clientWidth-active.clientWidth)/2
  }
  const live=['gem.html','svet.html'].includes(data)
  const media=live?`<iframe title="${title}" src="${data}?v=6"></iframe>`:data==='fire.mp4'?'<iframe title="Агнихотра" src="fire.html?v=6" allow="autoplay"></iframe>':''
  const recording=bot && /^recordings\/[a-z0-9-]+\.mp4$/.test(item[5]) ? `<video controls playsinline preload="metadata" aria-label="${title}" src="${item[5]}"></video>` : ''
  const studio=key==='studio'
   ? `<picture class="preview"><source media="(max-width:700px)" srcset="small-${en?'en':'ru'}-${esc(item[5])}.webp"><img loading="lazy" alt="${title}" src="ai-${en?'en':'ru'}-${esc(item[5])}.webp"></picture>` : ''
  const caption=`<h3>${title}</h3><p>${esc(item[2+i])}</p>${bot?'<button>'+t('Инструкция администратора','Admin guide')+' →</button>':'<a target="_blank" rel="noopener" href="'+esc(link)+'">'+t('Смотреть проект','View project')+' →</a>'}`
  if(apps){
   const track=section.querySelector('.track')
   const moon=track.children[index].matches('.moon')?track.children[index]:null
   if(moon&&!moon.children.length)moon.innerHTML='<iframe title="'+title+'" src="moon.html?lang='+(en?"en":"ru")+'"></iframe>'
   track.style.transform='translate3d(-'+index*100+'%,0,0)'
   Array.from(track.children).forEach((pane,n)=>pane.inert=n!==index)
   section.querySelector('article').innerHTML=caption
  }else{
   const visual=bot ? recording || flow(item[0]) : studio || media || picture(item)
   section.querySelector('.body').innerHTML=`<div class="slide"><div class="stage">${visual}</div><article>${caption}</article></div>`
  }
  if(bot){
   const stage=section.querySelector('.stage')
   if(!recording&&demos[item[0]]){
    const render=n=>{
     stage.innerHTML=demo(item[0],n)
     stage.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>render(Number(b.dataset.panel)))
    }
    render(0)
   }
   section.querySelector('article button').onclick=()=>modal('<h3>'+title+'</h3>'+data.map(x=>'<p><b>'+esc(x[i])+'</b><br>'+esc(x[2+i])+'</p>').join(''))
  }else{
   const img=section.querySelector(apps?'.track picture:not([inert]) img':'img')
   if(img)img.onclick=()=>modal(img.parentElement.outerHTML.replace('loading="lazy"',''))
  }
 }
 section.querySelectorAll('.row button').forEach((b,n)=>b.onclick=()=>show(n?1:-1))
 let start
 section.ontouchstart=e=>start=e.touches[0]
 section.ontouchend=e=>{if(e.target.closest(".picker, .showcase, video"))return;const dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))show(dx<0?1:-1)}
 show(0)
}
fetch('content.json',{cache:'no-cache'}).then(r=>r.json()).then(config=>{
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
