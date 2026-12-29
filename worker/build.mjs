import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const map={}
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2',json:'application/json',png:'image/png',txt:'text/plain; charset=utf-8',pbf:'application/octet-stream',md:'text/plain'}
for(const name of fs.readdirSync('web',{recursive:true})){
 const key='web/'+name
 if(!fs.statSync(key).isFile()||name==='size-test.html')continue
 map['/'+name]=[mime[name.split('.').pop()]||'application/octet-stream',gzipSync(fs.readFileSync(key),{level:9}).toString('base64')]
}
const api=fs.readFileSync('worker/live.mjs','utf8').replaceAll('export function ','function ').replaceAll('export async function ','async function ')
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',api+'\nconst files='+JSON.stringify(map)+'\n'+`
export default {async fetch(request,env){
 const path=new URL(request.url).pathname
 if(path==='/api/live')return serve(request,env)
 const asset=files[path==='/'?'/index.html':path]
 if(!asset)return new Response('Not found',{status:404})
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(asset[1]):Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0))
 const body=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
 return new Response(body,{headers:{'Content-Type':asset[0],'Cache-Control':'private,max-age=0,must-revalidate'}})
}}`)
