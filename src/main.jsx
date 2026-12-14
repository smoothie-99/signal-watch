import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {signal} from './config/signal.js';
import './style.css';
const labels={none:'정상',timeout:'응답 시간 초과',auth:'외부 API 접근 거부',rate_limit:'호출 제한',offline:'연결 실패',schema_error:'응답 형식 변경'};
const formatTime=value=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'medium'}).format(new Date(value));
function App(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function refresh(){
  setBusy(true);setError('');
  try{const response=await fetch('/api/readings',{cache:'no-store'});const result=await response.json();if(!response.ok||result.error)throw new Error();setData(result);}
  catch{setError('저장소 또는 서버 연결 실패 · 화면에 남은 값은 최신 상태가 아닐 수 있습니다.');}finally{setBusy(false);}
 }
 useEffect(()=>{refresh();},[]);
 const reading=data?.reading,status=data?.status;
 return <main><header><p>EXTERNAL DATA RELIABILITY</p><h1>SignalWatch</h1></header><section><h2>{signal.name}</h2><button disabled={busy} onClick={refresh}>{busy?'조회 중…':'저장된 데이터 새로고침 / 다시 시도'}</button>{error&&<p role="alert">{error}</p>}<p role="status">{status?status.freshness+' / '+status.error_code+' · '+labels[status.error_code]:'미조회'}</p><h2>{reading?reading.normalized_value+' '+reading.unit:'정상 데이터 없음'}</h2>{status?.freshness==='stale'&&reading&&<p>마지막 정상값 · 오래된 값(stale)</p>}<p>출처: {signal.source} | 기준 시간대: {signal.timezone}</p>{reading&&<><p><a href={reading.source_url} target="_blank" rel="noreferrer">원본 API 출처</a></p><p>출처 시각: {formatTime(reading.source_time)} KST</p><p>조회 시각: {formatTime(reading.fetched_at)} KST</p><p>기록 날짜: {reading.record_date}</p><details><summary>원본 응답 / 저장값 대조</summary><pre>{JSON.stringify(data.raw_response,null,2)}</pre><pre>{JSON.stringify(reading,null,2)}</pre></details></>}<h3>일별 기록 ({data?.history?.length??0}건)</h3><p>직전 기록 대비: {data?.delta==null?'비교할 기록 없음':(data.delta>0?'+':'')+data.delta+' °C'}</p><table><thead><tr><th>KST 날짜</th><th>저장값</th><th>출처 시각</th></tr></thead><tbody>{data?.history?.map(r=><tr key={r.id}><td>{r.record_date}</td><td>{r.normalized_value} {r.unit}</td><td>{formatTime(r.source_time)}</td></tr>)}</tbody></table><p>실제 기록 수집은 관리자 서버 경로에서만 수행합니다.</p></section></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
