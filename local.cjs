const http=require('node:http'),fs=require('node:fs')
const handle=require('./api/jarvis')
http.createServer(async(req,res)=>{
 const fail=n=>{res.writeHead(n);res.end()}
 if(!['localhost:3000','127.0.0.1:3000'].includes(req.headers.host))return fail(403)
 if(req.url==='/'){
 res.setHeader('Content-Type','text/html; charset=utf-8')
 return res.end(fs.readFileSync('public/index.html'))}
 if(req.url!='/api/jarvis')return fail(404)
 let s=''
 req.setEncoding('utf8')
 for await(const chunk of req){s+=chunk;if(s.length>64000)return fail(413)}
 try{req.body=JSON.parse(s)}catch{return fail(400)}
 await handle(req,res,true)
}).listen(3000,'127.0.0.1',()=>console.log('Open http://localhost:3000'))
