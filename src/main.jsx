import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {signal} from './config/signal.js';
import './style.css';
const labels={none:'정상',timeout:'응답 시간 초과',auth:'외부 API 접근 거부',rate_limit:'호출 제한',offline:'연결 실패',schema_error:'응답 형식 변경'};
const formatTime=value=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'medium'}).format(new Date(value));
function App(){
 const [data,setData]=useState(null),[status,setStatus]=useState(null),[busy,setBusy]=useState(false);
 async function refresh(){
   setBusy(true);
   try{const response=await fetch('/api/readings',{cache:'no-store'});const result=await response.json();if(!result.status)throw new Error();setStatus(result.status);if(result.reading)setData(result);}
   catch{setStatus({freshness:'stale',error_code:'offline'});}finally{setBusy(false);}
 }
 const reading=data?.reading;
 return <main><header><p>EXTERNAL DATA RELIABILITY</p><h1>SignalWatch</h1></header><section><h2>{signal.name}</h2><button disabled={busy} onClick={refresh}>{busy?'조회 중…':'실제 데이터 조회 / 다시 시도'}</button><p role="status">{status?status.freshness+' / '+status.error_code+' · '+labels[status.error_code]:'미조회'}</p><h2>{reading?reading.normalized_value+' '+reading.unit:'정상 데이터 없음'}</h2>{status?.freshness==='stale'&&reading&&<p>마지막 정상값 · 오래된 값(stale)</p>}<p>출처: {signal.source} | 기준 시간대: {signal.timezone}</p>{reading&&<><p><a href={reading.source_url} target="_blank" rel="noreferrer">원본 API 출처</a></p><p>출처 시각: {formatTime(reading.source_time)} KST</p><p>조회 시각: {formatTime(reading.fetched_at)} KST</p><p>기록 날짜: {reading.record_date}</p><details><summary>원본 응답 / 정규화 값 대조</summary><pre>{JSON.stringify(data.raw_response,null,2)}</pre><pre>{JSON.stringify(reading,null,2)}</pre></details></>}<p>현재 단계: 화면 메모리만 사용하며 영구 저장은 아직 미구현.</p></section></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
