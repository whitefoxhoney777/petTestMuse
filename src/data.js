import { SAMPLE_PHOTOS } from './samplePhotos.js';

export const TONES = [
  {
    id: 'tsundere',
    name: '츤데레',
    emoji: '😤',
    icon: 'heart',
    desc: '퉁명스러운 척, 사실 다정',
    accent: '#FF8FA8',
    soft: '#FFE5EB',
    bubbleBg: '#FFE3EA',
    bubbleText: '#2B1B1E',
    tagBg: '#FF9DB1',
    tagText: '#2B1B1E',
  },
  {
    id: 'innocent',
    name: '순둥이',
    emoji: '🥺',
    icon: 'sprout',
    desc: '눈망울로 밀어붙이는 반성',
    accent: '#F2C230',
    soft: '#FFF3C5',
    bubbleBg: '#FFF0B8',
    bubbleText: '#2C2417',
    tagBg: '#FFD75E',
    tagText: '#2B2418',
  },
  {
    id: 'boss',
    name: '대장',
    emoji: '👑',
    icon: 'crown',
    desc: '집안 규칙은 내가 정한다',
    accent: '#FF7A4D',
    soft: '#FFE2D6',
    bubbleBg: '#FFD9C7',
    bubbleText: '#2D1B14',
    tagBg: '#FF906B',
    tagText: '#2B1A14',
  },
  {
    id: 'space',
    name: '4차원',
    emoji: '🛸',
    icon: 'orbit',
    desc: '무슨 생각인지 아무도 모름',
    accent: '#8FD45B',
    soft: '#E3F5D3',
    bubbleBg: '#DDF2C6',
    bubbleText: '#1D2A14',
    tagBg: '#A8E075',
    tagText: '#1D2A14',
  },
  {
    id: 'cynic',
    name: '시니컬',
    emoji: '😎',
    icon: 'glasses',
    desc: '다 그렇지 뭐, 하는 쿨한 태도',
    accent: '#8B7BF2',
    soft: '#E9E3FF',
    bubbleBg: '#28231F',
    bubbleText: '#FFF9EE',
    tagBg: '#C3B8FF',
    tagText: '#211B17',
  },
  {
    id: 'hungry',
    name: '배고픔',
    emoji: '🍗',
    icon: 'drumstick',
    desc: '머릿속 90%는 간식 생각',
    accent: '#FFA94D',
    soft: '#FFE8CE',
    bubbleBg: '#FFE5C2',
    bubbleText: '#2E2114',
    tagBg: '#FFBE7A',
    tagText: '#2E2114',
  },
];

export const SAMPLES = [
  {
    id: 'snack-thief',
    title: '간식 도둑',
    pickerTitle: '간식 도둑',
    petName: '치즈',
    image: SAMPLE_PHOTOS['snack-thief'],
    alt: '간식을 올려다보는 주황색 고양이',
    defaultPos: 'bottom',
  },
  {
    id: 'bath-invader',
    title: '욕실 습격',
    pickerTitle: '욕실 습격',
    petName: '라떼',
    image: SAMPLE_PHOTOS['bath-invader'],
    alt: '물에 흠뻑 젖은 골든리트리버',
    defaultPos: 'bottom',
  },
  {
    id: 'walk-refusal',
    title: '산책 거부',
    pickerTitle: '산책 거부',
    petName: '두부',
    image: SAMPLE_PHOTOS['walk-refusal'],
    alt: '눈을 감고 앉아 있는 노란 옷의 프렌치 불독',
    defaultPos: 'top',
  },
  {
    id: 'box-claim',
    title: '택배 상자 점거',
    pickerTitle: '택배 점거',
    petName: '몽이',
    image: SAMPLE_PHOTOS['box-claim'],
    alt: '상자 위에 앞발을 올린 검은색과 흰색 고양이',
    defaultPos: 'bottom',
  },
  {
    id: 'zoomies',
    title: '새벽 우다다',
    pickerTitle: '새벽 우다다',
    petName: '호두',
    image: SAMPLE_PHOTOS['zoomies'],
    alt: '앞발을 번쩍 든 아기 고양이',
    defaultPos: 'bottom',
  },
  {
    id: 'fashion-show',
    title: '거실 패션쇼',
    pickerTitle: '거실 패션쇼',
    petName: '루시',
    image: SAMPLE_PHOTOS['fashion-show'],
    alt: '선글라스를 낀 회색 고양이',
    defaultPos: 'bottom',
  },
];

export const SITUATIONS = [
  { id: 'custom', name: '범용 돌발' },
  { id: 'snack-thief', name: '간식 도둑' },
  { id: 'bath-invader', name: '욕실 습격' },
  { id: 'walk-refusal', name: '산책 거부' },
  { id: 'box-claim', name: '택배 점거' },
  { id: 'zoomies', name: '새벽 우다다' },
  { id: 'fashion-show', name: '패션쇼' },
];

// bandHeight에는 이름·상황 줄 아래 오늘의 돌발 점수 행까지 포함됩니다.
export const FORMATS = [
  { id: '1:1', name: '1:1 정사각', width: 1080, height: 1080, bandHeight: 344 },
  { id: '4:5', name: '4:5 피드', width: 1080, height: 1350, bandHeight: 344 },
  { id: '9:16', name: '9:16 스토리', width: 1080, height: 1920, bandHeight: 366 },
];

export const CUSTOM_SAMPLE = {
  id: 'custom',
  title: '돌발행동 포착',
  pickerTitle: '내 사진',
  petName: '',
  alt: '직접 올린 반려동물 사진',
  defaultPos: 'bottom',
};

/**
 * 상황별 · 말투별 추천 대사.
 * 샘플 사진은 상황에 딱 맞는 대사를, 직접 올린 사진은 범용 대사를 사용해요.
 */
export const CAPTIONS = {
  'snack-thief': {
    tsundere: [
      '누가 달라고 했어? …한 조각만. 딱 한 조각.',
      '흥, 간식 따위가 뭐라고. …안 주면 삐질 거야.',
    ],
    innocent: [
      '저… 눈으로 부탁하면 안 되나요? 한 조각만요.',
      '제가 먹은 게 아니라, 간식이 제 입으로 걸어왔어요.',
    ],
    boss: [
      '이 집 간식은 전부 내 소유다. 안 내놓으면 각오해.',
      '손에 든 거, 3초 안에 내려놓아라. 심판은 나다.',
    ],
    space: [
      '저건 분명 달에서 온 치즈다. 내가 먼저 접수한다.',
      '간식 냄새가 우주에서 제일 강한 파동이야. 응.',
    ],
    cynic: [
      '어차피 내가 먹을 거, 미리 줄 때가 제일 깔끔하지.',
      '인생은 짧고 간식은 금방 식는다. 결론은 하나다.',
    ],
    hungry: [
      '한 조각만? 아니, 이 봉지 하나가 내 한 끼야.',
      '배고파서 그러는 게 아니라, 간식이 나를 부르는 거야.',
    ],
  },
  'bath-invader': {
    tsundere: [
      '물은 싫어. 근데 네가 부르니까… 이번 한 번만.',
      '젖은 거 아니야. 비 오는 날 스타일이야. 신경 쓰지 마.',
    ],
    innocent: [
      '저 물이 먼저 저를 끌어당겼어요… 정말이에요.',
      '거품이 제 몸에 붙어서 떨어지질 않아요. 어떡하죠?',
    ],
    boss: [
      '이 집 물세례는 내가 허락해야 가능하다. 다음부턴 사전 승인.',
      '욕실 사용권은 내가 쥐고 있다. 수건부터 대령해라.',
    ],
    space: [
      '지구인의 목욕 문화는 이해 불가다. 나는 수생 생물이다.',
      '거품 속에서 우주를 봤다. 아주 촉촉한 우주였다.',
    ],
    cynic: [
      '결국 다 젖는다. 인생도 목욕도 대충하면 안 되는 법.',
      '깨끗해졌다고? 겉만 그렇지. 내 속은 여전히 야생이다.',
    ],
    hungry: [
      '이거 혹시 치킨 향 나는 비누인가요? 먹어도 돼요?',
      '목욕 끝나면 간식 준다며. 약속은 지키는 거지?',
    ],
  },
  'walk-refusal': {
    tsundere: [
      '산책? 별로 안 땡겨. …네가 억지로 끌면 못 이기는 척할게.',
      '밖은 춥잖아. 네가 안아준다면 생각해 볼게.',
    ],
    innocent: [
      '저… 오늘은 발이 안 떨어져요. 다음에 가면 안 돼요?',
      '저는 그냥 여기 있을게요. 이 바닥이 너무 포근해요.',
    ],
    boss: [
      '오늘 산책은 휴무다. 집사의 단독 결정은 인정하지 않는다.',
      '이 몸이 움직이려면 간식 계약서부터 써야 한다.',
    ],
    space: [
      '산책은 차원 이동이다. 오늘은 지구에 머무는 날이야.',
      '초능력으로 이미 다녀왔다. 사진만 찍어줘.',
    ],
    cynic: [
      '나가면 뭐 해. 돌아오면 또 나가야 하는데. 집이 최고지.',
      '산책이 인생의 전부라면, 나는 쉬는 게 취미다.',
    ],
    hungry: [
      '산책 가서 간식 얻어먹는 거 아니면 안 나가요.',
      '문 열기 전에 간식부터. 배가 고프면 발이 안 움직여.',
    ],
  },
  'box-claim': {
    tsundere: [
      '내가 앉았다고 다 내 상자는 아니야. …네가 못 쓰는 거지 뭐.',
      '이 상자, 딱히 마음에 드는 건 아니야. 근데 안 비켜.',
    ],
    innocent: [
      '상자가 너무 포근해서 그만 앉아버렸어요. 안 될까요?',
      '택배는 제가 지켜드릴게요. 대신 상자 안에서요.',
    ],
    boss: [
      '이 상자는 내 영토다. 개봉 전에 점거 완료했으니 협상 불가.',
      '택배는 내가 검수한다. 사인은 발도장으로 받아라.',
    ],
    space: [
      '이 상자는 우주선이다. 지금부터 화성으로 출발한다.',
      '상자 속 차원에 입장했습니다. 현실 복귀는 3일 후.',
    ],
    cynic: [
      '네 물건은 내 자리. 세상사 다 그런 거지 뭐.',
      '상자가 나를 선택했다. 거역할 수 없는 운명이다.',
    ],
    hungry: [
      '혹시 이 상자 안에 간식 들어 있어? 아니면 나갈게.',
      '상자 냄새를 맡아보니… 간식은 없네. 그래도 안 나가.',
    ],
  },
  'zoomies': {
    tsundere: [
      '우다다? 아니야, 그냥 발톱 정리 좀 한 거야. 조용히 해.',
      '네가 잠든 틈에만 뛰는 거야. 내가 배려하는 거지.',
    ],
    innocent: [
      '저… 발이 자꾸 멋대로 움직여요. 멈추는 법을 모르겠어요.',
      '새벽 세 시는 제가 운동하는 시간이에요. 조용히 해드릴게요!',
    ],
    boss: [
      '새벽 3시는 내 훈련 시간이다. 집사는 계속 자도록.',
      '이 집의 야간 통행권은 내가 독점한다. 2층은 내 구역.',
    ],
    space: [
      '자정이 지나면 내 몸에 터보 엔진이 켜진다. 우주로 간다!',
      '발끝에 중력이 꺼졌어. 지금 내가 날고 있는 중인가 봐.',
    ],
    cynic: [
      '낮엔 잠, 밤엔 질주. 이게 진짜 고양이의 시간표지.',
      '사람이 잠들어야 세상이 조용해진다. 그때가 내 무대다.',
    ],
    hungry: [
      '밤에 뛰면 배가 고파져서 더 뛰게 돼. 악순환이야.',
      '새벽 운동은 간식 소화 운동이다. 다음은 야식 시간.',
    ],
  },
  'fashion-show': {
    tsundere: [
      '이 선글라스? 그냥 눈부셔서 낀 거야. 어울린다는 말은 하지 마.',
      '패션쇼? 별로 내키지 않지만, 네가 보겠다니 한 번만.',
    ],
    innocent: [
      '선글라스가 저를 찾아온 것 같아요… 어울리나요?',
      '거실이 무대인 줄 알았어요. 열심히 걸어볼게요!',
    ],
    boss: [
      '오늘의 런웨이는 내가 접수한다. 박수는 3초 뒤에.',
      '집사는 카메라만 들어라. 이 몸의 패션은 내가 결정한다.',
    ],
    space: [
      '나는 다른 별에서 온 패션 외계인이다. 이 행성의 유행은 내가 이끈다.',
      '선글라스 너머로 미래가 보인다. 다음 시즌은 은색이다.',
    ],
    cynic: [
      '유행은 돌고 돈다지만, 내 스타일은 애초에 정점이지.',
      '패션이란 자신감이다. 나는 그냥 아무것도 안 해도 완성.',
    ],
    hungry: [
      '패션쇼 끝나면 시상식 있다며? 상품은 간식이 좋겠어.',
      '이 선글라스, 혹시 먹는 건가요? 아… 아니군요.',
    ],
  },
};

export const CUSTOM_CAPTIONS = {
  tsundere: [
    '내가 이랬다고? …증거는 사진뿐이야. 믿지 마.',
    '딱히 재미있어서 한 건 아니야. 네가 웃으라고.',
    '흥, 다음엔 더 대단한 걸 보여줄게. 기대는 하지 마.',
  ],
  innocent: [
    '저도 모르게 그랬어요… 다음엔 조심할게요.',
    '제가 한 게 맞는데, 너무 귀여우면 안 되나요?',
    '혼내지 마세요… 대신 간식 주시면 반성문 쓸게요.',
  ],
  boss: [
    '이 정도 돌발행동쯤은 내 일상이다. 특별할 것도 없지.',
    '집사는 조용히 사진만 찍어라. 내가 연출한다.',
    '규칙? 내가 만드는 거다. 이 집에서 나보다 센 건 없다.',
  ],
  space: [
    '지구에 온 지 얼마 안 돼서… 이게 맞는 행동인지 모르겠어.',
    '방금 우주와 교신했는데, 이게 정답이라 했다.',
    '내 안에 있는 외계인이 시킨 일이다. 나는 무죄다.',
  ],
  cynic: [
    '어차피 또 이럴 거 알면서 뭘 새삼스럽게.',
    '인생은 예측 불가. 그래서 나는 오늘도 예측 불가.',
    '사진 한 장 남겼으니, 이 사건은 이제 역사다.',
  ],
  hungry: [
    '이 행동은 배고파서 그런 게 아니야. …혹시 간식 있어?',
    '간식 냄새에 이끌려 온 몸이 먼저 움직였다.',
    '다 설명했으니 이제 간식 줄 시간 아닌가요?',
  ],
};

export function getCaptions(situationId, toneId) {
  const list = CAPTIONS[situationId]?.[toneId] ?? CUSTOM_CAPTIONS[toneId];
  return list?.length ? list : ['오늘도 무사히(?) 사고 쳤습니다.'];
}
