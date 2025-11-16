
let QUESTIONS = [];
let MODE = "small";

let current = 0;
let answers = [];

function initTest(config){
  QUESTIONS = config.questions;
  MODE = config.mode;
  current = 0;
  answers = new Array(QUESTIONS.length).fill(null);
  document.getElementById("test-title").textContent = config.title;
  document.getElementById("test-subtitle").textContent = config.subtitle;
  renderQuestion();
}

function renderQuestion(){
  const total = QUESTIONS.length;
  const qData = QUESTIONS[current];
  document.getElementById("progress").textContent =
    "Вопрос " + (current+1) + " из " + total;
  document.getElementById("question-text").textContent = qData.text;

  const wrap = document.getElementById("options");
  wrap.innerHTML = "";
  qData.options.forEach((opt, idx) => {
    const div = document.createElement("div");
    div.className = "option";
    if(answers[current] === idx) div.classList.add("selected");
    div.textContent = opt;
    div.onclick = () => {
      answers[current] = idx;
      renderQuestion();
    };
    wrap.appendChild(div);
  });

  document.getElementById("btn-prev").disabled = current === 0;
  const hasAnswer = answers[current] !== null;
  document.getElementById("btn-next").disabled = !hasAnswer;
  document.getElementById("btn-next").textContent =
    current === total-1 ? "Показать результат" : "Дальше";
  document.getElementById("result").innerHTML = "";
}

function clickPrev(){
  if(current>0){
    current--;
    renderQuestion();
  }
}

function clickNext(){
  const total = QUESTIONS.length;
  if(answers[current] === null){
    return;
  }
  if(current < total-1){
    current++;
    renderQuestion();
  } else {
    showResults();
  }
}

function lineForQuestion(index){
  const i = index+1;
  if(MODE === "small"){
    if(i>=1 && i<=6) return 1;
    if(i>=7 && i<=12) return 2;
    return 3;
  } else {
    if(i>=1 && i<=18) return 1;
    if(i>=19 && i<=36) return 2;
    return 3;
  }
}

function showResults(){
  for(let i=0;i<answers.length;i++){
    if(answers[i] === null){
      alert("Ответьте на все вопросы.");
      current = i;
      renderQuestion();
      return;
    }
  }
  const s1 = [0,0,0,0,0,0];
  const s2 = [0,0,0,0,0,0];
  const s3 = [0,0,0,0,0,0];
  for(let i=0;i<answers.length;i++){
    const ans = answers[i];
    const line = lineForQuestion(i);
    if(line === 1) s1[ans]++;
    else if(line === 2) s2[ans]++;
    else s3[ans]++;
  }
  const root = document.getElementById("result");
  root.innerHTML = "";
  const box = document.createElement("div");
  box.className = "result-block";

  const line1Labels = ["слух","зрение","тактильность","обоняние","вкус","общее чувство"];
  const line2Labels = ["текст","картинка","схема","таблица","график","образ"];
  const line3Labels = ["смысл","образ","сценарий","метафора","эвристика","видение"];

  if(MODE === "small"){
    function topTwo(arr, labels){
      const pairs = arr.map((v,i)=>({i,v})).sort((a,b)=>b.v-a.v);
      const t1 = pairs[0];
      const t2 = pairs[1];
      return [
        labels[t1.i] + " ("+t1.v+")",
        labels[t2.i] + " ("+t2.v+")"
      ];
    }
    const t1 = topTwo(s1,line1Labels);
    const t2 = topTwo(s2,line2Labels);
    const t3 = topTwo(s3,line3Labels);
    box.innerHTML = `
      <h2>Результаты малого теста</h2>
      <p><b>Линия 1 (органы чувств)</b><br>
         Любимая: ${t1[0]}<br> Вторая любимая: ${t1[1]}</p>
      <p><b>Линия 2 (внутренние формы)</b><br>
         Любимая: ${t2[0]}<br> Вторая любимая: ${t2[1]}</p>
      <p><b>Линия 3 (культурные блоки)</b><br>
         Любимая: ${t3[0]}<br> Вторая любимая: ${t3[1]}</p>
      <p class="small">Для точной карты личности используйте большой тест.</p>
    `;
  } else {
    function tableHTML(arr, labels, title, total){
      let rows = `<h3>${title}</h3>
        <table><tr><th>Кодировка</th><th>Баллы</th><th>%</th></tr>`;
      for(let i=0;i<6;i++){
        const v = arr[i];
        const pct = total>0 ? Math.round(v*1000/total)/10 : 0;
        rows += `<tr><td>${labels[i]}</td><td>${v}</td><td>${pct}%</td></tr>`;
      }
      rows += "</table>";
      return rows;
    }
    const total1 = 18;
    const total2 = 18;
    const total3 = 14;
    box.innerHTML = `
      <h2>Результаты большого теста</h2>
      ${tableHTML(s1,line1Labels,"Линия 1 — органы чувств",total1)}
      ${tableHTML(s2,line2Labels,"Линия 2 — внутренние формы",total2)}
      ${tableHTML(s3,line3Labels,"Линия 3 — культурные блоки",total3)}
      <p class="small">Проценты считаются по числу вопросов в каждой линии.</p>
    `;
  }
  root.appendChild(box);
}
