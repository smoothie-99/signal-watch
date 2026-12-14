import {defineConfig} from 'vite';
import {fetchReading} from './server/liveAdapter.js';
export default defineConfig({plugins:[{name:'local-readings-api',configureServer(server){
  server.middlewares.use('/api/readings',async(req,res)=>{
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control','no-store');
    if(req.method!=='GET'){res.statusCode=405;res.setHeader('Allow','GET');return res.end(JSON.stringify({error:'method_not_allowed'}));}
    const result=await fetchReading();res.statusCode=result.reading?200:503;res.end(JSON.stringify(result));
  });
}}]});
