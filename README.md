# SignalWatch

대구 현재 기온을 대상으로 하는 외부 데이터 신뢰성 모니터링 대시보드 (ALEPH T04).

## 개발 상태
초기화 단계: 실제 조회, DB 저장, 장애 재현 기능은 아직 미구현.

## 실행
Node.js 22.12+ 권장.

```bash
npm install
npm run dev
npm run build
```

## 공개 합성 자산
ALEPH T04 공개 합성 fixture, 원본 그대로. 제공 ZIP 내부 파일을 `fixtures/aleph-t04/`에 배치한 뒤 `npm run verify:assets` 실행. 실제 기록과 합성 기록은 분리한다.

## 계획
Open-Meteo의 고정 대구 좌표, KST 일별 기록, 마지막 정상값 유지, 5종 실패 및 복구 테스트. 비밀값은 서버 환경변수에만 저장.
