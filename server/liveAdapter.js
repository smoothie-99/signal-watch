import {sourceUrl} from '../src/config/signal.js';
import {normalize} from '../src/core/normalize.js';
import {SourceError,classifyHttp,failureStatus} from '../src/core/errorHandler.js';
export async function fetchReading({fetcher=fetch,clock=()=>new Date(),timeoutMs=8000}={}) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeoutMs);
  try {
    const response=await fetcher(sourceUrl,{signal:controller.signal,headers:{accept:'application/json'},cache:'no-store'});
    if(!response.ok) throw new SourceError(classifyHttp(response.status));
    let raw;
    try {raw=await response.json();} catch(error) {if(controller.signal.aborted) throw error; throw new SourceError('schema_error');}
    const reading=normalize(raw,clock());
    return {status:{freshness:'fresh',error_code:'none'},reading,raw_response:raw};
  } catch(error) {
    return {status:failureStatus(controller.signal.aborted?new SourceError('timeout'):error),reading:null};
  } finally {clearTimeout(timer);}
}
