import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'kids_adventure_deploy_v1';
const TASKS_PER_DAY = 3;

const WORD_BANK = {
  animals: [
    { emoji: '🐶', en: 'dog', zh: '狗' },
    { emoji: '🐱', en: 'cat', zh: '貓' },
    { emoji: '🐰', en: 'rabbit', zh: '兔子' },
    { emoji: '🦁', en: 'lion', zh: '獅子' },
    { emoji: '🐟', en: 'fish', zh: '魚' },
    { emoji: '🦋', en: 'butterfly', zh: '蝴蝶' }
  ],
  fruits: [
    { emoji: '🍎', en: 'apple', zh: '蘋果' },
    { emoji: '🍌', en: 'banana', zh: '香蕉' },
    { emoji: '🍇', en: 'grapes', zh: '葡萄' },
    { emoji: '🍓', en: 'strawberry', zh: '草莓' },
    { emoji: '🍉', en: 'watermelon', zh: '西瓜' },
    { emoji: '🍊', en: 'orange', zh: '橘子' }
  ],
  transport: [
    { emoji: '🚗', en: 'car', zh: '汽車' },
    { emoji: '🚌', en: 'bus', zh: '公車' },
    { emoji: '🚲', en: 'bike', zh: '腳踏車' },
    { emoji: '🚂', en: 'train', zh: '火車' },
    { emoji: '✈️', en: 'plane', zh: '飛機' },
    { emoji: '🚢', en: 'ship', zh: '船' }
  ],
  nature: [
    { emoji: '☀️', en: 'sun', zh: '太陽' },
    { emoji: '🌙', en: 'moon', zh: '月亮' },
    { emoji: '🌈', en: 'rainbow', zh: '彩虹' },
    { emoji: '⭐', en: 'star', zh: '星星' },
    { emoji: '☁️', en: 'cloud', zh: '雲' },
    { emoji: '🌸', en: 'flower', zh: '花' }
  ],
  daily: [
    { emoji: '🏠', en: 'house', zh: '房子' },
    { emoji: '📘', en: 'book', zh: '書' },
    { emoji: '🎈', en: 'balloon', zh: '氣球' },
    { emoji: '🪑', en: 'chair', zh: '椅子' },
    { emoji: '🛏️', en: 'bed', zh: '床' },
    { emoji: '🧸', en: 'teddy', zh: '泰迪熊' }
  ]
};

const ALL_WORDS = Object.values(WORD_BANK).flat();
const CATEGORIES = [
  { id: 'animals', label: '動物' },
  { id: 'fruits', label: '水果' },
  { id: 'transport', label: '交通' },
  { id: 'nature', label: '自然' },
  { id: 'daily', label: '生活' }
];

const HEROES = [
  { id: 'lion', emoji: '🦁', name: '勇敢小獅王' },
  { id: 'rabbit', emoji: '🐰', name: '聰明小兔子' },
  { id: 'bear', emoji: '🐻', name: '穩重小熊熊' },
  { id: 'cat', emoji: '🐱', name: '敏捷小貓咪' }
];

const STORIES = {
  '5-6': '彩虹島上的星星不見了，一起闖關把它們找回來。',
  '7-8': '你是字母王國小勇士，要通過英文森林與數學洞穴。',
  '9-10': '宇宙知識水晶失去能量，你要靠學習把它恢復。'
};

const STAGES = ['home', 'story', 'english', 'speaking', 'sentence', 'math', 'treasure', 'boss', 'final'];
const STAGE_LABELS = {
  home: '首頁',
  story: '故事',
  english: '英文森林',
  speaking: '發音山谷',
  sentence: '句型花園',
  math: '數學洞穴',
  treasure: '寶箱祕境',
  boss: '魔王城堡',
  final: '榮耀終點'
};

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function diffDays(a, b) {
  const d1 = new Date(`${a}T00:00:00`);
  const d2 = new Date(`${b}T00:00:00`);
  return Math.round((d2 - d1) / 86400000);
}

function speak(text, lang = 'en-US') {
  if (!('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = lang.startsWith('en') ? 0.88 : 0.95;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function beep(type = 'ok', enabled = true) {
  if (!enabled) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const cfg = {
    ok: [660, 880, 0.12],
    bad: [220, 160, 0.18],
    click: [480, 520, 0.05],
    win: [880, 1320, 0.25]
  }[type] || [480, 520, 0.05];

  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(cfg[0], now);
  osc.frequency.linearRampToValueAtTime(cfg[1], now + cfg[2]);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.08, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg[2]);
  osc.start(now);
  osc.stop(now + cfg[2] + 0.02);
}

function makeMath(ageGroup, boss = false) {
  let max = 10;
  let ops = ['+'];
  if (ageGroup === '7-8') {
    max = 20;
    ops = ['+', '-'];
  }
  if (ageGroup === '9-10') {
    max = 30;
    ops = ['+', '-', '×'];
  }
  if (boss) {
    max = ageGroup === '5-6' ? 15 : ageGroup === '7-8' ? 25 : 40;
    ops = ageGroup === '5-6' ? ['+', '-'] : ['+', '-', '×'];
  }

  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = Math.floor(Math.random() * max) + 1;
  let b = Math.floor(Math.random() * max) + 1;
  let answer = 0;

  if (op === '+') answer = a + b;
  if (op === '-') {
    if (b > a) [a, b] = [b, a];
    answer = a - b;
  }
  if (op === '×') {
    a = Math.floor(Math.random() * (boss ? 12 : 9)) + 1;
    b = Math.floor(Math.random() * (boss ? 12 : 9)) + 1;
    answer = a * b;
  }

  return { question: `${a} ${op} ${b} = ?`, answer };
}

function saveState(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

function StatChip({ icon, text, alert = false }) {
  return <div className={`chip ${alert ? 'chip-alert' : ''}`}>{icon} {text}</div>;
}

function CardShell({ title, subtitle, children }) {
  return (
    <section className="card fade-in">
      <div className="floating-scene">
        <span>☁️</span>
        <span>🎈</span>
        <span>🌈</span>
        <span>🫧</span>
      </div>
      <div className="card-inner">
        <h2>{title}</h2>
        <p className="subtitle">{subtitle}</p>
        {children}
      </div>
    </section>
  );
}

function Feedback({ message, type = 'info' }) {
  if (!message) return null;
  return <div className={`feedback feedback-${type}`}>{type === 'success' ? '🎉' : type === 'error' ? '💥' : '✨'} {message}</div>;
}

export default function App() {
  const [ageGroup, setAgeGroup] = useState('7-8');
  const [hero, setHero] = useState(HEROES[0]);
  const [stage, setStage] = useState('home');
  const [soundOn, setSoundOn] = useState(true);
  const [stars, setStars] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [lives, setLives] = useState(3);
  const [dailyDone, setDailyDone] = useState(0);
  const [streak, setStreak] = useState(1);
  const [lastPlayedDate, setLastPlayedDate] = useState(todayStr());
  const [stats, setStats] = useState({
    english: { correct: 0, total: 0 },
    speaking: { correct: 0, total: 0 },
    sentence: { correct: 0, total: 0 },
    math: { correct: 0, total: 0 },
    wrongItems: []
  });

  const [englishCategory, setEnglishCategory] = useState('animals');
  const [englishIndex, setEnglishIndex] = useState(0);
  const [englishMsg, setEnglishMsg] = useState('');
  const [englishType, setEnglishType] = useState('info');

  const [speakCategory, setSpeakCategory] = useState('fruits');
  const [speakIndex, setSpeakIndex] = useState(0);
  const [speakInput, setSpeakInput] = useState('');
  const [speakMsg, setSpeakMsg] = useState('');
  const [speakType, setSpeakType] = useState('info');
  const [micPulse, setMicPulse] = useState(false);

  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [sentenceMsg, setSentenceMsg] = useState('');
  const [sentenceType, setSentenceType] = useState('info');

  const [mathIndex, setMathIndex] = useState(0);
  const [mathInput, setMathInput] = useState('');
  const [mathMsg, setMathMsg] = useState('');
  const [mathType, setMathType] = useState('info');

  const [openedChest, setOpenedChest] = useState(null);
  const [bossStep, setBossStep] = useState(1);
  const [bossMsg, setBossMsg] = useState('');
  const [bossType, setBossType] = useState('info');
  const [bossMathInput, setBossMathInput] = useState('');

  const englishQuestions = useMemo(() => shuffle(WORD_BANK[englishCategory]).slice(0, ageGroup === '5-6' ? 4 : 5), [englishCategory, ageGroup]);
  const currentEnglish = englishQuestions[englishIndex];
  const englishOptions = useMemo(() => {
    if (!currentEnglish) return [];
    return shuffle([currentEnglish, ...shuffle(ALL_WORDS.filter((w) => w.en !== currentEnglish.en)).slice(0, 3)]);
  }, [currentEnglish]);

  const speakingQuestions = useMemo(() => shuffle(WORD_BANK[speakCategory]).slice(0, ageGroup === '5-6' ? 3 : 4), [speakCategory, ageGroup]);
  const currentSpeaking = speakingQuestions[speakIndex];

  const sentenceQuestions = useMemo(() => shuffle(ALL_WORDS).slice(0, ageGroup === '5-6' ? 3 : 4), [ageGroup]);
  const currentSentence = sentenceQuestions[sentenceIndex];
  const currentSentenceTemplate = sentenceTemplates[sentenceIndex % sentenceTemplates.length];
  const sentenceAnswer = currentSentence ? `${currentSentenceTemplate.key} ${currentSentence.en}` : '';
  const sentenceOptions = useMemo(() => {
    if (!currentSentence) return [];
    return shuffle([
      sentenceAnswer,
      `${currentSentenceTemplate.key} dog`,
      `${currentSentenceTemplate.key} book`,
      `${currentSentenceTemplate.key} car`
    ].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 4);
  }, [currentSentence, currentSentenceTemplate, sentenceAnswer]);

  const mathQuestions = useMemo(() => Array.from({ length: ageGroup === '5-6' ? 4 : 5 }, () => makeMath(ageGroup)), [ageGroup]);
  const currentMath = mathQuestions[mathIndex];

  const bossEnglish = useMemo(() => shuffle(ALL_WORDS)[0], [ageGroup]);
  const bossMath = useMemo(() => makeMath(ageGroup, true), [ageGroup]);
  const bossOptions = useMemo(() => shuffle([bossEnglish, ...shuffle(ALL_WORDS.filter((w) => w.en !== bossEnglish.en)).slice(0, 3)]), [bossEnglish]);

  useEffect(() => {
    const saved = loadState();
    if (!saved) return;
    setAgeGroup(saved.ageGroup || '7-8');
    setHero(saved.hero || HEROES[0]);
    setSoundOn(saved.soundOn ?? true);
    setStars(saved.stars ?? 0);
    setScore(saved.score ?? 0);
    setCoins(saved.coins ?? 0);
    setLives(saved.lives ?? 3);
    setDailyDone(saved.dailyDone ?? 0);
    setStreak(saved.streak ?? 1);
    setLastPlayedDate(saved.lastPlayedDate || todayStr());
    setStats(saved.stats || stats);
  }, []);

  useEffect(() => {
    const today = todayStr();
    if (lastPlayedDate && lastPlayedDate !== today) {
      const diff = diffDays(lastPlayedDate, today);
      if (diff === 1) setStreak((v) => v + 1);
      else if (diff > 1) setStreak(1);
      setDailyDone(0);
      setLastPlayedDate(today);
    }
  }, [lastPlayedDate]);

  useEffect(() => {
    saveState({ ageGroup, hero, soundOn, stars, score, coins, lives, dailyDone, streak, lastPlayedDate, stats });
  }, [ageGroup, hero, soundOn, stars, score, coins, lives, dailyDone, streak, lastPlayedDate, stats]);

  function addCorrect(type, label, starGain, scoreGain) {
    setStats((prev) => ({
      ...prev,
      [type]: { correct: prev[type].correct + 1, total: prev[type].total + 1 },
      wrongItems: prev.wrongItems
    }));
    setDailyDone((v) => Math.min(TASKS_PER_DAY, v + 1));
    setStars((v) => v + starGain);
    setScore((v) => v + scoreGain);
    beep('ok', soundOn);
  }

  function addWrong(type, label) {
    setStats((prev) => ({
      ...prev,
      [type]: { correct: prev[type].correct, total: prev[type].total + 1 },
      wrongItems: [...prev.wrongItems, label]
    }));
    setLives((v) => Math.max(0, v - 1));
    beep('bad', soundOn);
  }

  function resetRun() {
    beep('click', soundOn);
    setStage('home');
    setStars(0);
    setScore(0);
    setCoins(0);
    setLives(3);
    setDailyDone(0);
    setStats({
      english: { correct: 0, total: 0 },
      speaking: { correct: 0, total: 0 },
      sentence: { correct: 0, total: 0 },
      math: { correct: 0, total: 0 },
      wrongItems: []
    });
    setEnglishIndex(0);
    setSpeakIndex(0);
    setSentenceIndex(0);
    setMathIndex(0);
    setOpenedChest(null);
    setBossStep(1);
    setBossMathInput('');
  }

  function go(next) {
    beep('click', soundOn);
    setStage(next);
  }

  function handleEnglish(opt) {
    const ok = opt.en === currentEnglish.en;
    if (ok) {
      addCorrect('english', currentEnglish.en, 1, 1);
      setEnglishType('success');
      setEnglishMsg(praise[Math.floor(Math.random() * praise.length)]);
    } else {
      addWrong('english', currentEnglish.en);
      setEnglishType('error');
      setEnglishMsg(`正確答案是 ${currentEnglish.en}`);
    }
    setTimeout(() => {
      setEnglishMsg('');
      if (englishIndex >= englishQuestions.length - 1) go('speaking');
      else setEnglishIndex((v) => v + 1);
    }, 900);
  }

  function handleSpeakingSubmit() {
    const ok = speakInput.trim().toLowerCase() === currentSpeaking.en.toLowerCase();
    if (ok) {
      addCorrect('speaking', currentSpeaking.en, 2, 2);
      setSpeakType('success');
      setSpeakMsg('跟讀挑戰成功！');
    } else {
      addWrong('speaking', currentSpeaking.en);
      setSpeakType('error');
      setSpeakMsg(`答案是 ${currentSpeaking.en}`);
    }
    setTimeout(() => {
      setSpeakInput('');
      setSpeakMsg('');
      if (speakIndex >= speakingQuestions.length - 1) go('sentence');
      else setSpeakIndex((v) => v + 1);
    }, 1000);
  }

  function playWord() {
    beep('click', soundOn);
    setMicPulse(true);
    speak(currentSpeaking.en, 'en-US');
    setTimeout(() => setMicPulse(false), 1000);
  }

  function handleSentence(choice) {
    const ok = choice === sentenceAnswer;
    if (ok) {
      addCorrect('sentence', `${currentSentenceTemplate.zh}${currentSentence.zh}`, 2, 2);
      setSentenceType('success');
      setSentenceMsg('句型挑戰成功！');
    } else {
      addWrong('sentence', `${currentSentenceTemplate.zh}${currentSentence.zh}`);
      setSentenceType('error');
      setSentenceMsg(`正確答案是 ${sentenceAnswer}`);
    }
    setTimeout(() => {
      setSentenceMsg('');
      if (sentenceIndex >= sentenceQuestions.length - 1) go('math');
      else setSentenceIndex((v) => v + 1);
    }, 1000);
  }

  function handleMathSubmit() {
    const ok = Number(mathInput) === currentMath.answer;
    if (ok) {
      addCorrect('math', currentMath.question, 1, 1);
      setMathType('success');
      setMathMsg('數學寶石拿到了！');
    } else {
      addWrong('math', currentMath.question);
      setMathType('error');
      setMathMsg(`正確答案是 ${currentMath.answer}`);
    }
    setTimeout(() => {
      setMathInput('');
      setMathMsg('');
      if (mathIndex >= mathQuestions.length - 1) go('treasure');
      else setMathIndex((v) => v + 1);
    }, 1000);
  }

  function openChest(chest) {
    beep('win', soundOn);
    setOpenedChest(chest.id);
    setCoins((v) => v + chest.reward);
    setStars((v) => v + 1);
    setTimeout(() => go('boss'), 1100);
  }

  function handleBossEnglish(opt) {
    if (opt.en === bossEnglish.en) {
      setBossType('success');
      setBossMsg('第一道封印解開了！');
      setStars((v) => v + 2);
      setScore((v) => v + 2);
      beep('ok', soundOn);
      setTimeout(() => {
        setBossMsg('');
        setBossStep(2);
      }, 900);
    } else {
      setBossType('error');
      setBossMsg('再試一次！');
      setLives((v) => Math.max(0, v - 1));
      beep('bad', soundOn);
      setTimeout(() => setBossMsg(''), 700);
    }
  }

  function handleBossMath() {
    if (Number(bossMathInput) === bossMath.answer) {
      setStars((v) => v + 3);
      setScore((v) => v + 3);
      setBossType('success');
      setBossMsg('你打敗魔王了！');
      beep('win', soundOn);
      setTimeout(() => go('final'), 900);
    } else {
      setLives((v) => Math.max(0, v - 1));
      setBossType('error');
      setBossMsg(`答案是 ${bossMath.answer}`);
      beep('bad', soundOn);
      setTimeout(() => go('final'), 1000);
    }
  }

  return (
    <div className="app-shell">
      <div className="sparkles" aria-hidden="true">
        <span>⭐</span><span>✨</span><span>🌟</span><span>⭐</span><span>✨</span>
      </div>

      <header className="topbar">
        <div>
          <div className="eyebrow">兒童互動學習遊戲</div>
          <h1>英文 × 數學 × 冒險故事</h1>
        </div>
        <div className="chip-wrap">
          <StatChip icon="⭐" text={stars} />
          <StatChip icon="🏅" text={`${score} 分`} />
          <StatChip icon="🪙" text={coins} />
          <StatChip icon="❤️" text={lives} alert={lives <= 1} />
          <StatChip icon={hero.emoji} text={hero.name} />
        </div>
      </header>

      <section className="daily-grid">
        <div className="mini-card">
          <div className="mini-label">每日任務</div>
          <div className="mini-value">{dailyDone} / {TASKS_PER_DAY}</div>
          <div className="mini-bar"><div style={{ width: `${Math.min(100, dailyDone / TASKS_PER_DAY * 100)}%` }} /></div>
        </div>
        <div className="mini-card">
          <div className="mini-label">連續學習</div>
          <div className="mini-value">🔥 {streak} 天</div>
        </div>
        <div className="mini-card row-between">
          <div>
            <div className="mini-label">音效</div>
            <div className="mini-value">{soundOn ? '🔊 開啟' : '🔇 關閉'}</div>
          </div>
          <button className="ghost-btn" onClick={() => setSoundOn((v) => !v)}>{soundOn ? '關閉' : '開啟'}</button>
        </div>
      </section>

      {stage !== 'home' && (
        <section className="map-strip">
          {STAGES.slice(1).map((s) => (
            <div key={s} className={`map-node ${stage === s ? 'active' : ''} ${STAGES.indexOf(stage) > STAGES.indexOf(s) ? 'done' : ''}`}>{STAGE_LABELS[s]}</div>
          ))}
        </section>
      )}

      {stage === 'home' && (
        <CardShell title="英文數學冒險王國" subtitle="先選角色與難度，再開始冒險。">
          <div className="hero-emoji big-float">🚀🌈📚</div>
          <div className="grid two">
            <div>
              <label className="field-label">年齡難度</label>
              <select className="select" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)}>
                <option value="5-6">5–6歲</option>
                <option value="7-8">7–8歲</option>
                <option value="9-10">9–10歲</option>
              </select>
            </div>
            <div>
              <label className="field-label">選擇角色</label>
              <div className="hero-grid">
                {HEROES.map((h) => (
                  <button key={h.id} className={`hero-card ${hero.id === h.id ? 'selected' : ''}`} onClick={() => { beep('click', soundOn); setHero(h); }}>
                    <div className="hero-icon">{h.emoji}</div>
                    <div>{h.name}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="story-box">
            <div className="story-title">冒險故事</div>
            <div>{STORIES[ageGroup]}</div>
          </div>

          <div className="center">
            <button className="primary-btn" onClick={() => go('story')}>開始冒險</button>
          </div>
        </CardShell>
      )}

      {stage === 'story' && (
        <CardShell title="故事出發" subtitle="準備好就出發吧。">
          <div className="hero-emoji float">🗺️✨</div>
          <p className="center-text large">{STORIES[ageGroup]}</p>
          <div className="btn-row center">
            <button className="secondary-btn" onClick={() => speak(STORIES[ageGroup], 'zh-TW')}>念故事給我聽</button>
            <button className="primary-btn" onClick={() => go('english')}>出發吧</button>
          </div>
        </CardShell>
      )}

      {stage === 'english' && currentEnglish && (
        <CardShell title="英文森林" subtitle="看圖選出正確的英文單字。">
          <div className="tabs">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={`tab ${englishCategory === c.id ? 'active' : ''}`} onClick={() => { setEnglishCategory(c.id); setEnglishIndex(0); }}>{c.label}</button>
            ))}
          </div>
          <div className="progress"><div style={{ width: `${(englishIndex / englishQuestions.length) * 100}%` }} /></div>
          <div className={`hero-emoji float ${englishType === 'error' ? 'shake' : ''}`}>{currentEnglish.emoji}</div>
          <div className="btn-row center">
            <button className="secondary-btn" onClick={() => speak(currentEnglish.en, 'en-US')}>聽英文</button>
            <button className="secondary-btn" onClick={() => speak(currentEnglish.zh, 'zh-TW')}>聽中文</button>
          </div>
          <div className="option-grid">
            {englishOptions.map((opt) => <button key={opt.en} className="option-btn" onClick={() => handleEnglish(opt)}>{opt.en}</button>)}
          </div>
          <Feedback message={englishMsg} type={englishType} />
        </CardShell>
      )}

      {stage === 'speaking' && currentSpeaking && (
        <CardShell title="發音山谷" subtitle="先聽發音，再把單字打出來。">
          <div className="tabs">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={`tab ${speakCategory === c.id ? 'active' : ''}`} onClick={() => { setSpeakCategory(c.id); setSpeakIndex(0); }}>{c.label}</button>
            ))}
          </div>
          <div className="progress"><div style={{ width: `${(speakIndex / speakingQuestions.length) * 100}%` }} /></div>
          <div className={`hero-emoji ${micPulse ? 'pulse' : 'float'} ${speakType === 'error' ? 'shake' : ''}`}>{currentSpeaking.emoji}</div>
          <div className="btn-row center">
            <button className="primary-btn" onClick={playWord}>播放發音</button>
            <button className="secondary-btn" onClick={() => speak(`This is ${currentSpeaking.en}`, 'en-US')}>句子模式</button>
          </div>
          <div className="input-row">
            <input className="text-input" value={speakInput} onChange={(e) => setSpeakInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSpeakingSubmit()} placeholder="輸入你聽到的英文" />
            <button className="primary-btn" onClick={handleSpeakingSubmit}>送出</button>
          </div>
          <Feedback message={speakMsg} type={speakType} />
        </CardShell>
      )}

      {stage === 'sentence' && currentSentence && (
        <CardShell title="句型花園" subtitle="看中文提示，選出正確英文句子。">
          <div className="progress"><div style={{ width: `${(sentenceIndex / sentenceQuestions.length) * 100}%` }} /></div>
          <div className={`hero-emoji float ${sentenceType === 'error' ? 'shake' : ''}`}>{currentSentence.emoji}</div>
          <div className="center-text large">{currentSentenceTemplate.zh}{currentSentence.zh}</div>
          <div className="btn-row center">
            <button className="secondary-btn" onClick={() => speak(`${currentSentenceTemplate.zh}${currentSentence.zh}`, 'zh-TW')}>中文提示</button>
            <button className="secondary-btn" onClick={() => speak(sentenceAnswer, 'en-US')}>聽正確句型</button>
          </div>
          <div className="sentence-grid">
            {sentenceOptions.map((opt) => <button key={opt} className="option-btn tall" onClick={() => handleSentence(opt)}>{opt}</button>)}
          </div>
          <Feedback message={sentenceMsg} type={sentenceType} />
        </CardShell>
      )}

      {stage === 'math' && currentMath && (
        <CardShell title="數學洞穴" subtitle="解開計算機關。">
          <div className="progress"><div style={{ width: `${(mathIndex / mathQuestions.length) * 100}%` }} /></div>
          <div className={`hero-emoji float ${mathType === 'error' ? 'shake' : ''}`}>🧮</div>
          <div className="question">{currentMath.question}</div>
          <div className="input-row">
            <input className="text-input" value={mathInput} onChange={(e) => setMathInput(e.target.value.replace(/[^0-9-]/g, ''))} onKeyDown={(e) => e.key === 'Enter' && handleMathSubmit()} placeholder="輸入答案" />
            <button className="primary-btn" onClick={handleMathSubmit}>送出</button>
          </div>
          <Feedback message={mathMsg} type={mathType} />
        </CardShell>
      )}

      {stage === 'treasure' && (
        <CardShell title="寶箱祕境" subtitle="選一個寶箱，拿走獎勵吧。">
          <div className="hero-emoji float">🪙🎁</div>
          <div className="treasure-grid">
            {shuffle([
              { id: 1, reward: 5, label: '小寶箱' },
              { id: 2, reward: 8, label: '驚喜寶箱' },
              { id: 3, reward: 10, label: '黃金寶箱' }
            ]).map((chest) => (
              <button key={chest.id} className={`treasure-card ${openedChest === chest.id ? 'opened' : ''}`} disabled={openedChest !== null} onClick={() => openChest(chest)}>
                <div className="treasure-icon">{openedChest === chest.id ? '🎉' : '🎁'}</div>
                <div className="treasure-title">{chest.label}</div>
                <div className="treasure-text">{openedChest === chest.id ? `獲得 ${chest.reward} 金幣` : '點我開啟'}</div>
              </button>
            ))}
          </div>
        </CardShell>
      )}

      {stage === 'boss' && (
        <CardShell title="魔王城堡" subtitle="完成英文封印與數學封印。">
          <div className={`hero-emoji float ${bossType === 'error' ? 'shake' : ''}`}>🐲🏰</div>
          {bossStep === 1 ? (
            <>
              <div className="hero-emoji small-float">{bossEnglish.emoji}</div>
              <div className="option-grid">
                {bossOptions.map((opt) => <button key={opt.en} className="option-btn" onClick={() => handleBossEnglish(opt)}>{opt.en}</button>)}
              </div>
            </>
          ) : (
            <>
              <div className="hero-emoji small-float">⚔️</div>
              <div className="question">{bossMath.question}</div>
              <div className="input-row">
                <input className="text-input" value={bossMathInput} onChange={(e) => setBossMathInput(e.target.value.replace(/[^0-9-]/g, ''))} onKeyDown={(e) => e.key === 'Enter' && handleBossMath()} placeholder="輸入答案" />
                <button className="primary-btn" onClick={handleBossMath}>解鎖</button>
              </div>
            </>
          )}
          <Feedback message={bossMsg} type={bossType} />
        </CardShell>
      )}

      {stage === 'final' && (
        <CardShell title="榮耀終點" subtitle="任務完成，王國恢復光芒。">
          <div className="hero-emoji big-float">🏆✨🎉</div>
          <div className="hero-emoji float">{hero.emoji}</div>
          <div className="stats-grid">
            <div className="mini-card"><div className="mini-label">總分</div><div className="mini-value">{score} 分</div></div>
            <div className="mini-card"><div className="mini-label">星星</div><div className="mini-value">{stars} 顆</div></div>
            <div className="mini-card"><div className="mini-label">金幣</div><div className="mini-value">{coins} 枚</div></div>
            <div className="mini-card"><div className="mini-label">連續學習</div><div className="mini-value">🔥 {streak} 天</div></div>
          </div>
          <div className="story-box left">
            <div className="story-title">家長模式</div>
            <div>英文答對：{stats.english.correct} / {stats.english.total}</div>
            <div>發音答對：{stats.speaking.correct} / {stats.speaking.total}</div>
            <div>句型答對：{stats.sentence.correct} / {stats.sentence.total}</div>
            <div>數學答對：{stats.math.correct} / {stats.math.total}</div>
            <div>常錯題：{stats.wrongItems.length ? stats.wrongItems.slice(0, 5).join('、') : '本次表現很棒'}</div>
          </div>
          <div className="btn-row center">
            <button className="primary-btn" onClick={resetRun}>再玩一次</button>
            <button className="secondary-btn" onClick={() => speak(`你得到${stars}顆星星，${coins}枚金幣，總分${score}分`, 'zh-TW')}>念成果給我聽</button>
          </div>
        </CardShell>
      )}
    </div>
  );
}
