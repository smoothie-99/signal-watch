import {kstDate} from './dateUtils.js';
export const fields=['signal_id','normalized_value','unit','source_name','source_url','source_time','fetched_at','record_timezone','record_date'];
const timestamp=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(v)&&Number.isFinite(Date.parse(v));
export function validateReading(r){
 if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==fields.length||!fields.every(k=>Object.hasOwn(r,k)))throw new Error('schema_error');
 if(typeof r.signal_id!=='string'||r.signal_id.length>100||!(/^[a-z0-9][a-z0-9._-]*$/).test(r.signal_id)||!Number.isFinite(r.normalized_value))throw new Error('schema_error');
 for(const [k,max] of [['unit',24],['source_name',120]])if(typeof r[k]!=='string'||!r[k].trim()||r[k].length>max)throw new Error('schema_error');
 if(typeof r.source_url!=='string'||!r.source_url.startsWith('https://')||new URL(r.source_url).protocol!=='https:'||(r.source_time!==null&&!timestamp(r.source_time))||!timestamp(r.fetched_at)||r.record_timezone!=='Asia/Seoul'||r.record_date!==kstDate(new Date(r.fetched_at)))throw new Error('schema_error');
 return r;
}
export function compareRows(rows){
 const sorted=[...rows].sort((a,b)=>a.record_date.localeCompare(b.record_date));
 const current=sorted.at(-1),previous=sorted.at(-2);
 if(!current||!previous)return {state:'insufficient',direction:null,magnitude:null,unit:null,signed:null};
 if(current.unit!==previous.unit)return {state:'unit_mismatch',direction:null,magnitude:null,unit:null,signed:null};
 const signed=Number((current.normalized_value-previous.normalized_value).toFixed(6));
 return {state:'comparable',direction:signed>0?'increase':signed<0?'decrease':'unchanged',magnitude:Math.abs(signed),unit:current.unit,signed};
}
