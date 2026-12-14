import {timingSafeEqual} from 'node:crypto';
import {createRepository} from './readingRepository.js';
import {fetchReading} from './liveAdapter.js';
export async function handleReadings(method,token,env=process.env,{repositoryFactory=createRepository,live=fetchReading}={}){
 if(!['GET','POST'].includes(method))return {code:405,body:{error:'method_not_allowed'}};
 if(method==='POST'){
  const expected=env.CAPTURE_TOKEN||'';
  const actual=typeof token==='string'?token:'';
  if(expected.length<32||Buffer.byteLength(actual)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(actual),Buffer.from(expected)))return {code:403,body:{error:'capture_forbidden'}};
 }
 try{
  const repo=repositoryFactory(env);
  if(method==='POST'){
   const result=await live();
   if(result.reading)await repo.save(result.reading,result.raw_response);
   else await repo.fail(result.status.error_code,new Date().toISOString());
   const body=await repo.snapshot();
   return {code:result.reading?200:503,body};
  }
  return {code:200,body:await repo.snapshot()};
 }catch{return {code:503,body:{error:'storage_unavailable'}};}
}
