const vocab = {
  Hewan: [
    {en:"Cat", id:"Kucing", say:"ket", emoji:"🐱"},
    {en:"Dog", id:"Anjing", say:"dog", emoji:"🐶"},
    {en:"Bird", id:"Burung", say:"berd", emoji:"🐦"},
    {en:"Fish", id:"Ikan", say:"fish", emoji:"🐟"},
    {en:"Cow", id:"Sapi", say:"kau", emoji:"🐮"},
    {en:"Duck", id:"Bebek", say:"dak", emoji:"🦆"}
  ],
  Buah: [
    {en:"Apple", id:"Apel", say:"ep-el", emoji:"🍎"},
    {en:"Banana", id:"Pisang", say:"be-na-na", emoji:"🍌"},
    {en:"Orange", id:"Jeruk", say:"o-rinj", emoji:"🍊"},
    {en:"Grape", id:"Anggur", say:"greip", emoji:"🍇"},
    {en:"Mango", id:"Mangga", say:"meng-go", emoji:"🥭"},
    {en:"Watermelon", id:"Semangka", say:"wo-ter-me-len", emoji:"🍉"}
  ],
  Warna: [
    {en:"Red", id:"Merah", say:"red", emoji:"🟥"},
    {en:"Blue", id:"Biru", say:"blu", emoji:"🟦"},
    {en:"Yellow", id:"Kuning", say:"ye-lo", emoji:"🟨"},
    {en:"Green", id:"Hijau", say:"grin", emoji:"🟩"},
    {en:"Black", id:"Hitam", say:"blek", emoji:"⬛"},
    {en:"White", id:"Putih", say:"wait", emoji:"⬜"}
  ],
  Angka: [
    {en:"One", id:"Satu", say:"wan", emoji:"1️⃣"},
    {en:"Two", id:"Dua", say:"tu", emoji:"2️⃣"},
    {en:"Three", id:"Tiga", say:"thri", emoji:"3️⃣"},
    {en:"Four", id:"Empat", say:"for", emoji:"4️⃣"},
    {en:"Five", id:"Lima", say:"faiv", emoji:"5️⃣"},
    {en:"Six", id:"Enam", say:"siks", emoji:"6️⃣"},
    {en:"Seven", id:"Tujuh", say:"se-ven", emoji:"7️⃣"},
    {en:"Eight", id:"Delapan", say:"eit", emoji:"8️⃣"},
    {en:"Nine", id:"Sembilan", say:"nain", emoji:"9️⃣"},
    {en:"Ten", id:"Sepuluh", say:"ten", emoji:"🔟"}
  ]
};
let currentTopic = "Hewan", currentCard = 0, stars = 0;
let quizQuestions = [], qIndex = 0, selectedAnswer = null, answered = false, quizScore = 0;
const $ = id => document.getElementById(id);
function showPage(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === page));
  document.querySelectorAll("[data-page]").forEach(a => a.classList.toggle("active", a.dataset.page === page));
  window.scrollTo({top:0,behavior:"smooth"});
}
function openTopic(topic) {
  currentTopic = topic; currentCard = 0; renderCard(); showPage("learn");
}
function renderCard() {
  const list = vocab[currentTopic], item = list[currentCard];
  $("crumb-topic").textContent = currentTopic;
  $("learn-count").textContent = `Kartu ${currentCard+1} dari ${list.length}`;
  $("learn-progress").style.width = `${((currentCard+1)/list.length)*100}%`;
  $("flash-emoji").textContent = item.emoji;
  $("word-topic").textContent = `KOSAKATA ${currentTopic.toUpperCase()}`;
  $("word-en").textContent = item.en;
  $("word-pronounce").textContent = `Cara baca: ${item.say}`;
  $("word-id").textContent = `Artinya: ${item.id}`;
  $("word-chips").innerHTML = list.map((word,i)=>`<button class="word-chip ${i===currentCard?'active':''}" onclick="jumpCard(${i})">${word.emoji} ${word.en}</button>`).join("");
}
function moveCard(step) {
  const list = vocab[currentTopic]; currentCard = (currentCard + step + list.length) % list.length; renderCard();
}
function jumpCard(i) { currentCard = i; renderCard(); }
function speakWord() {
  const item = vocab[currentTopic][currentCard];
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.en);
    utterance.lang = "en-US"; utterance.rate = .78;
    window.speechSynthesis.speak(utterance);
  } else showToast("Fitur suara tidak didukung browser ini.");
}
function startQuiz() {
  const pool = Object.values(vocab).flat();
  quizQuestions = [...pool].sort(()=>Math.random()-.5).slice(0,5);
  qIndex = 0; quizScore = 0; selectedAnswer = null; answered = false;
  renderQuestion(); showPage("quiz");
}
function renderQuestion() {
  if (qIndex >= quizQuestions.length) { renderResult(); return; }
  const q = quizQuestions[qIndex]; selectedAnswer = null; answered = false;
  $("quiz-number").textContent = `Soal ${qIndex+1} dari ${quizQuestions.length}`;
  $("quiz-stars").textContent = quizScore;
  $("quiz-percent").textContent = `${Math.round((qIndex+1)/quizQuestions.length*100)}%`;
  $("quiz-progress").style.width = `${(qIndex+1)/quizQuestions.length*100}%`;
  $("quiz-image").textContent = q.emoji;
  $("answers").innerHTML = "";
  const distractors = Object.values(vocab).flat().filter(w=>w.en!==q.en).sort(()=>Math.random()-.5).slice(0,3);
  const options = [q,...distractors].sort(()=>Math.random()-.5);
  options.forEach(option=>{
    const b=document.createElement("button"); b.className="answer"; b.textContent=option.en;
    b.onclick=()=>{ if(answered)return; selectedAnswer=option.en; document.querySelectorAll(".answer").forEach(x=>x.classList.toggle("selected",x===b)); };
    $("answers").appendChild(b);
  });
  $("feedback").textContent="";
  $("check-btn").style.display="inline-flex"; $("next-btn").style.display="none";
}
function checkAnswer() {
  if(answered)return;
  if(!selectedAnswer){$("feedback").textContent="Pilih satu jawaban terlebih dahulu, ya!";return;}
  answered=true;
  const q=quizQuestions[qIndex], buttons=[...document.querySelectorAll(".answer")];
  buttons.forEach(b=>{ if(b.textContent===q.en)b.classList.add("correct"); else if(b.textContent===selectedAnswer)b.classList.add("wrong"); });
  if(selectedAnswer===q.en){quizScore++;$("feedback").textContent="Hebat! Jawabanmu benar! ⭐";} else {$("feedback").textContent=`Belum tepat. Jawaban yang benar: ${q.en}. Tetap semangat!`;}
  $("quiz-stars").textContent=quizScore; $("check-btn").style.display="none"; $("next-btn").style.display="inline-flex";
}
function nextQuestion(){qIndex++;renderQuestion();}
function renderResult() {
  $("quiz-content").innerHTML=`<div class="result"><div class="big-star">${quizScore>=4?"🏆":"🌟"}</div><h2>${quizScore>=4?"Luar biasa!":"Kamu sudah berusaha!"}</h2><p>Kamu menjawab benar <strong>${quizScore} dari ${quizQuestions.length}</strong> soal.</p><p>⭐ Bintang baru: <strong>${quizScore}</strong></p><button class="btn btn-primary" onclick="startQuiz()">Main lagi</button> <button class="btn btn-outline" onclick="showPage('stars')">Lihat Bintang Saya</button></div>`;
  stars += quizScore; updateStars();
}
function updateStars() {
  $("total-stars").textContent=stars;
  $("star-board").innerHTML=stars ? Array.from({length:Math.min(stars,18)},()=>'<div class="star-tile">⭐</div>').join("") : '<div class="star-tile">✨</div><div class="star-tile">✨</div><div class="star-tile">✨</div>';
}
// keep the quiz screen ready when the user revisits it
const originalShowPage = showPage;
showPage = function(page) {
  if(page==="quiz" && $("quiz-content").querySelector(".result")) resetQuizScreen();
  originalShowPage(page);
};
function resetQuizScreen() {
  $("quiz-content").innerHTML=`<div class="quiz-top"><strong id="quiz-number">Soal 1 dari 5</strong><div class="stars">⭐ <span id="quiz-stars">0</span> bintang</div></div><div class="progress-wrap"><div class="progress"><span id="quiz-progress"></span></div><span id="quiz-percent">20%</span></div><p class="quiz-question">Apa Bahasa Inggris dari gambar ini?</p><div class="quiz-image" id="quiz-image">🐱</div><div class="answers" id="answers"></div><div class="feedback" id="feedback" aria-live="polite"></div><div class="quiz-footer"><button class="btn btn-primary" id="check-btn" onclick="checkAnswer()">Periksa Jawaban ✓</button><button class="btn btn-yellow" id="next-btn" style="display:none" onclick="nextQuestion()">Soal Berikutnya →</button></div>`;
}
renderCard(); updateStars();
