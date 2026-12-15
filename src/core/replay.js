import {validateReading,compareRows} from './validate.js';
import {classifyHttp,failureStatus,SourceError} from './errorHandler.js';
export const resetReplay=()=>({daily_readings:[],current_reading:null,status:null,last_delta:null,last_comparison:compareRows([]),last_run:null,sequence:0});
export function replay(state,fixture){
 const next=structuredClone(state);
 const t=fixture.transport;
 let code='none';
 if(t.mode==='offline')code='offline';
 else if(t.mode==='timeout'||t.delay_ms>t.deadline_ms)code='timeout';
 else if(t.status<200||t.status>=300)code=classifyHttp(t.status);
 else {try{validateReading(fixture.payload);}catch{code='schema_error';}}
 if(code==='none'){
  const r=structuredClone(fixture.payload);
  const i=next.daily_readings.findIndex(row=>row.signal_id===r.signal_id&&row.record_date===r.record_date);
  const previous=next.daily_readings[i];
  const row={record_id:previous?.record_id??('demo-'+r.signal_id+'-'+r.record_date),signal_id:r.signal_id,record_date:r.record_date,normalized_value:r.normalized_value,unit:r.unit,first_fetched_at:previous?.first_fetched_at??r.fetched_at,last_fetched_at:r.fetched_at,reading:r};
  if(i>=0)next.daily_readings[i]=row;else next.daily_readings.push(row);
  next.daily_readings.sort((a,b)=>a.record_date.localeCompare(b.record_date));
  next.current_reading=r;next.status={freshness:'fresh',error_code:'none'};
  next.last_comparison=compareRows(next.daily_readings.filter(x=>x.signal_id===r.signal_id&&x.record_date<=r.record_date));next.last_delta=next.last_comparison.magnitude;
 }else next.status=failureStatus(new SourceError(code));
 next.sequence++;
 next.last_run={fixture_id:fixture.fixture_id,virtual_now:fixture.virtual_now,outcome:code==='none'?'success':'error',error_code:code,retry_after_seconds:t.headers['retry-after']?Number(t.headers['retry-after']):null};
 return next;
}
