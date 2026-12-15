import {signal,sourceUrl} from '../config/signal.js';
import {kstDate,sourceTime} from './dateUtils.js';
import {SourceError} from './errorHandler.js';
import {validateReading} from './validate.js';
export function normalize(raw,fetchedAt=new Date()){
 try{
  if(raw?.timezone!==signal.timezone||raw.utc_offset_seconds!==32400||raw.current_units?.temperature_2m!=='°C'||!Number.isFinite(raw.current?.temperature_2m))throw new Error();
  return validateReading({signal_id:signal.id,normalized_value:raw.current.temperature_2m,unit:raw.current_units.temperature_2m,source_name:signal.source,source_url:sourceUrl,source_time:sourceTime(raw.current.time),fetched_at:fetchedAt.toISOString(),record_timezone:signal.timezone,record_date:kstDate(fetchedAt)});
 }catch{throw new SourceError('schema_error');}
}
