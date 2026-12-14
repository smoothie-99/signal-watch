import React from 'react';
import { createRoot } from 'react-dom/client';
import { signal } from './config/signal.js';
import './style.css';
function App(){return <main><header><p>EXTERNAL DATA RELIABILITY</p><h1>SignalWatch</h1></header><section><h2>{signal.name}</h2><p>데이터 미조회 · 초기 개발 화면</p><p>출처: {signal.source} | 기준 시간대: {signal.timezone}</p><p>실제 API 연동 및 저장 기능은 다음 단계에서 구현합니다.</p></section></main>}
createRoot(document.getElementById('root')).render(<App/>);
