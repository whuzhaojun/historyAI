const cities = [
  {
    id: 'xudu', name: '许都', year: 196, story: '汉室迁都', modern: '今河南许昌一带', color: 'rust',
    place: '城门告示',
    clue: '城门贴出告示：曹操迎东汉天子刘协迁都于许。刘协是东汉最后一位皇帝，也就是汉献帝。',
    question: '公元196年，曹操迎哪位皇帝迁都到许？',
    options: ['汉光武帝', '汉献帝', '汉灵帝'], answer: 1,
    hint: '看看城门告示，刘协是哪位东汉皇帝？',
    fact: '曹操迎汉献帝刘协迁都到许，东汉朝廷随之来到这里。',
    source: '许昌市文广旅局 · 寻迹三国之曹魏时期的都城',
    url: 'https://wgl.xuchang.gov.cn/zcfg/004006/20221228/d1fe2a74-9452-4c05-a7fc-332f0e86e1cf.html',
  },
  {
    id: 'luoyang', name: '洛阳', year: 220, story: '曹魏建都', modern: '今河南洛阳一带', color: 'blue', kingdom: '魏',
    place: '宫城修建记录',
    clue: '公元220年，曹丕建立魏，改年号为黄初。同年，他下令开建洛阳宫。',
    question: '曹丕在公元220年建立了哪个政权，并以洛阳为都城？',
    options: ['蜀汉', '东吴', '曹魏'], answer: 2,
    hint: '留意宫城记录里，曹丕建立的政权叫什么？',
    fact: '曹丕建立魏，定都洛阳。黄初元年，他开始营建洛阳宫。',
    source: '《三国志·魏书·文帝纪》', url: 'https://zh.wikisource.org/zh-hans/三國志/卷02',
  },
  {
    id: 'chengdu', name: '成都', year: 221, story: '蜀汉建立', modern: '今四川成都一带', color: 'green', kingdom: '蜀',
    place: '即位文书',
    clue: '文书上记着：公元221年，刘玄德在成都称帝，改年号为章武。玄德是刘备的字。',
    question: '公元221年，谁在成都称帝，建立了后来所称的蜀汉？',
    options: ['刘备', '刘禅', '刘璋'], answer: 0,
    hint: '文书里提到的刘玄德，对应哪一个名字？',
    fact: '刘备在成都称帝，国号为汉。后人常称这个政权为蜀汉。',
    source: '《三国志·蜀书·先主传》', url: 'https://www.shidianguji.com/zh/book/SK0711/chapter/1l9yz2u9ac1ey',
  },
  {
    id: 'jianye', name: '建业', year: 229, story: '东吴迁都', modern: '今江苏南京一带', color: 'gold', kingdom: '吴',
    place: '迁都路线图',
    clue: '孙权在同一年先后做了两件事。顺着箭头，看看哪座城成了新都。',
    question: '公元229年，孙权在武昌称帝后，同年在建业做了什么？',
    options: ['把都城迁到了建业', '把都城从建业迁走了', '在建业举行称帝仪式'], answer: 0,
    hint: '记下两站的顺序，再想想哪一站是新的都城。',
    fact: '孙权先在武昌称帝，同年九月把东吴都城从武昌迁到建业。',
    source: '南京市地方志工作办公室 · 东吴政权两次迁都南京的前因后果',
    url: 'https://dfz.nanjing.gov.cn/gzdt/202403/t20240315_4186987.html',
  },
];

const game = document.getElementById('game');
const cityList = document.getElementById('city-list');
const journal = document.getElementById('journal');
const progressKey = 'sanguo-city-quest-v1';
const puzzleCities = [cities[1], cities[2], cities[3]];
const puzzlePieces = [cities[3], cities[1], cities[2]];

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    if (Number.isInteger(saved?.cleared) && saved.cleared >= 0 && saved.cleared <= cities.length) {
      return { cleared: saved.cleared, finished: saved.cleared === cities.length && saved.finished === true };
    }
  } catch {
    // If the browser blocks storage, progress is still kept for this session.
  }
  return { cleared: 0, finished: false };
}

let { cleared, finished } = readProgress();
let currentCity = Math.min(cleared, cities.length - 1);
let screen = finished ? 'done' : 'intro';
let pickedPiece = '';
let placedPieces = new Set();

function saveProgress() {
  try {
    localStorage.setItem(progressKey, JSON.stringify({ cleared, finished }));
  } catch {
    // The game remains playable with storage disabled.
  }
}

function renderIntro() {
  const label = cleared === 0 ? '开启寻城之旅' : cleared < cities.length ? '继续寻城之旅' : '打开三国拼图';
  return `<section class="hero" aria-labelledby="screen-title">
    <div class="hero-content">
      <p class="hero-chapter"><span></span> 第一章 <i></i> 三国鼎立</p>
      <h1 id="screen-title" tabindex="-1">三国寻城记</h1>
      <p class="hero-story">小史官，带上你的图册。从许都出发，沿途寻找线索，答对历史题，就能打开一座座城门。</p>
      <button class="primary-button" type="button" data-action="start">${label} <span aria-hidden="true">→</span></button>
    </div>
  </section>`;
}

function cityScene(city, text) {
  return `<aside class="city-scene city-art ${city.id}" aria-label="${city.name}插画">
    <div class="scene-caption"><span>${city.year} 年 <i></i> ${city.modern}</span><strong>${text}</strong></div>
  </aside>`;
}

function migrationRoute() {
  return `<div class="migration" aria-label="从武昌迁都到建业">
    <span><b>武昌</b>四月称帝</span><span class="migration-arrow" aria-hidden="true">⟶</span><span><b>建业</b>九月迁都</span>
  </div>`;
}

function renderQuiz(city) {
  return `<section class="stage" aria-labelledby="screen-title">
    <div class="stage-content">
      <p class="stage-kicker">第 ${currentCity + 1} / ${cities.length} 关 <i></i> ${city.story}</p>
      <h1 id="screen-title" tabindex="-1">${city.name}城门</h1>
      <button class="clue-button" type="button" data-action="clue" aria-expanded="false" aria-controls="clue">
        <span class="icon-book" aria-hidden="true"></span> 查看${city.place}
      </button>
      <div class="clue-note" id="clue" hidden>
        ${city.clue}${city.id === 'jianye' ? migrationRoute() : ''}
      </div>
      <h2 class="question">${city.question}</h2>
      <div class="answers">${city.options.map((option, index) => `
        <button class="answer" data-answer="${index}" type="button"><span class="choice-letter" aria-hidden="true">${'ABC'[index]}</span>${option}</button>`).join('')}
      </div>
      <p class="feedback" id="quiz-feedback" role="status"></p>
    </div>
    ${cityScene(city, city.name)}
  </section>`;
}

function renderResult(city) {
  const next = cities[currentCity + 1];
  return `<section class="stage" aria-labelledby="screen-title">
    <div class="stage-content stage-result">
      <p class="stage-kicker">答对了 <i></i> 图册已收录</p>
      <h1 id="screen-title" tabindex="-1">${city.name}通关</h1>
      <p class="result-fact">${city.fact}</p>
      ${city.id === 'jianye' ? migrationRoute() : ''}
      <button class="primary-button" type="button" data-action="next">${next ? `前往${next.name}` : '开始三国拼图'} <span aria-hidden="true">→</span></button>
    </div>
    ${cityScene(city, city.name)}
  </section>`;
}

function renderPuzzle() {
  return `<section class="stage puzzle" aria-labelledby="screen-title">
    <div class="stage-content">
      <p class="stage-kicker">四城通关 <i></i> 最后一题</p>
      <h1 id="screen-title" tabindex="-1">拼出三国地图</h1>
      <p class="result-fact">把魏、蜀、吴拖到对应的都城。也可以先点国名，再点城池，完成配对就能合上图册。</p>
      <div class="piece-tray" role="group" aria-label="选择国名">
        ${puzzlePieces.map(city => `<button class="piece ${city.color}" type="button" data-piece="${city.id}"
          draggable="${!placedPieces.has(city.id)}" aria-pressed="${pickedPiece === city.id}" ${placedPieces.has(city.id) ? 'disabled' : ''}>${city.kingdom}</button>`).join('')}
      </div>
      <p class="feedback" id="puzzle-feedback" role="status"></p>
    </div>
    <div class="puzzle-map" role="group" aria-label="三国都城位置示意图">
      <div class="map-terrain" aria-hidden="true">
        <span class="river yellow-river"></span><span class="river yangtze"></span>
        <span class="river-name yellow-name">黄河</span><span class="river-name yangtze-name">长江</span>
      </div>
      ${puzzleCities.map(city => `<button class="map-target ${city.id}" data-target="${city.id}" type="button" ${placedPieces.has(city.id) ? 'disabled' : ''}>
        ${placedPieces.has(city.id) ? `<span class="map-token ${city.color}">${city.kingdom}</span>` : '<span class="map-pin" aria-hidden="true"></span>'}
        ${city.name}
      </button>`).join('')}
      <span class="map-caption" aria-hidden="true">都城示意</span>
    </div>
  </section>`;
}

function renderDone() {
  return `<section class="hero complete" aria-labelledby="screen-title">
    <div class="hero-content">
      <p class="hero-chapter"><span></span> 图册完成</p>
      <h1 id="screen-title" tabindex="-1">三国寻城通关！</h1>
      <p class="hero-story">小史官，你走过了四座城，拼出了魏、蜀、吴的地图。你的三国城池图册已经集齐。</p>
      <div class="hero-actions">
        <button class="primary-button" type="button" data-action="journal">翻开我的图册 <span aria-hidden="true">→</span></button>
        <button class="secondary-button" type="button" data-action="replay">再玩一局</button>
      </div>
    </div>
  </section>`;
}

function renderRoute() {
  document.getElementById('progress-label').textContent = `已通关 ${cleared} / ${cities.length}`;
  document.getElementById('route-progress').value = cleared;
  const count = document.getElementById('journal-count');
  count.textContent = `${cleared}/${cities.length}`;
  count.setAttribute('aria-label', `已收录 ${cleared} 座城池`);

  cityList.innerHTML = cities.map((city, index) => {
    const unlocked = index <= cleared;
    const completed = index < cleared;
    const status = completed ? '已通关' : unlocked ? (index === 0 ? '可出发' : '可挑战') : '待解锁';
    return `<li>
      <button type="button" class="city-card ${completed ? 'cleared' : unlocked ? 'available' : 'locked'}" data-city="${index}" ${unlocked ? '' : 'disabled'}>
        <div class="city-image city-art ${city.id}" aria-hidden="true"></div>
        <div class="city-meta">
          <span class="city-year">${city.year} 年</span>
          <strong>${city.name}</strong>
          <span class="city-story">${city.story}</span>
          <span class="city-state">${completed ? '<span aria-hidden="true">✓</span>' : unlocked ? '<span aria-hidden="true">→</span>' : '<span class="icon-lock" aria-hidden="true"></span>'} ${status}</span>
        </div>
      </button>
    </li>`;
  }).join('');
}

function render(focusTitle = false) {
  const city = cities[currentCity];
  switch (screen) {
    case 'quiz': game.innerHTML = renderQuiz(city); break;
    case 'result': game.innerHTML = renderResult(city); break;
    case 'puzzle': game.innerHTML = renderPuzzle(); break;
    case 'done': game.innerHTML = renderDone(); break;
    default: game.innerHTML = renderIntro();
  }
  renderRoute();
  if (focusTitle) document.getElementById('screen-title').focus();
}

function openJournal(cityIndex) {
  document.getElementById('journal-summary').textContent = `已收录 ${cleared} / ${cities.length} 座城池`;
  document.getElementById('journal-pages').innerHTML = cleared ? cities.slice(0, cleared).map(city => `
    <article class="journal-page" id="journal-${city.id}">
      <div class="journal-image city-art ${city.id}" aria-hidden="true"></div>
      <div><p class="city-year">${city.year} 年 · ${city.modern}</p>
      <h3>${city.name} <span>${city.story}</span></h3><p>${city.fact}</p>
      <a href="${city.url}" target="_blank" rel="noopener noreferrer">${city.source} ↗</a></div>
    </article>`).join('') : '<p class="journal-empty">图册还是空白。答对第一座城的历史题，就能带回许都这一页。</p>';
  journal.showModal();
  if (cityIndex !== undefined) document.getElementById(`journal-${cities[cityIndex].id}`).scrollIntoView({ block: 'nearest' });
}

function startJourney() {
  currentCity = Math.min(cleared, cities.length - 1);
  screen = cleared < cities.length ? 'quiz' : 'puzzle';
  render(true);
}

function checkAnswer(button) {
  const city = cities[currentCity];
  if (Number(button.dataset.answer) === city.answer) {
    cleared = currentCity + 1;
    saveProgress();
    screen = 'result';
    render(true);
    return;
  }

  game.querySelector('.answer.wrong')?.classList.remove('wrong');
  button.classList.add('wrong');
  document.getElementById('quiz-feedback').textContent = `再试一次。${city.hint}`;
}

function selectPiece(id) {
  pickedPiece = id;
  game.querySelectorAll('[data-piece]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.piece === id));
  });
}

function placePiece(id, target) {
  if (screen !== 'puzzle' || placedPieces.has(target)) return;

  const piece = puzzleCities.find(city => city.id === id);
  const destination = puzzleCities.find(city => city.id === target);
  if (!destination) return;
  let feedback;
  if (!piece || id !== target) {
    feedback = piece ? `再试一次。${piece.kingdom}的都城是${piece.name}。` : '先选择魏、蜀、吴中的一个国名。';
  } else {
    placedPieces.add(target);
    pickedPiece = '';
    feedback = `配对成功。${piece.kingdom} — ${destination.name}`;
    if (placedPieces.size === puzzleCities.length) {
      finished = true;
      screen = 'done';
      saveProgress();
      render(true);
      return;
    }
    game.innerHTML = renderPuzzle();
    game.querySelector('[data-piece]:enabled').focus();
  }
  document.getElementById('puzzle-feedback').textContent = feedback;
}

document.getElementById('open-journal').addEventListener('click', () => openJournal());

cityList.addEventListener('click', event => {
  const button = event.target.closest('[data-city]');
  if (!button) return;
  const index = Number(button.dataset.city);
  if (index < cleared) openJournal(index);
  else if (index === cleared) {
    if (screen === 'quiz') document.getElementById('screen-title').focus();
    else startJourney();
  }
});

game.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.answer !== undefined) checkAnswer(button);
  if (button.dataset.piece) selectPiece(button.dataset.piece);
  if (button.dataset.target) placePiece(pickedPiece, button.dataset.target);
  switch (button.dataset.action) {
    case 'next':
    case 'start':
      startJourney();
      break;
    case 'clue': {
      const clue = document.getElementById('clue');
      clue.hidden = !clue.hidden;
      button.setAttribute('aria-expanded', String(!clue.hidden));
      break;
    }
    case 'journal': openJournal(); break;
    case 'replay':
      if (window.confirm('要从许都重新开始吗？这次的图册和进度会清空。')) {
        cleared = 0;
        finished = false;
        placedPieces = new Set();
        saveProgress();
        startJourney();
      }
      break;
  }
});

game.addEventListener('dragstart', event => {
  const piece = event.target.closest('[data-piece]');
  if (!piece || piece.disabled) return;
  selectPiece(piece.dataset.piece);
  event.dataTransfer.setData('text/plain', piece.dataset.piece);
  event.dataTransfer.effectAllowed = 'move';
});

game.addEventListener('dragover', event => {
  if (pickedPiece && event.target.closest('[data-target]:enabled')) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }
});

game.addEventListener('drop', event => {
  const target = event.target.closest('[data-target]:enabled');
  if (!target) return;
  event.preventDefault();
  const piece = event.dataTransfer.getData('text/plain');
  if (piece && piece === pickedPiece) placePiece(piece, target.dataset.target);
});

render();
