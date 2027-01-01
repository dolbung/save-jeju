import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {execFileSync} from 'node:child_process';
execFileSync('node',['build.mjs'],{stdio:'inherit'});
const {default:app}=await import('./dist/server/index.js');
const sql=new DatabaseSync(':memory:');
sql.exec(await readFile('schema.sql','utf8'));
const DB={prepare(q){let stmt=sql.prepare(q),args=[];return {bind(...a){args=a;return this},run(){return {meta:stmt.run(...args)}},first(){return stmt.get(...args)},all(){return {results:stmt.all(...args)}}}},batch:items=>items.map(i=>i.run())};
const port=Number(process.env.PORT||process.argv.find((arg,i)=>process.argv[i-1]==='--port'))||5173;
createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');
 const output=await app.fetch(new Request(url),{DB});
 res.writeHead(output.status,Object.fromEntries(output.headers));
 res.end(Buffer.from(await output.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500);res.end('Preview error')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
