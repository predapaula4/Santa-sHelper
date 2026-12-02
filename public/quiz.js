// ============================================
//  Quiz de Crăciun — Logică completă
// ============================================

const QUESTIONS = [
  {
    q: 'Cum se numește renii cel mai faimos al lui Moș Crăciun?',
    answers: ['Dasher', 'Rudolph', 'Comet', 'Blitzen'],
    correct: 1,
  },
  {
    q: 'În ce noapte vine Moș Crăciun cu cadouri?',
    answers: ['24 spre 25 decembrie', '31 decembrie', '5 spre 6 decembrie', '1 ianuarie'],
    correct: 0,
  },
  {
    q: 'Ce plantă este tradițional folosită ca decor de Crăciun și sub care trebuie să te săruți?',
    answers: ['Iedera', 'Vâscul', 'Mărarul', 'Lavanda'],
    correct: 1,
  },
  {
    q: 'Din ce țară provine tradiția bradului de Crăciun împodobit?',
    answers: ['Anglia', 'Suedia', 'Germania', 'Franța'],
    correct: 2,
  },
  {
    q: 'Cum se numește orașul de unde vine Moș Crăciun în tradiția occidentală?',
    answers: ['Polul Nord', 'Laponia', 'Groenlanda', 'Alaska'],
    correct: 1,
  },
  {
    q: 'Ce cântec de Crăciun începe cu „Jingle bells, jingle bells..."?',
    answers: ['Silent Night', 'Jingle Bells', 'Deck the Halls', 'O Holy Night'],
    correct: 1,
  },
  {
    q: 'Câți reni trage Moș Crăciun la sanie (conform poeziei clasice)?',
    answers: ['6', '8', '10', '12'],
    correct: 1,
  },
  {
    q: 'Ce lasă Moș Crăciun în ciorapii copiilor care s-au purtat urât?',
    answers: ['Cărbune', 'Nisip', 'Pietre', 'Nimic'],
    correct: 0,
  },
  {
    q: 'Ce culoare poartă Moș Crăciun în imaginea modernă populară?',
    answers: ['Verde', 'Albastru', 'Roșu', 'Alb'],
    correct: 2,
  },
  {
    q: 'Cum se numesc ajutoarele lui Moș Crăciun care fabrică jucăriile?',
    answers: ['Gnomii', 'Elfii', 'Spiriduși', 'Pitici'],
    correct: 1,
  },
];

const TIMER_SECONDS = 15;
const POINTS_PER_Q  = 10;
const BONUS_MAX     = 5; // puncte bonus maxime pentru răspuns rapid

// ---- STATE ----
let currentQ    = 0;
let score       = 0;
let correctCount = 0;
let timerInterval = null;
let timeLeft    = TIMER_SECONDS;
let answered    = false;

// ---- DOM ----
const startScreen  = document.getElementById('startScreen');
const quizScreen   = document.getElementById('quizScreen');
const resultScreen = document.getElementById('resultScreen');
const startBtn     = document.getElementById('startBtn');
const retryBtn     = document.getElementById('retryBtn');
const qCounter     = document.getElementById('qCounter');
const qScore       = document.getElementById('qScore');
const timerBar     = document.getElementById('timerBar');
const timerText    = document.getElementById('timerText');
const questionText = document.getElementById('questionText');
const answersGrid  = document.getElementById('answersGrid');
const feedback     = document.getElementById('feedback');
const resultEmoji  = document.getElementById('resultEmoji');
const resultTitle  = document.getElementById('resultTitle');
const resultSubtitle = document.getElementById('resultSubtitle');
const finalScore   = document.getElementById('finalScore');
const scoreBreakdown = document.getElementById('scoreBreakdown');

// ---- SHUFFLE ----
function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ---- AFISEAZA ECRAN ----
function show(screen) {
  startScreen.style.display  = 'none';
  quizScreen.style.display   = 'none';
  resultScreen.style.display = 'none';
  screen.style.display = 'block';
}

// ---- PORNIRE QUIZ ----
function startQuiz() {
  currentQ     = 0;
  score        = 0;
  correctCount = 0;
  show(quizScreen);
  loadQuestion();
}

// ---- INCARCA INTREBAREA ----
function loadQuestion() {
  answered = false;
  feedback.style.display = 'none';

  const data = QUESTIONS[currentQ];
  qCounter.textContent = `Întrebarea ${currentQ + 1} / ${QUESTIONS.length}`;
  qScore.textContent   = `⭐ ${score} puncte`;
  questionText.textContent = data.q;

  // Amesteca raspunsurile pastrând indexul corect
  const indexed = data.answers.map((a, i) => ({ text: a, isCorrect: i === data.correct }));
  const shuffled = shuffle(indexed);

  answersGrid.innerHTML = '';
  shuffled.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.textContent = opt.text;
    btn.dataset.correct = opt.isCorrect ? '1' : '0';
    btn.addEventListener('click', () => selectAnswer(btn, shuffled));
    answersGrid.appendChild(btn);
  });

  startTimer();
}

// ---- TIMER ----
function startTimer() {
  timeLeft = TIMER_SECONDS;
  updateTimerUI();
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerUI();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      onTimeout();
    }
  }, 1000);
}

function updateTimerUI() {
  const pct = (timeLeft / TIMER_SECONDS) * 100;
  timerBar.style.width = pct + '%';
  timerText.textContent = timeLeft;
  timerBar.classList.remove('warning', 'danger');
  if (timeLeft <= 5)       timerBar.classList.add('danger');
  else if (timeLeft <= 9)  timerBar.classList.add('warning');
}

// ---- SELECTARE RASPUNS ----
function selectAnswer(btn, shuffled) {
  if (answered) return;
  answered = true;
  clearInterval(timerInterval);

  const isCorrect = btn.dataset.correct === '1';

  // Dezactiveaza toate butoanele
  Array.from(answersGrid.children).forEach(b => {
    b.disabled = true;
    if (b.dataset.correct === '1') b.classList.add('reveal');
  });

  if (isCorrect) {
    btn.classList.remove('reveal');
    btn.classList.add('correct');
    const bonus = Math.floor((timeLeft / TIMER_SECONDS) * BONUS_MAX);
    const gained = POINTS_PER_Q + bonus;
    score += gained;
    correctCount++;
    showFeedback('correct', `✅ Corect! +${gained} puncte${bonus > 0 ? ` (bonus rapid: +${bonus})` : ''}`);
  } else {
    btn.classList.add('wrong');
    const correctBtn = Array.from(answersGrid.children).find(b => b.dataset.correct === '1');
    if (correctBtn) { correctBtn.classList.remove('reveal'); correctBtn.classList.add('correct'); }
    showFeedback('wrong', `❌ Greșit! Răspunsul corect era: "${shuffled.find(o => o.isCorrect).text}"`);
  }

  qScore.textContent = `⭐ ${score} puncte`;

  setTimeout(nextQuestion, 1800);
}

// ---- TIMEOUT ----
function onTimeout() {
  if (answered) return;
  answered = true;

  Array.from(answersGrid.children).forEach(b => {
    b.disabled = true;
    if (b.dataset.correct === '1') { b.classList.remove('reveal'); b.classList.add('correct'); }
  });

  showFeedback('timeout', '⏰ Timpul a expirat!');
  setTimeout(nextQuestion, 1800);
}

// ---- FEEDBACK ----
function showFeedback(type, msg) {
  feedback.textContent = msg;
  feedback.className = `feedback ${type}-fb`;
  feedback.style.display = 'block';
}

// ---- URMATOAREA INTREBARE ----
function nextQuestion() {
  currentQ++;
  if (currentQ >= QUESTIONS.length) {
    showResult();
  } else {
    loadQuestion();
  }
}

// ---- REZULTAT FINAL ----
function showResult() {
  show(resultScreen);

  const pct = correctCount / QUESTIONS.length;
  let emoji, title, subtitle;

  if (pct === 1) {
    emoji    = '🏆';
    title    = 'Perfect! Ești un expert al Crăciunului!';
    subtitle = 'Moș Crăciun e mândru de tine! 🎅';
  } else if (pct >= 0.8) {
    emoji    = '🎄';
    title    = 'Excelent! Aproape perfect!';
    subtitle = 'Spiritul Crăciunului este cu tine! ⭐';
  } else if (pct >= 0.6) {
    emoji    = '🎁';
    title    = 'Bine! Știi Crăciunul destul de bine!';
    subtitle = 'Cu puțin antrenament ajungi expert! 🌟';
  } else if (pct >= 0.4) {
    emoji    = '☃️';
    title    = 'Poți și mai bine!';
    subtitle = 'Mai studiază magia Crăciunului! ❄️';
  } else {
    emoji    = '🧦';
    title    = 'Moș Crăciun îți lasă cărbune...';
    subtitle = 'Nu renunța, încearcă din nou! 🎿';
  }

  resultEmoji.textContent    = emoji;
  resultTitle.textContent    = title;
  resultSubtitle.textContent = subtitle;
  finalScore.textContent     = score;

  const maxScore = QUESTIONS.length * (POINTS_PER_Q + BONUS_MAX);
  scoreBreakdown.innerHTML = `
    <span>✅ ${correctCount} / ${QUESTIONS.length} corecte</span>
    <span>🏅 ${score} / ${maxScore} max</span>
  `;
}

// ---- EVENTS ----
startBtn.addEventListener('click', startQuiz);
retryBtn.addEventListener('click', startQuiz);
