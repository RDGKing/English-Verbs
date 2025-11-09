let verbs = [];
let currentVerb = {};
let mode = "en";
let attempts = 0; // ← contador de intentos

async function loadVerbs() {
  const response = await fetch('verbs.json');
  verbs = await response.json();
}

function randomVerb() {
  return verbs[Math.floor(Math.random() * verbs.length)];
}

function normaliseInput(str) {
  return str.toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
}

function startQuiz() {
  mode = document.getElementById("modeSelect").value;
  document.querySelector(".mode-selector").style.display = "none";
  document.getElementById("quizCard").style.display = "block";
  attempts = 0; // reinicia los intentos al empezar

  if (mode === "es") {
    document.getElementById("infGroup").style.display = "block";
    document.getElementById("translationLabel").textContent = "Significado(s) en inglés:";
  } else {
    document.getElementById("infGroup").style.display = "none";
    document.getElementById("translationLabel").textContent = "Significado(s) en español:";
  }

  loadVerb();
}

function loadVerb() {
  currentVerb = randomVerb();
  attempts = 0; // ← reinicia los intentos por verbo

  document.getElementById("past").value = "";
  document.getElementById("participle").value = "";
  document.getElementById("translation").value = "";
  if (mode === "es") document.getElementById("infinitive").value = "";
  document.getElementById("result").textContent = "";
  document.getElementById("correctAnswer").style.display = "none";

  document.getElementById("showBtn").disabled = true; // ← bloquea el botón al cargar
  document.getElementById("showBtn").style.opacity = "0.6";

  if (mode === "en") {
    document.getElementById("question").innerHTML = `<strong>Verbo en inglés:</strong> ${currentVerb.en}`;
  } else {
    const randomSpanish = currentVerb.es[Math.floor(Math.random() * currentVerb.es.length)];
    document.getElementById("question").innerHTML = `<strong>Verbo en español:</strong> ${randomSpanish}`;
  }
}

function checkAnswer() {
  const pastInput = normaliseInput(document.getElementById("past").value);
  const partInput = normaliseInput(document.getElementById("participle").value);
  const transInput = normaliseInput(document.getElementById("translation").value);
  const infInput = normaliseInput(document.getElementById("infinitive")?.value || "");

  let correct = false;

  if (mode === "en") {
    const pastOk = arraysEqual(pastInput, currentVerb.past);
    const partOk = arraysEqual(partInput, currentVerb.participle);
    const transOk = arraysEqual(transInput, currentVerb.es);
    correct = pastOk && partOk && transOk;
  } else {
    const infOk = infInput.length === 1 && infInput[0] === currentVerb.en.toLowerCase();
    const pastOk = arraysEqual(pastInput, currentVerb.past);
    const partOk = arraysEqual(partInput, currentVerb.participle);
    correct = infOk && pastOk && partOk;
  }

  const result = document.getElementById("result");
  const correctAnswer = document.getElementById("correctAnswer");

  if (correct) {
    result.textContent = "¡Correcto!";
    result.className = "result correct";
    showAnswer();
  } else {
    attempts++;
    result.textContent = `Incorrecto (${attempts}/3)`;
    result.className = "result incorrect";
    correctAnswer.textContent = "";

    // después de 3 intentos, desbloquear el botón
    if (attempts >= 3) {
      document.getElementById("showBtn").disabled = false;
      document.getElementById("showBtn").style.opacity = "1";
    }
  }
}

function arraysEqual(userArray, correctArray) {
  const a = [...new Set(userArray.map(v => v.toLowerCase()))].sort();
  const b = [...new Set(correctArray.map(v => v.toLowerCase()))].sort();
  if (a.length !== b.length) return false;
  return a.every((val, i) => val === b[i]);
}

function showAnswer() {
  const correctAnswer = document.getElementById("correctAnswer");
  let html = `
    <strong>Inglés:</strong> ${currentVerb.en}<br>
    <strong>Pasado:</strong> ${currentVerb.past.join(", ")}<br>
    <strong>Participio:</strong> ${currentVerb.participle.join(", ")}<br>
    <strong>Español:</strong> ${currentVerb.es.join(", ")}
  `;
  if (currentVerb.note) {
    html += `<br><br><em>${currentVerb.note}</em>`;
  }
  correctAnswer.innerHTML = html;
  correctAnswer.style.display = "block";
}

function searchInDictionary() {
    // Siempre usa el verbo en inglés del JSON actual
    const englishVerb = currentVerb.en;
    
    if (englishVerb) {
        const url = `https://dictionary.cambridge.org/dictionary/english-spanish/${encodeURIComponent(englishVerb.toLowerCase())}`;
        window.open(url, '_blank');
    }
}

function searchInPlayPhrase() {
    const englishVerb = currentVerb.en;
    if (englishVerb) {
        const url = `https://www.playphrase.me/#/search?q=${encodeURIComponent(englishVerb.toLowerCase())}&language=en`;
        window.open(url, '_blank');
    }
}

document.getElementById("phraseBtn").addEventListener("click", searchInPlayPhrase);
document.getElementById("dictionaryBtn").addEventListener("click", searchInDictionary);
document.getElementById("startBtn").addEventListener("click", startQuiz);
document.getElementById("checkBtn").addEventListener("click", checkAnswer);
document.getElementById("showBtn").addEventListener("click", showAnswer);
document.getElementById("nextBtn").addEventListener("click", loadVerb);

loadVerbs();
