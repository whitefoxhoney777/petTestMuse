import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Copy,
  Crown,
  Dices,
  Download,
  Drumstick,
  Glasses,
  Heart,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  Orbit,
  PawPrint,
  Share2,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { CUSTOM_SAMPLE, FORMATS, SAMPLES, SITUATIONS, TONES, getCaptions } from './data.js';
import { renderShareCard } from './cardRenderer.js';
import { SCORE_CATEGORIES, rollScores, summarizeScores } from './score.js';

const TONE_ICONS = {
  heart: Heart,
  sprout: Sprout,
  crown: Crown,
  orbit: Orbit,
  glasses: Glasses,
  drumstick: Drumstick,
};

const MAX_CAPTION = 60;
const MAX_NAME = 8;
const clip = (text, max) => [...text].slice(0, max).join('');

const CONFETTI = [
  { x: '8%', dx: '-28px', rot: '220deg', color: '#FF6B45', delay: '0.05s', dur: '1.7s' },
  { x: '18%', dx: '22px', rot: '-180deg', color: '#FFD75E', delay: '0.2s', dur: '1.9s' },
  { x: '28%', dx: '-16px', rot: '260deg', color: '#9EDC6B', delay: '0s', dur: '1.6s' },
  { x: '38%', dx: '30px', rot: '-240deg', color: '#FF9DB1', delay: '0.28s', dur: '2s' },
  { x: '48%', dx: '-24px', rot: '200deg', color: '#C3B8FF', delay: '0.12s', dur: '1.75s' },
  { x: '58%', dx: '18px', rot: '-200deg', color: '#FFBE7A', delay: '0.22s', dur: '1.85s' },
  { x: '68%', dx: '-30px', rot: '280deg', color: '#FF6B45', delay: '0.04s', dur: '1.65s' },
  { x: '78%', dx: '24px', rot: '-160deg', color: '#FFD75E', delay: '0.18s', dur: '1.95s' },
  { x: '88%', dx: '-18px', rot: '240deg', color: '#9EDC6B', delay: '0.1s', dur: '1.7s' },
  { x: '94%', dx: '12px', rot: '-220deg', color: '#FF9DB1', delay: '0.3s', dur: '1.8s' },
];

function formatDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}. ${month}. ${day}`;
}

function getBubbleSizeClass(text) {
  const length = [...(text || '')].length;
  if (length <= 28) return 'normal';
  if (length <= 40) return 'md';
  if (length <= 52) return 'sm';
  return 'xs';
}

function detectNativeShare() {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
  try {
    if (typeof navigator.canShare !== 'function') return false;
    const probe = new File([new Blob(['x'], { type: 'image/png' })], 'probe.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

// iOS Safari와 카카오톡·인스타그램 등 인앱 브라우저는 <a download>를 무시하고
// 이미지를 새 탭으로 열어버려 저장이 실패해요. 이런 환경은 길게 눌러 저장 안내로 돌립니다.
function detectUnreliableDownload() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua)
    || (/Macintosh/.test(ua) && typeof document !== 'undefined' && 'ontouchend' in document);
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|DaumApps|; wv\)/i.test(ua);
  return isIOS || inApp;
}

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 클립보드 API가 막힌 환경에서는 예전 방식으로 시도해요.
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

function StepHead({ number, title, desc, id }) {
  return (
    <div className="step-head">
      <span className="step-num" aria-hidden="true">
        {number}
      </span>
      <div className="step-copy">
        <h2 id={id}>{title}</h2>
        <p>{desc}</p>
      </div>
    </div>
  );
}

function ResultSheet({
  result,
  tone,
  petName,
  caption,
  saved,
  copied,
  canShare,
  saveHint,
  onClose,
  onDownload,
  onShare,
  onCopy,
}) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="sheet result-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        aria-describedby="result-desc"
      >
        <div className="sheet-handle" aria-hidden="true" />
        <button ref={closeRef} type="button" className="sheet-close" onClick={onClose} aria-label="완성 카드 창 닫기">
          <X size={20} strokeWidth={2.6} />
        </button>

        <div className="confetti-layer" aria-hidden="true">
          {CONFETTI.map((piece, index) => (
            <span
              key={index}
              className="confetti"
              style={{
                '--x': piece.x,
                '--dx': piece.dx,
                '--rot': piece.rot,
                '--c': piece.color,
                '--delay': piece.delay,
                '--dur': piece.dur,
              }}
            />
          ))}
        </div>

        <header className="result-head">
          <span className="result-eyebrow">
            <Sparkles size={14} /> 공유 카드 완성!
          </span>
          <h2 id="result-title">짜잔, 완성됐어요!</h2>
          <p id="result-desc">이미지로 저장하거나 친구에게 자랑해 보세요.</p>
        </header>

        <div className="result-preview">
          <img src={result.url} alt={`${petName}의 ${tone.name} 말투가 담긴 공유 카드`} />
        </div>

        <div className="result-actions">
          <button type="button" className="cta-btn cta-btn--result" onClick={onDownload}>
            {saved ? (
              <>
                <Check size={22} strokeWidth={3} /> 저장 완료!
              </>
            ) : (
              <>
                <Download size={21} strokeWidth={2.6} /> 이미지 저장하기
              </>
            )}
          </button>
          <div className="result-subactions">
            {canShare && (
              <button type="button" className="ghost-btn" onClick={onShare}>
                <Share2 size={18} strokeWidth={2.4} /> 공유하기
              </button>
            )}
            <button type="button" className="ghost-btn" onClick={onCopy}>
              {copied ? (
                <>
                  <Check size={18} strokeWidth={2.8} /> 복사 완료
                </>
              ) : (
                <>
                  <Copy size={18} strokeWidth={2.4} /> 문구 복사
                </>
              )}
            </button>
          </div>
        </div>

        {saveHint && (
          <div className="help-tip" role="status">
            <LockKeyhole size={17} aria-hidden="true" />
            <p>이 브라우저에서는 자동 저장이 안 될 수 있어요. 위 카드 이미지를 길게 눌러 저장해 주세요.</p>
          </div>
        )}

        <p className="result-foot">
          PNG <span aria-hidden="true">·</span> 인스타그램·스토리·단체방에 딱!
        </p>
      </section>
    </div>
  );
}

function HelpSheet({ onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="sheet help-sheet" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div className="sheet-handle" aria-hidden="true" />
        <button ref={closeRef} type="button" className="sheet-close" onClick={onClose} aria-label="만드는 법 닫기">
          <X size={20} strokeWidth={2.6} />
        </button>

        <header className="help-head">
          <span className="result-eyebrow">
            <PawPrint size={14} /> 돌발톡 사용법
          </span>
          <h2 id="help-title">돌발톡, 이렇게 만들어요</h2>
          <p>1분이면 우리 집 애들 전용 공유 카드 완성!</p>
        </header>

        <ol className="help-steps">
          <li>
            <span className="help-step-icon help-step-icon--photo">
              <Camera size={22} />
            </span>
            <div>
              <strong>돌발 사진 고르기</strong>
              <p>샘플 사진을 골라도 좋고, 내 앨범의 사진을 올려도 좋아요.</p>
            </div>
          </li>
          <li>
            <span className="help-step-icon help-step-icon--tone">
              <Heart size={22} />
            </span>
            <div>
              <strong>성격 말투 고르기</strong>
              <p>츤데레부터 배고픔까지, 여섯 가지 말투 중 우리 애와 닮은 걸 골라요.</p>
            </div>
          </li>
          <li>
            <span className="help-step-icon help-step-icon--bubble">
              <Sparkles size={22} />
            </span>
            <div>
              <strong>한마디 붙이고 저장</strong>
              <p>추천 대사를 뽑거나 직접 고쳐 쓰고, 말풍선 위치까지 정한 뒤 이미지로 저장해요.</p>
            </div>
          </li>
        </ol>

        <div className="help-tip">
          <LockKeyhole size={17} />
          <p>올린 사진은 서버로 보내지지 않아요. 카드 만들기도 저장도 모두 이 브라우저 안에서만 이뤄져요.</p>
        </div>

        <button type="button" className="cta-btn" onClick={onClose}>
          <Sparkles size={20} /> 알겠어요, 만들어 볼게요!
        </button>
      </section>
    </div>
  );
}

export default function App() {
  const firstSample = SAMPLES[0];
  const firstTone = TONES[0];

  const [sampleId, setSampleId] = useState(firstSample.id);
  const [customImage, setCustomImage] = useState(null);
  const [toneId, setToneId] = useState(firstTone.id);
  const [caption, setCaption] = useState(() => getCaptions(firstSample.id, firstTone.id)[0]);
  const [captionCursor, setCaptionCursor] = useState(0);
  const [bubblePos, setBubblePos] = useState(firstSample.defaultPos);
  const [formatId, setFormatId] = useState(() => localStorage.getItem('dolbal-format') || '4:5');
  const [bubbleScale, setBubbleScale] = useState(1);
  const [bubbleOffsetX, setBubbleOffsetX] = useState(0);
  const [situationId, setSituationId] = useState('custom');
  const [scores, setScores] = useState(() => rollScores(firstSample.id));
  const [petName, setPetName] = useState(() => localStorage.getItem('dolbal-name') || firstSample.petName);
  const [bubblePulse, setBubblePulse] = useState(0);
  const [shufflePulse, setShufflePulse] = useState(0);
  const [toast, setToast] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [creating, setCreating] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveHint, setSaveHint] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [canShare] = useState(detectNativeShare);
  const [unreliableDownload] = useState(detectUnreliableDownload);
  const dateText = useRef(formatDate()).current;
  useEffect(() => { localStorage.setItem('dolbal-format', formatId); }, [formatId]);
  useEffect(() => { if (petName) localStorage.setItem('dolbal-name', petName); }, [petName]);

  const fileInputRef = useRef(null);
  const cardRef = useRef(null);
  const ctaRef = useRef(null);
  const captionRef = useRef(null);
  const toastTimerRef = useRef(null);
  const uploadTokenRef = useRef(0);
  const sharingRef = useRef(null);

  const sample = sampleId === 'custom' ? null : SAMPLES.find((item) => item.id === sampleId) || firstSample;
  const isCustom = sampleId === 'custom';
  const active = isCustom ? CUSTOM_SAMPLE : sample;
  const tone = TONES.find((item) => item.id === toneId) || firstTone;
  const imageSrc = isCustom ? customImage?.url || null : sample.image;
  const format = FORMATS.find((item) => item.id === formatId) || FORMATS[1];
  const captionSituation = isCustom ? situationId : sampleId;
  const captionCandidates = getCaptions(captionSituation, toneId);
  const incidentTitle = isCustom && situationId !== 'custom'
    ? SITUATIONS.find((item) => item.id === situationId)?.name || active.title
    : active.title;
  const episode = isCustom ? SAMPLES.length + 1 : SAMPLES.findIndex((item) => item.id === sampleId) + 1;
  const displayName = petName.trim() || '우리 집 애';
  const scoreSummary = summarizeScores(scores);
  const trimmedCaption = caption.trim();
  const bubbleSizeClass = getBubbleSizeClass(trimmedCaption || '여기에 한마디를 적어보세요');
  const ToneIcon = TONE_ICONS[tone.icon] || Heart;

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ message, variant, key: Date.now() });
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // 업로드한 사진의 임시 URL 정리
  useEffect(
    () => () => {
      if (customImage?.url) URL.revokeObjectURL(customImage.url);
    },
    [customImage?.url],
  );

  // 완성 카드 이미지 URL 정리
  useEffect(
    () => () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    },
    [result?.url],
  );

  useEffect(
    () => () => {
      window.clearTimeout(toastTimerRef.current);
    },
    [],
  );

  // 모달 열림: 배경 스크롤 잠금 + ESC로 닫기
  useEffect(() => {
    if (!result && !helpOpen) return undefined;
    const body = document.body;
    const previous = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
    };
    const scrollY = window.scrollY;
    // iOS Safari는 overflow: hidden만으로 배경 스크롤이 잠기지 않아서 모바일에서는 body를 고정한다.
    const lockWithFixed = window.matchMedia('(max-width: 1023px)').matches;
    body.style.overflow = 'hidden';
    if (lockWithFixed) {
      body.style.position = 'fixed';
      body.style.top = `-${scrollY}px`;
      body.style.width = '100%';
    }

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (result) closeResult();
      else if (helpOpen) setHelpOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      body.style.overflow = previous.overflow;
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      if (lockWithFixed) window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' });
    };
  }, [result, helpOpen]);

  // 모바일: 미리보기가 화면 밖으로 나가고 하단 CTA가 아직 안 보일 때만 고정 버튼 표시
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const cardNode = cardRef.current;
    const ctaNode = ctaRef.current;
    let cardVisible = true;
    let ctaVisible = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === cardNode) cardVisible = entry.isIntersecting;
          if (entry.target === ctaNode) ctaVisible = entry.isIntersecting;
        });
        setShowStickyCta(!cardVisible && !ctaVisible);
      },
      { threshold: 0.02 },
    );

    if (cardNode) observer.observe(cardNode);
    if (ctaNode) observer.observe(ctaNode);
    return () => observer.disconnect();
  }, []);

  const resetCaptionFor = (situation, nextToneId) => {
    const list = getCaptions(situation, nextToneId);
    setCaption(list[0]);
    setCaptionCursor(0);
    setBubblePulse((value) => value + 1);
  };

  const handleSelectSample = (id) => {
    if (id === sampleId) return;
    uploadTokenRef.current += 1;
    const nextSample = SAMPLES.find((item) => item.id === id);
    if (!nextSample) return;
    setSampleId(id);
    setPetName(nextSample.petName);
    setBubblePos(nextSample.defaultPos);
    resetCaptionFor(id, toneId); setSituationId(id);
    setScores(rollScores(id));
  };

  const handleRerollScores = () => {
    setScores(rollScores(captionSituation));
  };

  const handleSelectTone = (id) => {
    if (id === toneId) return;
    setToneId(id);
    resetCaptionFor(captionSituation, id);
  };

  const handleShuffle = () => {
    const list = getCaptions(captionSituation, toneId);
    const nextCursor = (captionCursor + 1) % list.length;
    setCaptionCursor(nextCursor);
    setCaption(list[nextCursor]);
    setBubblePulse((value) => value + 1);
    setShufflePulse((value) => value + 1);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('이미지 파일만 올릴 수 있어요. (JPG, PNG, WEBP 등)', 'error');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      showToast('사진은 15MB 이하로 올려주세요.', 'error');
      return;
    }

    const url = URL.createObjectURL(file);
    const token = uploadTokenRef.current + 1;
    uploadTokenRef.current = token;
    const probe = new Image();
    probe.decoding = 'async';
    probe.onload = () => {
      if (uploadTokenRef.current !== token) {
        URL.revokeObjectURL(url);
        return;
      }
      setCustomImage({ url, name: file.name });
      setSampleId('custom');
      setPetName('');
      setBubblePos('bottom');
      setSituationId('custom'); resetCaptionFor('custom', toneId);
      setScores(rollScores('custom'));
      showToast('사진을 불러왔어요! 이제 한마디를 골라보세요.');
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      showToast('이미지를 읽을 수 없어요. 다른 사진을 골라주세요.', 'error');
    };
    probe.src = url;
  };

  const handleCreate = async () => {
    if (creating) return;
    if (!imageSrc) {
      showToast('먼저 돌발 사진을 골라주세요.', 'error');
      return;
    }
    if (!trimmedCaption) {
      showToast('말풍선에 넣을 한마디를 적어주세요.', 'error');
      captionRef.current?.focus();
      return;
    }

    setCreating(true);
    try {
      const blob = await renderShareCard({
        imageSrc,
        caption: trimmedCaption,
        tone,
        position: bubblePos,
        petName: displayName,
        incidentTitle,
        episode,
        dateText,
        format,
        bubbleScale,
        bubbleOffsetX,
        score: { scores, ...scoreSummary },
      });
      const url = URL.createObjectURL(blob);
      setSaved(false);
      setSaveHint(false);
      setCopied(false);
      setResult({
        blob,
        url,
        filename: `dolbaltalk-${formatId.replace(':', 'x')}-${toneId}.png`,
      });
    } catch (error) {
      showToast(error?.message || '카드를 만들지 못했어요. 다시 시도해 주세요.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    // iOS Safari·인앱 브라우저는 download 속성을 무시하고 새 탭으로 열 수 있어서
    // 다운로드는 시도하되, 성공을 장담할 수 없는 환경에서는 "저장 완료" 대신
    // 길게 눌러 저장하는 방법을 시트 안에 계속 보여줘요.
    const link = document.createElement('a');
    link.href = result.url;
    link.download = result.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (unreliableDownload) {
      setSaveHint(true);
    } else {
      setSaved(true);
      showToast('공유 카드 이미지를 저장했어요!');
    }
  };

  const handleShare = async () => {
    if (!result) return;
    // 공유 창이 이미 열려 있는데 또 누르면 navigator.share가 InvalidStateError로 거부돼요.
    if (sharingRef.current) return;
    // 호출별 토큰: 이 호출이 건 잠금일 때만 풀어요. 그 사이 시트를 닫았다가(closeResult가
    // 잠금 해제) 다른 공유가 시작되면, 뒤늦게 끝난 이 호출이 남의 잠금을 풀지 않도록 막아줘요.
    const shareToken = {};
    sharingRef.current = shareToken;
    try {
      const file = new File([result.blob], result.filename, { type: 'image/png' });
      if (!navigator.canShare?.({ files: [file] })) {
        showToast('이 브라우저에서는 이미지 저장 후 공유해 주세요.', 'error');
        return;
      }
      await navigator.share({
        files: [file],
        title: '돌발톡 — 오늘의 돌발행동',
        text: `${displayName}의 돌발행동: "${trimmedCaption}"`,
      });
    } catch (error) {
      // 중복 탭은 위 sharingRef 가드가 막아주니, 여기로 들어오는 InvalidStateError는
      // 첫 탭 자체의 실패라 삼키지 않고 안내해요.
      if (error?.name !== 'AbortError') {
        showToast('공유 창을 열지 못했어요. 이미지로 저장해 주세요.', 'error');
      }
    } finally {
      if (sharingRef.current === shareToken) sharingRef.current = null;
    }
  };

  const handleCopy = async () => {
    const shareText = `${displayName}의 돌발행동: "${trimmedCaption}"\n— ${tone.name} 모드, 돌발톡`;
    const ok = await writeClipboard(shareText);
    if (ok) {
      setCopied(true);
      showToast('공유 문구를 복사했어요.');
    } else {
      showToast('문구를 복사하지 못했어요. 길게 눌러 복사해 주세요.', 'error');
    }
  };

  const closeResult = () => {
    setResult(null);
    setSaved(false);
    setSaveHint(false);
    setCopied(false);
    sharingRef.current = null;
  };

  const cardVars = {
    '--tone-accent': tone.accent,
    '--tone-soft': tone.soft,
    '--bubble-bg': tone.bubbleBg,
    '--bubble-text': tone.bubbleText,
    '--tag-bg': tone.tagBg,
    '--tag-text': tone.tagText,
  };

  return (
    <div id="top" className="app">
      <header className="site-header shell">
        <a className="brand" href="#top" aria-label="돌발톡 처음으로">
          <span className="brand-mark" aria-hidden="true">
            <PawPrint size={22} strokeWidth={2.8} />
          </span>
          <span className="brand-name">돌발톡</span>
          <span className="brand-badge">MVP</span>
        </a>
        <button type="button" className="help-btn" onClick={() => setHelpOpen(true)}>
          <CircleHelp size={17} strokeWidth={2.4} />
          <span>만드는 법</span>
        </button>
      </header>

      <main className="studio shell">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-badge">
            <PawPrint size={14} strokeWidth={2.6} />
            우리 집 애들 돌발행동 스튜디오
          </div>
          <h1 id="hero-title">
            오늘의 돌발행동,
            <br />
            <span className="hero-highlight">한마디로</span> 남기기
          </h1>
          <p className="hero-sub">사진 고르고, 성격 말투 고르고, 한마디만 붙이면 공유 카드 완성!</p>
        </section>

        <section className="preview-col" aria-label="공유 카드 미리보기">
          <div className="preview-meta">
            <span className="preview-live">
              <span className="live-dot" aria-hidden="true" />
              실시간 미리보기
            </span>
            <span className="preview-ratio">{format.id} 공유 카드 · {format.width}×{format.height}</span>
          </div>

          <div className="preview-stage">
            <div className="preview-card" ref={cardRef}>
              <div
                className="share-card"
                style={{ ...cardVars, '--card-ratio': `${format.width} / ${format.height}`, '--card-ratio-num': format.width / format.height, '--photo-h': `${((format.height - format.bandHeight) / format.height) * 100}%`, '--band-h': `${(format.bandHeight / format.height) * 100}%`, '--bubble-scale': bubbleScale, '--bubble-x': `${bubbleOffsetX / 10.8}cqw` }}
                role="img"
                aria-label={`${displayName}의 ${incidentTitle} 사진에 ${tone.name} 말투로 "${trimmedCaption || '한마디를 적어보세요'}"라고 적고, 오늘의 돌발 점수 ${scoreSummary.total}점 ${scoreSummary.grade}등급 칭호 ${scoreSummary.title} LV.${scoreSummary.level}가 붙은 공유 카드 미리보기`}
              >
                <div className="card-photo">
                  {imageSrc ? (
                    <img className="card-img" src={imageSrc} alt="" draggable="false" />
                  ) : (
                    <div className="card-photo-empty">
                      <ImagePlus size={30} />
                      <span>사진을 올려주세요</span>
                    </div>
                  )}

                  <div className="card-brand" aria-hidden="true">
                    <span className="card-brand-mark">
                      <PawPrint size={15} strokeWidth={2.9} />
                    </span>
                    <span>돌발톡</span>
                  </div>

                  <div className={`bubble-zone pos-${bubblePos}`}>
                    <div className={`bubble-wrap size-${bubbleSizeClass}`} key={bubblePulse}>
                      <span className="bubble-tag">{tone.name} 모드</span>
                      <div className="bubble-shell">
                        <div className={`bubble ${trimmedCaption ? '' : 'is-placeholder'}`}>
                          <p className="bubble-text">{trimmedCaption || '여기에 한마디를 적어보세요'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card-band">
                  <div className="band-top">
                    <div className="band-left">
                      <span className="band-kicker">오늘의 돌발행동</span>
                      <div className="band-main">
                        <span className="band-name">{displayName}</span>
                        <span className="band-dot" aria-hidden="true" />
                        <span className="band-title">{incidentTitle}</span>
                      </div>
                    </div>
                    <div className="band-right" aria-hidden="true">
                      <span className="band-no">NO. {String(episode).padStart(2, '0')}</span>
                      <span className="band-date">{dateText}</span>
                    </div>
                  </div>
                  <div className="band-score">
                    <div className="band-score-left">
                      <div className="band-score-total-row">
                        <span className="band-score-total">
                          {scoreSummary.total}
                          <small>/100</small>
                        </span>
                        <span className="band-grade">{scoreSummary.grade}</span>
                      </div>
                      <span className="band-score-title">
                        칭호 {scoreSummary.title} LV.{scoreSummary.level}
                      </span>
                    </div>
                    <div className="band-score-bars" aria-hidden="true">
                      {SCORE_CATEGORIES.map((category, index) => (
                        <div className="band-score-row" key={category.id}>
                          <span className="band-score-label">{category.label}</span>
                          <span className="band-score-track">
                            <span
                              className="band-score-fill"
                              style={{ width: `${scores[index]}%` }}
                            />
                          </span>
                          <span className="band-score-num">{scores[index]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <span className="band-foot">
                    돌발톡 · 오늘의 돌발 점수 · 재미용 점수예요 · AI가 각색한 엔터테인먼트예요
                  </span>
                </div>
              </div>
            </div>

            <div className="preview-sticker" aria-hidden="true">
              <Sparkles size={15} strokeWidth={2.6} />
              <span>
                한 장이면
                <br />
                끝!
              </span>
            </div>
          </div>

          <p className="preview-note preview-note--desktop">
            <Sparkles size={15} strokeWidth={2.4} />
            말풍선 색과 대사가 말투에 맞춰 실시간으로 바뀌어요.
          </p>
          <p className="preview-note preview-note--mobile">
            <Sparkles size={14} strokeWidth={2.4} />
            아래에서 사진과 말투를 골라보세요!
          </p>
        </section>

        <div className="controls-col">
          <section className="control-card" aria-labelledby="step1-title">
            <StepHead
              number="01"
              id="step1-title"
              title="돌발 사진 고르기"
              desc="샘플을 고르거나 내 사진을 올려보세요"
            />
            <div className="photo-grid">
              {SAMPLES.map((item) => {
                const selected = sampleId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`photo-option ${selected ? 'is-selected' : ''}`}
                    onClick={() => handleSelectSample(item.id)}
                    aria-pressed={selected}
                    aria-label={`${item.title} 샘플 사진${selected ? ', 선택됨' : ''}`}
                  >
                    <img src={item.image} alt="" draggable="false" loading="lazy" />
                    <span className="photo-shade" aria-hidden="true" />
                    <span className="photo-label">{item.pickerTitle}</span>
                    {selected && (
                      <span className="option-check" aria-hidden="true">
                        <Check size={13} strokeWidth={3.2} />
                      </span>
                    )}
                  </button>
                );
              })}

            </div>

            <button
              type="button"
              className={`upload-bar ${isCustom ? 'is-selected' : ''}`}
              onClick={handleUploadClick}
              aria-pressed={isCustom}
              aria-label={isCustom ? '내 사진 바꾸기' : '내 사진 올리기'}
            >
              {isCustom && customImage ? (
                <>
                  <img className="upload-thumb" src={customImage.url} alt="" draggable="false" />
                  <span className="upload-bar-text">
                    <strong>내 사진</strong>
                    <span className="upload-filename">{customImage.name}</span>
                  </span>
                  <span className="upload-bar-action">
                    <ImagePlus size={15} strokeWidth={2.4} /> 바꾸기
                  </span>
                  <span className="upload-check" aria-hidden="true">
                    <Check size={13} strokeWidth={3.2} />
                  </span>
                </>
              ) : (
                <>
                  <span className="upload-bar-icon" aria-hidden="true">
                    <ImagePlus size={20} strokeWidth={2.4} />
                  </span>
                  <span className="upload-bar-text">
                    <strong>내 사진 올리기</strong>
                    <span>앨범에서 사진 고르기</span>
                  </span>
                  <span className="upload-bar-action">
                    사진 선택 <ChevronRight size={15} strokeWidth={2.5} />
                  </span>
                </>
              )}
            </button>
            <p className="picker-hint">
              <LockKeyhole size={13} strokeWidth={2.4} />
              올린 사진은 서버가 아닌 이 브라우저에서만 사용돼요.
            </p>
          </section>

          <section className="control-card" aria-labelledby="step2-title">
            <StepHead
              number="02"
              id="step2-title"
              title="성격 말투 고르기"
              desc="우리 애 말투와 가장 닮은 걸 골라주세요"
            />
            <div className="tone-grid" role="group" aria-label="성격 말투 선택">
              {TONES.map((item) => {
                const Icon = TONE_ICONS[item.icon] || Heart;
                const selected = toneId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`tone-option ${selected ? 'is-selected' : ''}`}
                    style={{ '--tone-accent': item.accent, '--tone-soft': item.soft, '--tone-border': item.accent }}
                    onClick={() => handleSelectTone(item.id)}
                    aria-pressed={selected}
                    aria-label={`${item.name} 말투 — ${item.desc}${selected ? ', 선택됨' : ''}`}
                  >
                    <span className="tone-top">
                      <span className="tone-icon" aria-hidden="true">
                        <Icon size={17} strokeWidth={2.5} />
                      </span>
                      {selected && (
                        <span className="tone-check" aria-hidden="true">
                          <Check size={12} strokeWidth={3.4} />
                        </span>
                      )}
                    </span>
                    <span className="tone-name">{item.name}</span>
                    <span className="tone-desc">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="control-card" aria-labelledby="step3-title">
            <StepHead
              number="03"
              id="step3-title"
              title="한마디 붙이기"
              desc="추천 대사를 뽑거나 직접 써보세요"
            />

            <div className="caption-editor">
              <label className="sr-only" htmlFor="caption-input">
                말풍선에 넣을 한마디
              </label>
              <textarea
                id="caption-input"
                ref={captionRef}
                value={caption}
                onChange={(event) => setCaption(clip(event.target.value, MAX_CAPTION))}
                maxLength={MAX_CAPTION}
                rows={2}
                placeholder="여기에 한마디를 적어보세요"
                spellCheck="false"
              />
              <span className={`caption-count ${[...caption].length >= MAX_CAPTION ? 'is-full' : ''}`}>
                {[...caption].length}/{MAX_CAPTION}
              </span>
            </div>

            <div className="caption-tools">
              <label className="name-field" htmlFor="pet-name-input">
                <span className="field-label">
                  이름 <span className="field-optional">선택</span>
                </span>
                <input
                  id="pet-name-input"
                  type="text"
                  value={petName}
                  onChange={(event) => setPetName(clip(event.target.value, MAX_NAME))}
                  maxLength={MAX_NAME}
                  placeholder="우리 집 애"
                  autoComplete="off"
                  spellCheck="false"
                />
              </label>
              <button type="button" className="shuffle-btn" onClick={handleShuffle}>
                <span
                  key={shufflePulse}
                  className={`dice-icon ${shufflePulse > 0 ? 'is-spin' : ''}`}
                  aria-hidden="true"
                >
                  <Dices size={20} strokeWidth={2.5} />
                </span>
                다른 말 뽑기
              </button>
            </div>

            <div className="style-row">
              <span className="style-label" id="position-label">
                말풍선 위치
              </span>
              <div className="segmented" role="group" aria-labelledby="position-label">
                {[
                  ['top', '위'],
                  ['center', '가운데'],
                  ['bottom', '아래'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={bubblePos === value ? 'is-active' : ''}
                    aria-pressed={bubblePos === value}
                    onClick={() => setBubblePos(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="caption-candidates" aria-label="추천 대사 후보">
              {captionCandidates.map((candidate) => (
                <button key={candidate} type="button" className={caption === candidate ? 'is-active' : ''}
                  aria-pressed={caption === candidate}
                  onClick={() => { setCaption(candidate); setBubblePulse((v) => v + 1); }}>
                  {candidate}
                </button>
              ))}
            </div>
            {isCustom && (
              <div className="style-row">
                <span className="style-label" id="situation-label">상황</span>
                <div className="segmented segmented--wrap" role="group" aria-labelledby="situation-label">
                  {SITUATIONS.map((item) => (
                    <button key={item.id} type="button" className={situationId === item.id ? 'is-active' : ''}
                      aria-pressed={situationId === item.id}
                      onClick={() => { setSituationId(item.id); resetCaptionFor(item.id, toneId); setScores(rollScores(item.id)); }}>
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="style-row">
              <span className="style-label" id="format-label">카드 비율</span>
              <div className="segmented" role="group" aria-labelledby="format-label">
                {FORMATS.map((item) => (
                  <button key={item.id} type="button" className={formatId === item.id ? 'is-active' : ''}
                    aria-pressed={formatId === item.id} onClick={() => setFormatId(item.id)}>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="slider-row">
              <label htmlFor="bubble-scale">말풍선 크기</label>
              <input id="bubble-scale" type="range" min="0.85" max="1.2" step="0.05" value={bubbleScale}
                onChange={(e) => setBubbleScale(Number(e.target.value))} />
              <label htmlFor="bubble-x">좌우 위치</label>
              <input id="bubble-x" type="range" min="-40" max="80" step="10" value={bubbleOffsetX}
                onChange={(e) => setBubbleOffsetX(Number(e.target.value))} />
            </div>
            <div className="style-row">
              <span className="style-label" id="score-label">오늘의 돌발 점수</span>
              <button type="button" className="shuffle-btn score-reroll-btn" aria-labelledby="score-label" onClick={handleRerollScores}>
                <Dices size={17} strokeWidth={2.4} />
                점수 다시 뽑기
              </button>
            </div>
          </section>

          <button
            ref={ctaRef}
            type="button"
            className="cta-btn cta-btn--main"
            onClick={handleCreate}
            disabled={creating}
          >
            {creating ? (
              <>
                <LoaderCircle className="spin" size={22} strokeWidth={2.5} /> 카드 굽는 중...
              </>
            ) : (
              <>
                <Sparkles size={22} strokeWidth={2.5} /> 공유 카드 만들기
                <ArrowRight size={21} strokeWidth={2.6} />
              </>
            )}
          </button>

          <p className="privacy-note">
            <LockKeyhole size={15} strokeWidth={2.4} />
            사진은 서버에 올라가지 않아요. 모든 편집과 저장은 이 브라우저 안에서만 이뤄져요.
          </p>
        </div>
      </main>

      <footer className="site-footer shell">
        <div className="footer-brand">
          <span className="brand-mark brand-mark--small" aria-hidden="true">
            <PawPrint size={16} strokeWidth={2.8} />
          </span>
          <span>돌발톡</span>
          <span className="footer-sep" aria-hidden="true">
            ·
          </span>
          <span className="footer-copy">오늘의 돌발행동을 한마디로 남기는 곳</span>
        </div>
        <p className="footer-credit">대사는 AI가 각색한 엔터테인먼트예요. 실제 반려동물의 생각·건강 상태와 무관해요.</p>
      </footer>

      {showStickyCta && !result && !helpOpen && (
        <div className="sticky-cta">
          <button type="button" className="cta-btn cta-btn--sticky" onClick={handleCreate} disabled={creating}>
            {creating ? (
              <>
                <LoaderCircle className="spin" size={20} strokeWidth={2.5} /> 카드 굽는 중...
              </>
            ) : (
              <>
                <Sparkles size={20} strokeWidth={2.5} /> 공유 카드 만들기
                <ArrowRight size={20} strokeWidth={2.6} />
              </>
            )}
          </button>
        </div>
      )}

      {result && (
        <ResultSheet
          result={result}
          tone={tone}
          petName={displayName}
          caption={trimmedCaption}
          saved={saved}
          copied={copied}
          canShare={canShare}
          saveHint={saveHint}
          onClose={closeResult}
          onDownload={handleDownload}
          onShare={handleShare}
          onCopy={handleCopy}
        />
      )}

      {helpOpen && <HelpSheet onClose={() => setHelpOpen(false)} />}

      {toast && (
        <div key={toast.key} className={`toast toast--${toast.variant}`} role="status" aria-live="polite">
          {toast.variant === 'error' ? (
            <AlertCircle size={18} strokeWidth={2.5} />
          ) : (
            <CheckCircle2 size={18} strokeWidth={2.5} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileChange}
        aria-label="내 반려동물 사진 올리기"
        tabIndex={-1}
      />
    </div>
  );
}
