# Antigravity 코드 개선 기록 — iOS 저장 안내 · 공유 중복 탭 가드

돌발톡(petTestMuse)의 **저장·공유 흐름**을 Antigravity 리뷰를 반복 반영하며 다듬은 과정을 기록합니다. 변경은 전부 `src/App.jsx` 한 파일에 한정했고, 각 라운드마다 `npm run build`와 Playwright(headless Chromium) 동작 검증을 거쳤습니다.

## 0. 최초 진단

실제 앱을 구동해 사진 업로드 → 말풍선 편집 → PNG 렌더(1:1·4:5·9:16) → 다운로드 → 네이티브 공유 → 문구 복사 전 구간을 확인한 결과, **기능적으로 막히는 지점은 없었습니다.** 지원되지 않는 API(`navigator.share`, 보안 컨텍스트 전용 `navigator.clipboard`)는 모두 graceful degradation으로 처리돼 있었습니다. 다만 모바일 우선 앱이라는 특성상 iOS·인앱 브라우저에서의 저장 경험이 잠재적 위험으로 남아, 이를 출발점으로 개선을 진행했습니다.

## 1라운드 — 기본 방어

- **iOS·인앱 브라우저 다운로드 폴백**: `<a download>`를 무시하고 이미지를 새 탭으로 열어버리는 환경(iOS Safari, 카카오톡·인스타그램 등 인앱 WebView)을 `detectUnreliableDownload()`로 감지. 해당 환경에서는 길게 눌러 저장하도록 안내.
- **공유 버튼 중복 탭 가드**: 공유가 진행 중일 때 다시 누르면 `navigator.share`가 `InvalidStateError`로 거부되는 문제를 `sharingRef` 재진입 가드로 차단.

## 2라운드 — 재리뷰 반영

- **다운로드는 "시도"하되 거짓 "저장 완료" 제거**: iOS·인앱에서도 다운로드 클릭 자체는 실행하고, 성공을 장담할 수 없는 환경에서는 `setSaved(true)`를 호출하지 않아 버튼이 거짓 "저장 완료!"를 표시하지 않도록 변경. 대신 **길게 눌러 저장 안내를 결과 시트 안에 영구 노출**(`saveHint` 상태 + `.help-tip` 박스). 토스트처럼 사라지지 않음.
- **`InvalidStateError` 무조건 삼키지 않음**: 중복 탭은 `sharingRef` 가드가 호출 자체를 막으므로, catch로 들어오는 `InvalidStateError`는 첫 탭의 실제 실패로 간주해 오류 안내를 표시. (catch는 `AbortError`만 조용히 무시.)
- **`closeResult`에서 `sharingRef` 초기화**: 시트를 닫은 뒤 다음 카드에서 공유가 영원히 막히지 않도록 잠금 해제.

## 3라운드 — 재리뷰 반영

- **`sharingRef` boolean → 호출별 토큰**: 호출마다 고유 토큰(`{}`)을 만들어 잠그고, `finally`에서 `sharingRef.current === shareToken`일 때만 해제. 공유 A가 진행 중일 때 시트를 닫아(=`closeResult`가 잠금 해제) 새 공유 B가 시작된 뒤, 뒤늦게 끝난 A가 **B의 잠금을 실수로 풀어버리는 레이스**를 방지.
- **Escape 닫기 경로 통일**: Escape 키 핸들러가 `setResult(null)`을 직접 호출하던 것을 `closeResult()`로 변경. 오버레이 클릭·닫기 버튼과 동일하게 `saved`/`saveHint`/`copied`/`sharingRef`를 모두 초기화.
- **`saveHint` 아이콘 `aria-hidden`**: 안내 박스의 장식용 자물쇠 아이콘에 `aria-hidden="true"`를 더해 스크린리더에서 제외.

## 검증 요약

| 항목 | 결과 |
|---|---|
| 빌드 | `npm run build` 매 라운드 성공 |
| iOS UA 저장 | 다운로드 시도됨, 거짓 "저장 완료" 없음, 안내 박스 영구 노출, 아이콘 `aria-hidden="true"` |
| 데스크톱 저장 | 다운로드 정상, "저장 완료!" 표시 — 회귀 없음 |
| 공유 중복 탭 | `navigator.share` 1회만 호출, 오류 토스트 0건 |
| 첫 탭 `InvalidStateError` | 오류 안내 표시(무조건 삼키지 않음) |
| Escape → closeResult | 닫은 뒤 새 카드에서 공유 재개 정상(토큰/잠금 초기화) |
| 토큰 가드 | 스테일 호출이 최신 잠금을 해제하지 않음 |
