export function createRepository(env=process.env,fetcher=fetch){
 const base=new URL(env.SUPABASE_URL||'https://invalid.invalid');
 const key=env.SUPABASE_SECRET_KEY||env.SUPABASE_SERVICE_ROLE_KEY;
 if(base.protocol!=='https:'||!base.hostname.endsWith('.supabase.co')||!key)throw new Error('db_configuration');
 const headers={apikey:key,'Content-Type':'application/json'};
 if(!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+key;
 async function request(path,body){
  const response=await fetcher(new URL('/rest/v1/'+path,base),{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw new Error('db_request_failed');
  const content=await response.text();return content?JSON.parse(content):null;
 }
 return {
  save:(reading,raw)=>request('rpc/save_live_reading',{p_reading:reading,p_raw:raw}),
  fail:(code,at)=>request('rpc/save_live_failure',{p_error:code,p_attempted:at}),
  async snapshot(){
   const [states,history]=await Promise.all([
    request('reading_status?signal_id=eq.daegu-temperature&select=freshness,error_code,last_good_reading_id,last_attempt_at,last_success_at'),
    request('daily_readings?signal_id=eq.daegu-temperature&select=*&order=record_date.asc')
   ]);
   const state=states[0]||null;
   const row=history.find(r=>r.id===state?.last_good_reading_id)||null;
   const last=history.at(-1),prev=history.at(-2);
   const delta=last&&prev&&last.unit===prev.unit?Number((last.normalized_value-prev.normalized_value).toFixed(6)):null;
   return {status:state?{freshness:state.freshness,error_code:state.error_code}:null,reading:row,raw_response:row?.raw_response??null,history,delta};
  }
 };
}
