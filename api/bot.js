const {BOT_TOKEN,ADMIN_ID,WEBHOOK_SECRET,CONTENT_TOKEN}=process.env
const url='https://api.github.com/repos/Zero8One8/Balaram-web-dev/contents/content.json'
async function telegram(method,body){
 const response=await fetch('https://api.telegram.org/bot'+BOT_TOKEN+'/'+method,{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
 })
 const result=await response.json()
 if(!result.ok)throw Error('Telegram')
 return result.result
}
const send=text=>telegram('sendMessage',{chat_id:ADMIN_ID,text})
async function github(body){
 const response=await fetch(url+'?ref=main',{
  method:body?'PUT':'GET',headers:{Authorization:'Bearer '+CONTENT_TOKEN,'Content-Type':'application/json'},
  body:JSON.stringify(body)
 })
 if(!response.ok)throw Error('GitHub')
 return response.json()
}
function valid(data){
 const safe=s=>typeof s==='string'&&s.length>0&&s.length<1500
 return data.prices.length===6&&data.prices.every(n=>Number.isSafeInteger(n)&&n>=0&&n<100000000)&&
 ['sites','studio','bots','apps'].every(k=>Array.isArray(data[k])&&data[k].length&&data[k].every(item=>
  Array.isArray(item)&&item.slice(0,4).length===4&&item.slice(0,4).every(safe)&&
  (k==='bots'?Array.isArray(item[4])&&item[4].length&&item[4].every(a=>Array.isArray(a)&&a.length===4&&a.every(safe)):
  (Number.isInteger(item[4])&&item[4]>=0&&item[4]<=5||['gem.html','svet.html','fire.mp4','magic-page.webp','builder-page.webp','moon-page.webp','quiz-page.webp','portraits-page.webp'].includes(item[4])||/^https:\/\//.test(item[4]))&&safe(item[5])&&
  (k!=='studio'?/^https:\/\//.test(item[5]):/^[\w-]+$/.test(item[5])))))
}
async function admin(m){
 const command=m.text||m.caption||''
 if(!CONTENT_TOKEN||!/^\/(prices|price|export|publish)\b/.test(command))
  return send('Админка • /prices — ставки • /price 1 45000 — изменить • /export — выгрузить проекты • /publish — подпись файла для публикации в main.'+(!CONTENT_TOKEN?' Для редактирования подключите CONTENT_TOKEN.':''))
 const file=await github()
 const data=JSON.parse(Buffer.from(file.content,'base64'))
 if(command==='/prices')return send(data.prices.map((n,i)=>(i+1)+'. '+['Сайт','Бот','Приложение','Админка','Оплата','Язык'][i]+' '+n+' ₽').join('\n'))
 if(command==='/export'){
  const form=new FormData()
  form.set('chat_id',ADMIN_ID)
  form.set('document',new Blob([JSON.stringify({...data,revision:file.sha},null,2)]),'content.json')
  const result=await fetch('https://api.telegram.org/bot'+BOT_TOKEN+'/sendDocument',{method:'POST',body:form})
  if(!result.ok)throw Error()
  return
 }
 let next=data
 const match=command.match(/^\/price ([1-6]) (\d{1,8})$/)
 if(match)data.prices[match[1]-1]=Number(match[2])
 else if(command==='/publish'&&m.document?.file_size<150000){
  const fileInfo=await telegram('getFile',{file_id:m.document.file_id})
  next=await (await fetch('https://api.telegram.org/file/bot'+BOT_TOKEN+'/'+fileInfo.file_path)).json()
  if(next.revision!==file.sha)return send('Версия изменилась. Повторите /export.')
  delete next.revision
 }else return send('Проверьте команду или размер файла.')
 if(!valid(next))return send('Ошибка формата.')
 await github({message:'Update portfolio from Telegram',branch:'main',sha:file.sha,content:Buffer.from(JSON.stringify(next,null,2)).toString('base64')})
 await send('Данные сохранены в main. Дождитесь сборки Pages.')
}
module.exports=async(req,res)=>{
 const origin='https://zero8one8.github.io'
 res.setHeader('Access-Control-Allow-Origin',origin)
 res.setHeader('Access-Control-Allow-Headers','Content-Type')
 res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')
 if(req.method==='OPTIONS')return res.status(204).end()
 if(req.method!=='POST')return res.status(405).end()
 if(!BOT_TOKEN||!ADMIN_ID)return res.status(503).json({ok:false})
 try{
  if(WEBHOOK_SECRET&&req.headers['x-telegram-bot-api-secret-token']===WEBHOOK_SECRET){
   const m=req.body?.message
   if(m?.chat.type==='private'&&String(m.from.id)===ADMIN_ID){
    try{await admin(m)}catch{await send('Ошибка обработки. Проверьте JSON и доступ к репозиторию.')}
   }
  }else{
   const text=req.body?.text
   if(req.headers.origin!==origin||typeof text!=='string'||!text.trim()||text.length>1500)return res.status(400).end()
   await send('Заявка с сайта\n'+text)
  }
  res.json({ok:true})
 }catch{res.status(502).json({ok:false})}
}
