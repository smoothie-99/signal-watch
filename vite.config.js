import {defineConfig,loadEnv} from 'vite';
import {handleReadings} from './server/readingsService.js';
export default defineConfig(({mode})=>{
 const env={...loadEnv(mode,process.cwd(),''),...process.env};
 return {plugins:[{name:'local-readings-api',configureServer(server){
 server.middlewares.use('/api/readings',async(req,res)=>{
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');res.setHeader('Allow','GET, POST');
  const result=await handleReadings(req.method,req.headers['x-capture-token'],env);
  res.statusCode=result.code;res.end(JSON.stringify(result.body));
 });
 }}]};
});
