const env=process.env
module.exports=async(req,res,local=false)=>{
 res.setHeader('Cache-Control','no-store')
 const send=(data,n=200)=>{res.writeHead(n,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 const error=(error,n=400)=>send({error},n)
 if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers['x-jarvis']!=='1')return error('Invalid request',403)
 if(!env.JARVIS_PASSWORD&&local!==true)return error('Set JARVIS_PASSWORD on the server.',503)
 if(env.JARVIS_PASSWORD&&req.headers.authorization!=='Bearer '+encodeURIComponent(env.JARVIS_PASSWORD))return error('Enter your JARVIS password.',401)
 const {action,text,messages,now}=req.body||{}
 if(action==='status')return send({chat:!!env.GROQ_API_KEY,voice:!!env.FISH_AUDIO_API_KEY,client:env.GOOGLE_CLIENT_ID_2?.trim() || env.GOOGLE_CLIENT_ID})
 const audio=action==='voice'
 const key=audio?env.FISH_AUDIO_API_KEY:env.GROQ_API_KEY
 if(!key)return error('Add your API key in .env and restart.')
 if(audio?typeof text!=='string'||text.length>1800:action!=='chat'||!Array.isArray(messages)||messages.length>12||messages.some(m=>!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||m.content.length>6000))return error('Invalid or oversized request.')
 const configured=env.GROQ_MODEL?.trim()
 const model=(!configured || ['llama-3.3-70b-versatile','llama-3.1-8b-instant'].includes(configured))?'openai/gpt-oss-120b':configured
 const body=audio?{text,format:'mp3',reference_id:env.FISH_VOICE_ID||undefined}:{
 model,max_completion_tokens:2048,...(model.startsWith('openai/gpt-oss-')?{reasoning_effort:'low'}:{}),response_format:{type:'json_object'},
 messages:[{role:'system',content:'You are JARVIS, a concise, witty personal assistant. Plain spoken English. Local time '+String(now).slice(0,100)+'. Output JSON {"reply":"answer"} only. For requests to view upcoming calendar events add "agenda":true. For scheduling add "event":{"title":"...","start":"YYYY-MM-DDTHH:mm","end":"YYYY-MM-DDTHH:mm"} using local wall time, default duration 1 hour. Ask if ambiguous. Only drafts are possible. Never claim you saved events or accessed data or performed actions.'},...messages.map(({role,content})=>({role,content}))]}
 try{
 const r=await fetch(audio?'https://api.fish.audio/v1/tts':'https://api.groq.com/openai/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(25000),headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',...(audio?{model:'s3-pro-free'}:{})},body:JSON.stringify(body)})
 if(!audio && r.status===404)return error('Groq returned 404. Check model access in Groq Console or set GROQ_MODEL to an available chat model and redeploy.',502)
 if(!r.ok)return error((audio?'Fish Audio':'Groq')+' returned '+r.status+'. Check key, model, quota and settings.',502)
 if(audio){const data=Buffer.from(await r.arrayBuffer());res.writeHead(200,{'Content-Type':'audio/mpeg'});return res.end(data)}
 const result=JSON.parse((await r.json()).choices[0].message.content)
 if(typeof result.reply!=='string')throw Error()
 send(result)
 }catch{error('Provider unavailable or invalid response. Please retry.',502)}
}
