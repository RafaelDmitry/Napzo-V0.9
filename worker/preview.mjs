import http from 'node:http'
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {serve} from './live.mjs'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0001_usage.sql','utf8'))
const DB={prepare(q){return {bind(...args){return {first:()=>db.prepare(q).get(...args)}}}}}
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2',png:'image/png',svg:'image/svg+xml'}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost')
 if(u.pathname==='/api/live'){
  const r=await serve(new Request(u),{DB})
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());return
 }
 const file='web'+(u.pathname==='/'?'/index.html':u.pathname)
 if(!/^web\/[\w./-]+$/.test(file)||file.includes('..')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',types[file.split('.').pop()]||'application/octet-stream');fs.createReadStream(file).pipe(res)
}).listen(Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||4173,'0.0.0.0')
