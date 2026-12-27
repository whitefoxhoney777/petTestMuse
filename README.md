# 돌발톡 (petTestMuse) 🐾

반려동물 **돌발행동 순간** 사진에 한국 집사 말투 말풍선을 붙여 카카오톡·인스타그램 공유 카드로 만드는 React 모바일 웹앱 MVP입니다. AI API 없이 프리셋 대사 기반으로 동작하고, 사진은 서버로 전송되지 않습니다.

## Codespaces에서 열기

1. GitHub에서 이 레포를 열고 **Code → Codespaces → Create codespace**를 누릅니다. (이미 만든 Codespace가 있으면 그걸 여세요. 새로 만들 필요는 없습니다.)
2. 터미널에서 실행합니다.

```bash
npm run dev
```

3. **Ports** 탭에서 5173 포트의 지구본 아이콘(Open in Browser)을 누릅니다. 포트 공개 범위는 Private로 두세요.

`.devcontainer`가 있어 Codespace 생성 시 `npm install`이 자동 실행됩니다.

## 로컬 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview  # http://localhost:4173
```

## 기능

- 무료 샘플 사진 6종(Unsplash) 또는 내 사진 업로드 (15MB 이하, 브라우저 안에서만 처리)
- 성격 말투 6종, 상황별 추천 대사 후보 선택·직접 수정 (최대 60자)
- 내 사진일 때 상황 선택 (간식/목욕/산책/상자/우다다/패션쇼/범용)
- 말풍선 위치(위/가운데/아래), 크기, 좌우 위치 조정
- 오늘의 돌발 점수: 총점·등급(S/A+/A/B+)·칭호와 돌발력/심쿵력/표정 연기/포즈/집사 조종력 막대가 카드 하단에 함께 들어가고, 상황 가중치로 다시 뽑을 수 있음 (전부 칭찬 구간 84~99점, 사진 분석 AI 없는 재미용 점수)
- 카드 비율 1:1(1080×1080), 4:5(1080×1350), 9:16(1080×1920) PNG 저장
- Web Share(지원 브라우저), 공유 문구 복사, 돌발톡 워터마크(브랜드 알약)
- 이름·카드 비율은 브라우저에 기억

## 샘플 사진 출처

샘플 사진 6장은 [Unsplash](https://unsplash.com)의 무료 이미지를 원본 petTest에서 가져온 것입니다. snapshot-push가 바이너리 파일을 올릴 수 없어, 960px로 최적화한 JPEG를 `src/samplePhotos.js`에 data URI로 담아 두었습니다.

## 고지

대사와 돌발 점수는 AI가 각색한 엔터테인먼트입니다. 점수는 외모·건강 판단이 아닌 재미용이며, 실제 반려동물의 생각·감정·건강 상태와 무관하니 진단 용도로 쓰지 마세요.

## 구조

```
index.html
.devcontainer/devcontainer.json
public/            manifest, favicon
src/
  main.jsx         폰트 + 마운트
  App.jsx          상태·인터랙션
  styles.css       스타일 (별도 파일)
  data.js          말투·상황·대사·비율 데이터
  score.js         오늘의 돌발 점수 (항목·가중치·등급·칭호)
  samplePhotos.js  샘플 사진 6장 (최적화 JPEG data URI)
  cardRenderer.js  Canvas 카드 렌더러
captions.md        대사 목록 문서
```
