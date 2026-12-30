const questions = [
  { category: "الأقمشة", text: "أي قماش معروف بمرونة جسمه وقدرته على الاستعادة؟", answers: ["القطن الخالص", "الليوكرا", "الكتان", "الصوف"], correct: 1 },
  { category: "المقاسات", text: "ما المقاس العربي الأقرب لمقاس XL في الملابس الغربية؟", answers: ["صغير جدا", "متوسط", "كبير جدا", "صغير"], correct: 2 },
  { category: "القصات", text: "ما اسم القصة الفضفاضة التي تستقر على الجسم دون إلصاقه؟", answers: ["سكينّي", "سوبر سكينّي", "ريلاكسد فت", "سليم فت"], correct: 2 },
  { category: "التنانير والشرائط", text: "ما مصطلح موضة لارتداء قطعة فوق أخرى لإحداث طبقات؟", answers: ["مونوكروم", "لايرينغ", "تنسيق متماثل", "مينيمل"], correct: 1 },
  { category: "أيام الموضة", text: "في أي مدينة تُقام أسبوع موضة معروف عالميًا بجانب باريس وميلانو؟", answers: ["القاهرة", "نيويورك", "أثينا", "مراكش"], correct: 1 },
  { category: "قطع الملابس", text: "أي قطعة مصممة عادة للغطاء العلوي وتغلق بواسطة سحاب أو أزرار؟", answers: ["الجاكيت", "الشورت", "البنطلون", "الحذاء"], correct: 0 },
  { category: "الألوان", text: "ما نوع التنسيق الذي يستخدم درجات لون واحد فقط؟", answers: ["مونكروم", "كومبليمنتري", "ملون", "كونتراست"], correct: 0 },
  { category: "الأحذية", text: "ما الاسم الشائع لحذاء الرياضة المناسب للاستخدام اليومي والملابس الكاجوال؟", answers: ["سنيكرز", "بوت", "صندل رسمي", "حذاء لوفر"], correct: 0 },
  { category: "عالم العلامات", text: "أي علامة ملابس شهيرة يرمز إليها شعار بعلامة الثلاثة خطوط؟", answers: ["أديداس", "نايكي", "فيلا", "ريبوك"], correct: 0 },
  { category: "الاهتمام بالملابس", text: "ما رمز الغسيل الذي يعني عدم استخدام التبيض؟", answers: ["مثلث به علامة X", "دائرة داخلها حرف P", "مربع يحتوي علامة مثلث", "مستطيل به خطوط"], correct: 0 }
];

const startScreen = document.querySelector("#startScreen");
const quizScreen = document.querySelector("#quizScreen");
const resultScreen = document.querySelector("#resultScreen");
const startButton = document.querySelector("#startButton");
const restartButton = document.querySelector("#restartButton");
const shareButton = document.querySelector("#shareButton");
const soundButton = document.querySelector("#soundButton");
const soundIcon = document.querySelector("#soundIcon");
const highScoreElement = document.querySelector("#highScore");
const questionNumber = document.querySelector("#questionNumber");
const questionTotal = document.querySelector("#questionTotal");
const questionText = document.querySelector("#questionText");
const category = document.querySelector("#category");
const answers = document.querySelector("#answers");
const scoreElement = document.querySelector("#score");
const progressBar = document.querySelector("#progressBar");
const timerElement = document.querySelector("#timer");
const timerRing = document.querySelector("#timerRing");
const finalScore = document.querySelector("#finalScore");
const resultMessage = document.querySelector("#resultMessage");

let currentQuestion = 0;
let score = 0;
let timeLeft = 15;
let timerId = null;
let soundEnabled = false;
let audioContext = null;

questionTotal.textContent = questions.length;
highScoreElement.textContent = getHighScore();

function getHighScore() {
  return Number(localStorage.getItem("ziorx_high_score") || 0);
}

function setHighScore(value) {
  if (value > getHighScore()) {
    localStorage.setItem("ziorx_high_score", String(value));
  }
  highScoreElement.textContent = getHighScore();
}

function showScreen(screen) {
  document.querySelectorAll(".screen").forEach((item) => item.classList.remove("active"));
  screen.classList.add("active");
}

function playTone(frequency, duration = 0.08) {
  if (!soundEnabled) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = "sine";
  gain.gain.setValueAtTime(0.05, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function startGame() {
  currentQuestion = 0;
  score = 0;
  scoreElement.textContent = "0";
  showScreen(quizScreen);
  renderQuestion();
}

function renderQuestion() {
  clearInterval(timerId);
  timeLeft = 15;
  timerElement.textContent = timeLeft;
  timerRing.classList.remove("warning");
  timerRing.style.setProperty("--progress", "1");

  const question = questions[currentQuestion];
  questionNumber.textContent = currentQuestion + 1;
  progressBar.style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
  category.textContent = question.category;
  questionText.textContent = question.text;
  answers.replaceChildren();

  question.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-button";
    button.dataset.index = index;
    button.innerHTML = `<span class="answer-key">${["أ", "ب", "ج", "د"][index]}</span><span>${answer}</span>`;
    button.addEventListener("click", () => chooseAnswer(index));
    answers.appendChild(button);
  });

  timerId = setInterval(() => {
    timeLeft -= 1;
    timerElement.textContent = timeLeft;
    timerRing.style.setProperty("--progress", timeLeft / 15);
    if (timeLeft <= 5) timerRing.classList.add("warning");
    if (timeLeft <= 0) {
      clearInterval(timerId);
      chooseAnswer(-1);
    }
  }, 1000);
}

function chooseAnswer(selectedIndex) {
  clearInterval(timerId);
  const question = questions[currentQuestion];
  const buttons = [...answers.querySelectorAll(".answer-button")];
  buttons.forEach((button) => { button.disabled = true; });

  if (selectedIndex === question.correct) {
    const speedBonus = timeLeft * 4;
    score += 100 + speedBonus;
    scoreElement.textContent = score;
    buttons[selectedIndex].classList.add("correct");
    playTone(660);
  } else {
    buttons[question.correct].classList.add("correct");
    if (selectedIndex >= 0) buttons[selectedIndex].classList.add("wrong");
    playTone(220, 0.16);
  }

  setTimeout(() => {
    currentQuestion += 1;
    if (currentQuestion < questions.length) {
      renderQuestion();
    } else {
      endGame();
    }
  }, 850);
}

function endGame() {
  setHighScore(score);
  finalScore.textContent = score;

  if (score >= 1500) {
    resultMessage.textContent = "نتيجة استثنائية — مستواك في الذكاء على خط ZIORX.";
  } else if (score >= 1000) {
    resultMessage.textContent = "نتيجة قوية؛ خطوة واحدة تفصل بينك وبين الكأس.";
  } else {
    resultMessage.textContent = "لعب واضح؛ عد التحدي وحسّن سرعتك في الإجابة.";
  }
  showScreen(resultScreen);
  playTone(440, 0.2);
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.classList.toggle("active", soundEnabled);
  soundButton.setAttribute("aria-label", soundEnabled ? "إيقاف الصوت" : "تفعيل الصوت");
  soundIcon.textContent = soundEnabled ? "×" : "♪";
  if (soundEnabled) playTone(520);
});

shareButton.addEventListener("click", async () => {
  const text = `حققنا ${score} نقطة في تحدي ZIORX. هل تستطيع التفوق علي؟`;
  try {
    if (navigator.share) {
      await navigator.share({ title: "ZIORX Challenge", text });
    } else {
      await navigator.clipboard.writeText(text);
      shareButton.textContent = "تم نسخ النتيجة";
      setTimeout(() => { shareButton.textContent = "شارك النتيجة"; }, 1600);
    }
  } catch (_) {
    shareButton.textContent = "المشاركة ألغيت";
  }
});
