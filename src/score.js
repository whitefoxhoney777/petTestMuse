/**
 * 오늘의 돌발 점수.
 * 외모·건강 판단이 아니라 캐릭터 재미용 점수라서, 전부 칭찬 구간(84~99)에서만 나와요.
 * 사진 분석 AI 없이 상황 가중치 + 무작위로 뽑습니다.
 */

export const SCORE_CATEGORIES = [
  { id: 'chaos', label: '돌발력', title: '돌발 천재' },
  { id: 'heart', label: '심쿵력', title: '심쿵 장인' },
  { id: 'acting', label: '표정 연기', title: '표정 연기파' },
  { id: 'pose', label: '포즈', title: '포즈 모델' },
  { id: 'control', label: '집사 조종력', title: '간식 협상가' },
];

// 상황별 가중치 (돌발력, 심쿵력, 표정 연기, 포즈, 집사 조종력 순서)
const SITUATION_BOOSTS = {
  custom: [6, 2, 4, 2, 3],
  'snack-thief': [4, 2, 3, 0, 9],
  'bath-invader': [7, 1, 6, 2, 2],
  'walk-refusal': [3, 3, 6, 4, 8],
  'box-claim': [5, 4, 3, 7, 4],
  zoomies: [10, 2, 5, 3, 3],
  'fashion-show': [2, 7, 4, 10, 3],
};

export function rollScores(situationId) {
  const boosts = SITUATION_BOOSTS[situationId] || SITUATION_BOOSTS.custom;
  return boosts.map((boost) => {
    const base = 84 + Math.floor(Math.random() * 11); // 84~94
    return Math.min(99, base + Math.round(boost / 2));
  });
}

export function summarizeScores(scores) {
  const total = Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length);
  const grade = total >= 95 ? 'S' : total >= 92 ? 'A+' : total >= 89 ? 'A' : 'B+';
  const topIndex = scores.indexOf(Math.max(...scores));
  const title = SCORE_CATEGORIES[topIndex].title;
  const level = Math.max(1, Math.round((scores[topIndex] - 80) / 2));
  return { total, grade, title, level, topIndex };
}
