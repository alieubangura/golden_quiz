const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const categoryButtons = document.querySelectorAll(".chip");
const categoryLabel = document.getElementById("category-label");
const questionText = document.getElementById("question-text");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("next-btn");
const quitBtn = document.getElementById("quit-btn");
const progressEl = document.getElementById("progress");
const timerEl = document.getElementById("timer");
const scoreline = document.getElementById("scoreline");
const correctCount = document.getElementById("correct-count");
const wrongCount = document.getElementById("wrong-count");
const timeUsed = document.getElementById("time-used");
const replayBtn = document.getElementById("replay-btn");
const homeBtn = document.getElementById("home-btn");

let allQuestions = null;
let currentCategory = null;
let current = [];
let i = 0;
let score = 0;
let t = 15, timer = null;
let elapsed = 0;

async function loadQuestions(){
  const res = await fetch("questions.json");
  allQuestions = await res.json();
}
function shuffle(arr){ for(let n=arr.length-1;n>0;n--){ const j=Math.floor(Math.random()*(n+1)); [arr[n],arr[j]]=[arr[j],arr[n]] } return arr; }

function start(cat){
  currentCategory = cat;
  categoryLabel.textContent = cat[0].toUpperCase()+cat.slice(1);
  current = shuffle([...allQuestions[cat]]); // randomized order, still 50
  i = 0; score = 0; elapsed = 0;
  startScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  renderQ();
}
function renderQ(){
  clearInterval(timer);
  t = 15;
  timerEl.textContent = `⏳ ${t}s`;
  timer = setInterval(()=>{
    t--; timerEl.textContent = `⏳ ${t}s`; elapsed++;
    if(t<=0){ clearInterval(timer); lock(null); }
  },1000);

  const q = current[i];
  progressEl.textContent = `Q ${i+1} / ${current.length}`;
  questionText.textContent = q.question;
  answersEl.innerHTML = "";
  q.answers.forEach((ans,idx)=>{
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.textContent = ans;
    btn.onclick = ()=> lock(idx);
    answersEl.appendChild(btn);
  });
  nextBtn.disabled = true;
}
function lock(sel){
  clearInterval(timer);
  const correct = current[i].correct;
  [...answersEl.children].forEach((btn, idx)=>{
    if(idx===correct) btn.classList.add("correct");
    if(sel!==null && idx===sel && sel!==correct) btn.classList.add("wrong");
    btn.disabled = true;
  });
  if(sel===correct) score++;
  nextBtn.disabled = false;
}
function next(){
  if(i < current.length-1){ i++; renderQ(); }
  else end();
}
function end(){
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
  scoreline.textContent = `You scored ${score} / ${current.length}`;
  correctCount.textContent = score;
  wrongCount.textContent = current.length - score;
  timeUsed.textContent = `${elapsed}s`;
}
function quit(){
  clearInterval(timer);
  quizScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
}
function replay(){ start(currentCategory); }
function home(){ quit(); }

categoryButtons.forEach(b=> b.addEventListener("click", e=> start(e.currentTarget.dataset.category)));
nextBtn.addEventListener("click", next);
quitBtn.addEventListener("click", quit);
replayBtn.addEventListener("click", replay);
homeBtn.addEventListener("click", home);

loadQuestions();
