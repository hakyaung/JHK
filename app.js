'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const { profile, story, projects, journey, skills, vision } = portfolio;
const githubURL = profile.github && 'https://github.com/' + profile.github;
const byId = new Map(projects.map(project => [project.id, project]));

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icon');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
}

function button(label, cls, handler, symbol) {
  const btn = el('button', cls, label);
  btn.type = 'button';
  if (symbol) btn.append(icon(symbol));
  btn.addEventListener('click', handler);
  return btn;
}

function link(label, url, cls = 'button glass') {
  const node = el('a', cls, label);
  node.href = url;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  node.append(icon('diagonal'));
  return node;
}

function tags(items, list = el('ul', 'tags')) {
  for (const item of items) list.append(el('li', '', item));
  return list;
}

function relatedProject(id) {
  const project = byId.get(id);
  const words = project.name.split(' ');
  const tail = el('span', 'tail', words.pop());
  tail.append(icon('arrow'));
  const trigger = button(words.length ? words.join(' ') + ' ' : '', 'text-link', () => showProject(project));
  trigger.append(tail);
  trigger.setAttribute('aria-haspopup', 'dialog');
  return trigger;
}

function renderProfile() {
  document.title = [profile.name, profile.englishName, 'Portfolio'].filter(Boolean).join(' · ');
  $$('[data-profile]').forEach(node => {
    const data = profile[node.dataset.profile];
    node.textContent = Array.isArray(data) ? data.join('\n') : data || '내용 입력';
  });
  $$('[data-github]').forEach(node => {
    if (githubURL) node.href = githubURL;
    else node.remove();
  });
  if (profile.email) {
    $('#email').href = 'mailto:' + profile.email;
    $('#email').textContent = profile.email;
  } else {
    $('.email').replaceWith(el('span', '', '이메일 · 내용 입력'));
  }
  $('.closing').textContent = portfolio.closing;
  $('#story-title').textContent = story.title.join('\n');
  story.paragraphs.forEach(text => $('.story-text').append(el('p', '', text)));
  tags(story.keywords, $('#keywords'));
  $('#vision-title').textContent = vision.title.join('\n');
  $('#vision-text').textContent = vision.text;

  journey.forEach((item, i) => {
    const entry = el('li', 'step');
    entry.style.setProperty('--rise', journey.length - 1 - i);
    entry.append(el('span', 'step-meta', [item.topic, item.date].filter(Boolean).join(', ')), el('h3', '', item.title), el('p', '', item.text));
    if (byId.has(item.project)) entry.append(relatedProject(item.project));
    $('#timeline').append(entry);
  });

  for (const status of new Set(skills.map(skill => skill.status))) {
    const members = skills.filter(skill => skill.status === status);
    const group = el('section', members.some(skill => skill.project) ? 'skill-group' : 'skill-group learning');
    const list = el('ul');
    for (const skill of members) {
      const item = el('li', 'skill');
      const detail = el('div');
      detail.append(el('p', '', skill.text));
      if (byId.has(skill.project)) detail.append(relatedProject(skill.project));
      item.append(el('h4', '', skill.name), detail);
      list.append(item);
    }
    group.append(el('h3', '', status), list);
    $('#skill-list').append(group);
  }
}

function results(data) {
  const figure = el('figure', 'results');
  const table = el('table');
  table.createCaption().textContent = data.caption;
  const header = table.createTHead().insertRow();
  data.columns.forEach(value => {
    const th = el('th', '', value);
    th.scope = 'col';
    header.append(th);
  });
  const body = table.createTBody();
  data.rows.forEach(values => {
    const row = body.insertRow();
    values.forEach((value, i) => {
      const cell = el(i ? 'td' : 'th', '', value);
      if (!i) cell.scope = 'row';
      row.append(cell);
    });
  });
  figure.append(table, el('figcaption', '', data.note));
  return figure;
}

// 측정한 시간 그대로 막대를 채웁니다. 단위가 ms가 아니면 1.2초 동안 비율에 맞춰 채웁니다.
function race(data) {
  const figure = el('figure', 'race');
  const list = el('ul');
  const column = text => ({ label: text.replace(/\s*\(.*\)/, ''), unit: (text.match(/\((.*)\)/) || [])[1] || '' });
  const main = column(data.columns[1]);
  const values = data.rows.map(row => parseFloat(row[1].replace(/,/g, '')));
  const max = Math.max(...values);
  const pace = main.unit === 'ms' ? 1 : max / 1200;
  const lanes = data.rows.map((row, i) => {
    const item = el('li');
    const lane = el('div', 'lane');
    const trail = el('i', 'trail');
    trail.style.setProperty('--size', values[i] / max);
    const value = el('b', '', row[1]);
    const unit = el('small', '', main.unit);
    value.append(unit);
    lane.append(trail, value);
    item.append(el('strong', '', row[0]), lane);
    if (row[2]) {
      const other = column(data.columns[2]);
      const extra = el('span', 'extra', row[2]);
      extra.prepend(el('small', '', other.label));
      extra.append(el('small', '', other.unit));
      item.append(extra);
    }
    list.append(item);
    return { trail, text: value.firstChild, final: row[1], value: values[i] };
  });
  let timer;
  function settle() {
    cancelAnimationFrame(timer);
    for (const lane of lanes) {
      lane.trail.style.setProperty('--run', 1);
      lane.text.data = lane.final;
    }
  }
  function play() {
    settle();
    const start = performance.now();
    (function tick(now) {
      const elapsed = Math.max(0, now - start) * pace;
      for (const lane of lanes) {
        const done = elapsed >= lane.value;
        lane.trail.style.setProperty('--run', done ? 1 : (elapsed / lane.value).toFixed(4));
        lane.text.data = done ? lane.final : Math.round(elapsed).toLocaleString('en-US');
      }
      if (elapsed < max && figure.isConnected) timer = requestAnimationFrame(tick);
      else settle();
    })(start);
  }
  const foot = el('figcaption', '', [data.caption, main.label, data.note].filter(Boolean).join(', '));
  foot.append(button(main.unit === 'ms' ? '실제 속도로 다시 재생' : '다시 재생', 'text-link', play, 'replay'));
  figure.append(list, foot);
  onView(figure, () => motion && play(), .6);
  return figure;
}

// 손글씨 획. 한 글자를 24×24 칸에 그렸습니다.
const pen = {
  시: 'M2 18Q8 12 9 4M9 9Q12 15 16 18M21 2V22',
  작: 'M2 3H14M8 3Q8 9 2 13M8 7Q11 11 15 13M19 1V14M19 7H23M6 17H19V25',
  조: 'M5 3H19M12 3Q11 9 4 13M12 7Q15 11 20 13M12 15V20M2 21H22',
  건: 'M3 4H13Q12 10 5 14M14 9H19M19 2V16M6 17V23H20',
  저: 'M2 4H13M8 4Q7 12 1 17M8 9Q10 14 14 17M15 10H20M20 2V22',
  장: 'M2 3H13M8 3Q7 9 2 12M8 7Q11 10 14 12M18 1V14M18 7H23M12 16a5 4 0 1 0 .1 0',
  종: 'M5 2H19M12 2Q11 7 4 10M12 5Q15 9 20 10M12 11V14M2 15H22M12 17a5 4 0 1 0 .1 0',
  료: 'M6 2H18V6.500H6V11H19M9 13V19M15 13V19M2 20H22',
  구: 'M5 4H18Q18 8 17 11M2 14H22M12 14V23',
  C: 'M20 6Q7 -1 4 12Q4 25 20 20',
  N: 'M4 22L5 3L18 21L19 2'
};
const write = (word, x, y, scale, step = 25) => [...word].map((letter, i) =>
  `<path d="${pen[letter]}" transform="translate(${x + i * step * scale} ${y}) scale(${scale})" vector-effect="non-scaling-stroke"/>`).join('');
const svg = content => `<svg viewBox="0 0 600 340" aria-hidden="true">${content}</svg>`;

// 프로젝트 id와 같은 이름의 그림이 카드와 상세 화면에 표시됩니다.
const drawings = {
  argus() {
    let seed = 7;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let lines = '';
    for (let layer = 0; layer < 24; layer++) {
      const base = 92 + layer * 9.2;
      const bump = 8 + 46 * Math.exp(-(((layer - 14) / 6) ** 2)) * (.55 + random() * .6);
      const waves = Array.from({ length: 5 }, () => [.02 + random() * .09, random() * 7, .6 + random() * 1.7]);
      const points = [];
      for (let x = -204; x <= 804; x += 6) {
        const noise = Math.abs(waves.reduce((sum, [rate, shift, height]) => sum + height * Math.sin(x * rate + shift), 0));
        const calm = x > 430 ? .28 : 1;
        const peak = bump * Math.exp(-(((x - 378) / 25) ** 2)) + bump * .3 * Math.exp(-(((x - 190 - layer * 2) / 34) ** 2));
        points.push([x, base - noise * calm - (x > 430 ? 0 : peak)]);
      }
      const trace = list => list.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y.toFixed(1)).join('');
      lines += `<path class="ridge" d="${trace(points)}"/><path class="hot" d="${trace(points.filter(([x]) => x >= 330 && x <= 426))}"/>`;
    }
    return svg(lines + '<path d="M432 40V316" stroke-width="2"/><text x="446" y="56">도구 호출</text><text class="note" x="46" y="56">활성값 개념도, 측정값 아님</text>');
  },
  radu() {
    const neat = `<g class="shape"><rect x="60" y="60" width="130" height="64" rx="32"/><path d="M320 40L396 92L320 144L244 92Z"/><rect x="442" y="60" width="118" height="64" rx="32"/><rect x="255" y="222" width="130" height="64" rx="8"/></g>
      <path d="M190 92H240M231 84L241 92L231 100M396 92H438M429 84L439 92L429 100M320 144V217M312 208L320 218L328 208"/>
      <g text-anchor="middle"><text x="125" y="99">시작</text><text x="320" y="99">조건</text><text x="501" y="99">종료</text><text x="320" y="261">저장</text></g>
      <g class="handle"><rect x="249" y="216" width="12" height="12"/><rect x="379" y="216" width="12" height="12"/><rect x="249" y="280" width="12" height="12"/><rect x="379" y="280" width="12" height="12"/></g>`;
    const rough = `<path d="M74 62Q55 72 62 102Q66 124 92 123Q130 128 170 122Q192 116 190 90Q188 62 162 60Q118 56 72 63M318 39Q284 63 243 93Q284 121 321 146Q360 118 398 91Q360 66 316 41M456 61Q438 70 442 98Q446 124 470 123Q506 127 540 122Q561 114 560 90Q557 62 536 60Q498 57 454 62M256 224Q252 252 258 286Q320 289 387 283Q389 250 384 219Q320 224 254 222"/>
      <path d="M190 94Q214 88 242 93M230 83L243 93L232 102M398 93Q418 97 438 92M427 83L440 92L429 101M321 146Q316 182 321 217M311 206L321 219L331 206"/>${write('시작', 98, 80, 1.05)}${write('조건', 293, 80, 1.05)}${write('종료', 474, 80, 1.05)}${write('저장', 293, 240, 1.05)}`;
    return svg(neat) + `<div class="sheet">${svg(rough)}</div>`;
  },
  ocr() {
    const spots = [['C', 50], ['N', 146], ['N', 242], ['구', 356], ['조', 462]];
    const rules = Array.from({ length: 9 }, (_, i) => `<path class="rule" d="M-400 ${22 + i * 36}H1000"/>`).join('');
    const marks = spots.map(([letter, x], i) => {
      const lift = [4, -5, 3, -3, 4][i];
      return `<g class="pen">${write(letter, x + 3, 74 + lift, 3.05).replaceAll('/>', ' stroke-width="5"/>')}</g><rect class="box" x="${x - 4}" y="${60 + lift}" width="86" height="96" rx="8"/>`;
    }).join('');
    const typed = spots.map(([letter, x]) => `<text class="typed" x="${x + 39}" y="310">${letter}</text>`).join('');
    return svg(`${rules}${marks}<rect class="read" x="-400" y="234" width="1400" height="300"/>${typed}`);
  },
  cnn() {
    const sizes = [[176, 11], [176, 11], [126, 19], [126, 19], [82, 31], [82, 31], [150, 7, 16], [70, 7, 16]];
    let x = 34;
    return svg(sizes.map(([size, thick, deep = size * .42], i) => {
      const top = 196 - size / 2, bottom = 196 + size / 2, up = deep * .62;
      const right = x + thick;
      const shape = `<g style="--n:${i}"><path class="side" d="M${right} ${top}L${right + deep} ${top - up}V${bottom - up}L${right} ${bottom}Z"/><path class="lid" d="M${x} ${top}L${x + deep} ${top - up}H${right + deep}L${right} ${top}Z"/><path class="front" d="M${x} ${top}H${right}V${bottom}H${x}Z"/></g>`;
      x += thick + deep * .72 + (i > 4 ? 22 : 13);
      return shape;
    }).join(''));
  },
  drone() {
    const hand = [[100, 226], [66, 200], [42, 172], [24, 149], [9, 130], [72, 134], [63, 98], [58, 75], [54, 54], [97, 127], [96, 87], [96, 60], [96, 37], [121, 133], [126, 97], [130, 73], [132, 52], [142, 147], [153, 119], [160, 101], [167, 84]];
    const bones = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
    const at = i => `${hand[i][0] + 46} ${hand[i][1] + 70}`;
    const joints = hand.map((_, i) => { const [cx, cy] = at(i).split(' '); return `<circle class="joint" cx="${cx}" cy="${cy}" r="5.5"/>`; }).join('');
    const rotor = (cx, cy, r) => `<path class="arm" d="M${cx} ${cy + 3}V${cy + 14}"/><ellipse class="rotor" cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .17}"/>`;
    return svg(`<path class="flight" d="M158 96C230 18 300 250 424 152"/>
      <path class="hand" d="${bones.map(bone => bone.map((joint, i) => (i ? 'L' : 'M') + at(joint)).join('')).join('')}"/>${joints}
      <g transform="translate(462 112) rotate(-7)"><path class="arm" d="M-74 0L74 0M-46 -20L46 -20"/>${rotor(-48, -38, 38)}${rotor(48, -38, 38)}${rotor(-80, -14, 50)}${rotor(80, -14, 50)}
      <path class="body" d="M-36 -22Q0 -40 36 -22L42 8Q0 26 -42 8Z"/><circle cx="0" cy="8" r="9" fill="#79bdff" stroke="#eef5ff"/><path d="M-30 14L-42 42M30 14L42 42M-56 42H-28M28 42H56" stroke="#071a36" stroke-width="5"/></g>`);
  }
};

function drawing(project) {
  const draw = Object.hasOwn(drawings, project.id) && drawings[project.id];
  if (!draw && !project.flow?.length) return null;
  const frame = el('span', 'figure fig-' + (draw ? project.id : 'flow'));
  if (draw) {
    frame.innerHTML = draw();
    frame.setAttribute('aria-hidden', 'true');
  } else frame.append(tags(project.flow, el('ol')));
  return frame;
}

function hasDetails(project) {
  return ['problem', 'role', 'approach', 'result', 'lesson', 'comparison', 'date'].some(key => project[key])
    || project.flow?.length || Object.values(project.links || {}).some(Boolean);
}

function feature(project) {
  const article = el('article', 'feature');
  const copy = el('div', 'feature-copy');
  const about = el('div');
  if (project.summary) about.append(el('p', 'summary', project.summary));
  if (project.role) {
    const role = el('p', 'role');
    role.append(el('strong', '', '역할'), el('span', '', project.role));
    about.append(role);
  }
  copy.append(el('h3', '', project.name), about);
  if (hasDetails(project)) {
    const open = button('자세히 보기', 'button primary', () => showProject(project));
    open.setAttribute('aria-haspopup', 'dialog');
    open.setAttribute('aria-label', project.name + ' 자세히 보기');
    copy.append(open);
  }
  if (project.tech?.length) copy.append(tags(project.tech));
  article.append(copy);
  const visual = project.comparison ? race(project.comparison) : drawing(project);
  if (visual) article.append(visual);
  return article;
}

function renderArchive(filter) {
  const items = projects.filter(project => filter === '전체' || project.fields?.includes(filter));
  const work = $('#work');
  work.replaceChildren();
  $('#count').textContent = filter + ' 프로젝트 ' + items.length + '개';
  if (!items.length) {
    work.append(el('p', '', '프로젝트 내용 입력'));
    return;
  }
  work.append(feature(items[0]));
  const rest = items.slice(1);
  const list = el('ul', 'works');
  rest.forEach((item, i) => {
    const alone = i === rest.length - 1 && i % 2 === 0;
    const row = el('li', alone ? 'full' : i % 4 === 1 || i % 4 === 2 ? 'narrow' : '');
    const interactive = hasDetails(item);
    const card = interactive ? button('', 'work', () => showProject(item)) : el('div', 'work');
    if (interactive) card.setAttribute('aria-haspopup', 'dialog');
    const text = el('span', 'work-text');
    text.append(el('strong', '', item.name));
    if (item.summary) text.append(el('span', 'work-summary', item.summary));
    if (item.highlight) text.append(el('span', 'work-highlight', item.highlight));
    if (item.tech?.length) text.append(el('span', 'work-tech', item.tech.join(', ')));
    if (interactive) {
      const more = el('span', 'work-more', '자세히 보기');
      more.append(icon('arrow'));
      text.append(more);
    }
    card.append(...[drawing(item), text].filter(Boolean));
    row.append(card);
    list.append(row);
  });
  if (rest.length) work.append(list);
}

function setupArchive() {
  const categories = new Set(['전체', ...projects.flatMap(item => item.fields || [])]);
  const filters = $('.filters');
  categories.forEach(category => {
    const control = button(category, '', () => {
      for (const btn of filters.children) btn.setAttribute('aria-pressed', String(btn === control));
      renderArchive(category);
      requestPaint();
      if (motion) $('#work').animate({ opacity: [0, 1] }, { duration: 320, easing: 'ease-out' });
    });
    control.setAttribute('aria-pressed', String(category === '전체'));
    filters.append(control);
  });
  renderArchive('전체');
}

const dialog = $('#detail');
const panel = $('.dialog-body');
function openDialog(label, title, visual) {
  $('#dialog-label').textContent = label;
  const heading = el('h2', '', title);
  heading.id = 'dialog-title';
  panel.replaceChildren(...[visual, heading].filter(Boolean));
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('.dialog-bar button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

function showProject(project) {
  openDialog(project.fields?.join(', ') || '프로젝트', project.name, project.comparison ? null : drawing(project));
  if (project.summary) panel.append(el('p', 'summary', project.summary));
  if (project.tech?.length) panel.append(tags(project.tech));
  const description = el('dl');
  for (const [field, title] of Object.entries({
    date: '기간', problem: '해결하려는 문제', role: '맡은 역할', approach: '구현과 접근 방식', result: '결과', lesson: '배운 점'
  })) {
    if (project[field]) description.append(el('dt', '', title), el('dd', '', project[field]));
  }
  panel.append(description);
  if (!description.childElementCount) description.hidden = true;
  if (project.comparison) panel.append(results(project.comparison));
  else if (project.flow?.length && Object.hasOwn(drawings, project.id)) description.before(tags(project.flow, el('ol', 'flow')));
  const links = el('div', 'dialog-links');
  for (const [key, url] of Object.entries(project.links || {})) {
    if (url && /^https?:\/\//i.test(url)) links.append(link(key, url));
  }
  if (links.childElementCount) panel.append(links);
}

// GitHub is queried only on demand. Repository text is never interpreted as HTML.
let repositoryCache;
async function loadRepos() {
  if (repositoryCache && Date.now() - repositoryCache.time < 300000) return repositoryCache.items;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8500);
  try {
    const all = [];
    let page = 1;
    while (true) {
      const url = new URL('https://api.github.com/users/' + encodeURIComponent(profile.github) + '/repos');
      url.search = new URLSearchParams({ type: 'owner', sort: 'pushed', per_page: 100, page });
      const response = await fetch(url, { signal: controller.signal, credentials: 'omit' });
      if (!response.ok) throw new Error('GitHub ' + response.status);
      const batch = await response.json();
      all.push(...batch.filter(item => !item.private && !item.fork && item.size > 0 && item.name !== profile.github
        && item.owner.login.toLowerCase() === profile.github.toLowerCase()));
      if (batch.length < 100) break;
      page++;
    }
    repositoryCache = { items: all, time: Date.now() };
    return all;
  } finally {
    clearTimeout(timer);
  }
}

async function exploreRepos() {
  openDialog('GitHub', '공개 저장소');
  const search = el('label', 'search-box');
  const input = el('input');
  input.type = 'search';
  input.placeholder = '저장소 이름 또는 언어로 검색';
  input.setAttribute('aria-label', input.placeholder);
  search.append(icon('search'), input);
  const status = el('p', 'repo-status');
  status.setAttribute('role', 'status');
  const list = el('ul');
  panel.append(search, status, list, link('GitHub에서 모두 보기', githubURL + '?tab=repositories', 'text-link'));
  input.focus({ preventScroll: true });
  let repos = portfolio.repositoryFallback.map(name => ({ name }));
  let message = 'GitHub에서 최신 목록을 불러오는 중입니다.';
  function update() {
    const query = input.value.trim().toLowerCase();
    const matches = repos.filter(repo => [repo.name, repo.language].join(' ').toLowerCase().includes(query));
    status.textContent = (matches.length ? matches.length + '개 · ' : '검색 결과가 없습니다. ') + message;
    list.replaceChildren();
    for (const repo of matches) {
      const item = el('li');
      const anchor = link('', githubURL + '/' + encodeURIComponent(repo.name), 'repo-link');
      if (repo.language) anchor.prepend(el('span', '', repo.language));
      anchor.prepend(el('strong', '', repo.name));
      item.append(anchor);
      list.append(item);
    }
  }
  input.addEventListener('input', update);
  update();
  try {
    repos = await loadRepos();
    message = '최근 푸시 순 · 포크 제외';
  } catch {
    message = 'GitHub에 연결할 수 없어 저장된 목록을 표시합니다.';
  }
  if (list.isConnected) update();
}
if (githubURL) {
  $('#repositories').setAttribute('aria-haspopup', 'dialog');
  $('#repositories').addEventListener('click', exploreRepos);
} else $('#repositories').remove();

const nav = $('#nav');
const drop = el('i');
drop.id = 'drop';
nav.prepend(drop);
const menu = $('.menu');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  if (open) $('a', nav).focus();
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (nav.classList.contains('open') && !$('.top').contains(event.target)) setMenu(false);
});
matchMedia('(max-width:920px)').addEventListener('change', () => setMenu(false));

let copyTimer;
$('#copy-email').addEventListener('click', async () => {
  const status = $('.copy-status');
  const mark = $('#copy-email use');
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(profile.email);
    status.textContent = '이메일 주소를 복사했습니다.';
    mark.setAttribute('href', '#check');
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#email'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = '선택된 이메일 주소를 복사해 주세요.';
  }
  copyTimer = setTimeout(() => {
    status.textContent = '';
    mark.setAttribute('href', '#copy');
  }, 3000);
});

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = $$('.scene');
const navigation = $$('.top a:not(.brand)');
const globe = $('.globe');
const header = $('.top');
let motion, frame, activeSection, lab;

function onView(element, callback, threshold = .35) {
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, { threshold }).observe(element);
}

function setMotion(enabled) {
  motion = enabled;
  root.classList.toggle('still', !enabled);
  root.classList.toggle('animate', enabled);
  $('#motion').setAttribute('aria-pressed', String(enabled));
  $('#motion-label').textContent = enabled ? '켜짐' : '꺼짐';
  if (!enabled) lab?.finish();
  requestPaint();
}

function setupMotion() {
  let saved;
  try { saved = localStorage.getItem('portfolio.motion'); } catch { /* local files */ }
  setMotion(!reduced.matches && saved !== 'off');
  $('#motion').addEventListener('click', () => {
    setMotion(!motion);
    try { localStorage.setItem('portfolio.motion', motion ? 'on' : 'off'); } catch { /* session only */ }
  });
  reduced.addEventListener('change', event => setMotion(!event.matches));
}

// 소개 섹션의 합성곱. 비행기 그림을 실제 픽셀 값으로 바꾸고 윤곽 커널을 적용합니다.
function setupLab() {
  const size = 20, span = size - 2, last = span * span - 1;
  const weights = [-1, -1, -1, -1, 8, -1, -1, -1, -1];
  const input = $('#lab-input'), output = $('#lab-output'), strip = $('#lab-strip');
  const step = $('#lab-step'), play = $('#lab-play');
  const image = plane(size);
  const window3 = index => {
    const row = Math.floor(index / span), col = index % span;
    return weights.map((_, i) => (row + Math.floor(i / 3)) * size + col + i % 3);
  };
  const sums = Array.from({ length: last + 1 }, (_, i) => window3(i).reduce((sum, at, k) => sum + image[at] * weights[k], 0));
  const cells = weights.map(weight => {
    const cell = el('span', '', '0');
    cell.append(el('small', '', '×' + String(weight).replace('-', '−')));
    $('#lab-cells').append(cell);
    return cell.firstChild;
  });
  const rest = sums.indexOf(Math.max(...sums)); // 윤곽이 가장 뚜렷한 칸에서 멈춥니다.
  let index = rest, filled = last, layout = 'array', timer, playing = false;

  const mix = (from, to, t) => 'rgb(' + from.map((c, i) => Math.round(c + (to[i] - c) * t)).join() + ')';
  function surface(canvas) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr);
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [ctx, width, height];
  }
  function grid(canvas, count, color) {
    const [ctx, width] = surface(canvas);
    const cell = width / count;
    for (let i = 0; i < count * count; i++) {
      ctx.fillStyle = color(i);
      ctx.fillRect(i % count * cell + .5, Math.floor(i / count) * cell + .5, cell - 1, cell - 1);
    }
    return [ctx, cell];
  }
  function frameAt(ctx, x, y, width) {
    ctx.strokeStyle = '#f4c78f';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, width);
  }
  function drawStrip(touched) {
    const [ctx, width, height] = surface(strip);
    const total = layout === 'array' ? size * size : sums.length * 9;
    const count = layout === 'array' ? (width < 700 ? size * 6 : total) : (width < 700 ? 117 : 396);
    const first = layout === 'array'
      ? Math.max(0, Math.min(total - count, Math.floor(touched[0] / size - 1) * size))
      : Math.floor(index * 9 / count) * count;
    const bar = width / count;
    for (let i = 0; i < count; i++) {
      const at = first + i;
      if (at >= total) break;
      const value = layout === 'array' ? image[at] : image[window3(Math.floor(at / 9))[at % 9]];
      const lit = layout === 'array' ? touched.includes(at) : Math.floor(at / 9) === index;
      ctx.fillStyle = lit ? mix([196, 132, 62], [255, 236, 206], value / 9) : mix([22, 48, 88], [134, 184, 240], value / 9);
      ctx.fillRect(i * bar, lit ? 0 : 14, Math.max(1, bar - (bar > 2.4 ? 1 : .35)), lit ? height : height - 28);
    }
  }
  function draw() {
    const touched = window3(index);
    const [ctx, cell] = grid(input, size, i => mix([13, 35, 70], [232, 243, 255], image[i] / 9));
    frameAt(ctx, touched[0] % size * cell, Math.floor(touched[0] / size) * cell, cell * 3);
    const [out, wide] = grid(output, span, i => i > filled ? '#0a1c3a' : mix([13, 35, 70], [146, 205, 255], Math.min(1, Math.max(0, sums[i]) / 34)));
    frameAt(out, index % span * wide, Math.floor(index / span) * wide, wide);
    touched.forEach((at, i) => { cells[i].data = image[at]; });
    $('#lab-sum').textContent = String(sums[index]).replace('-', '−');
    step.value = index;
    step.setAttribute('aria-valuetext', `${Math.floor(index / span) + 1}행 ${index % span + 1}열, 합 ${sums[index]}`);
    step.style.setProperty('--at', index / last * 100 + '%');
    drawStrip(touched);
  }
  function state(active) {
    playing = active;
    play.setAttribute('aria-label', active ? '멈춤' : '처음부터 재생');
    $('use', play).setAttribute('href', active ? '#pause' : '#replay');
  }
  function stop() {
    cancelAnimationFrame(timer);
    state(false);
  }
  function moveTo(next) {
    stop();
    index = next;
    filled = last;
    draw();
  }
  function start() {
    stop();
    state(true);
    const begin = performance.now();
    (function tick(now) {
      index = filled = Math.min(last, Math.floor(Math.max(0, now - begin) / 24));
      draw();
      if (index < last) timer = requestAnimationFrame(tick);
      else moveTo(rest);
    })(begin);
  }
  function setLayout(next) {
    layout = next;
    $$('.switch button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.layout === next)));
    $('#lab-note').textContent = next === 'array'
      ? '이미지는 메모리에 한 줄씩 이어져 있어서, 창 하나를 계산하려면 떨어진 세 곳을 읽어야 합니다.'
      : `창마다 필요한 값 9개를 미리 나란히 옮겨 두면, 한 곳에서 이어서 읽을 수 있습니다. 대신 저장할 값이 ${size * size}개에서 ${(sums.length * 9).toLocaleString('en-US')}개로 늘어납니다. 아래는 그 일부입니다.`;
    draw();
  }
  step.max = last;
  step.addEventListener('input', () => moveTo(Number(step.value)));
  play.addEventListener('click', () => playing ? stop() : start());
  $$('.switch button').forEach(btn => btn.addEventListener('click', () => setLayout(btn.dataset.layout)));
  const point = event => {
    const box = input.getBoundingClientRect();
    const place = (value, length) => Math.min(span - 1, Math.max(0, Math.floor(value / length * size) - 1));
    moveTo(place(event.clientY - box.top, box.height) * span + place(event.clientX - box.left, box.width));
  };
  // 손가락은 탭하거나 가로로 끌 때만 반응합니다. 세로 움직임은 화면 스크롤입니다.
  let touch;
  input.addEventListener('pointerdown', event => {
    touch = event.pointerType === 'touch' ? { x: event.clientX, y: event.clientY, dragging: false } : null;
    if (!touch) point(event);
  });
  input.addEventListener('pointermove', event => {
    if (touch && !touch.dragging) {
      const across = Math.abs(event.clientX - touch.x);
      if (across < 8 || across < Math.abs(event.clientY - touch.y)) return;
      touch.dragging = true;
    }
    point(event);
  });
  input.addEventListener('click', point);
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe($('.lab-stage'));
  setLayout('array');
  onView($('.lab-stage'), () => motion && start(), .5);
  return { finish: () => playing && moveTo(rest) };
}

// 위에서 내려다본 비행기를 그린 뒤 칸마다 밝기를 0–9로 읽습니다.
function plane(size) {
  const scale = 8;
  const canvas = el('canvas');
  canvas.width = canvas.height = size * scale;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(10, 10, 1.35, 8.6, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fill(new Path2D('M10 6L19 12.200V14.200L10 11.800L1 14.200V12.200ZM10 14.500L14 17V18.400L10 17.400L6 18.400V17Z'));
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return Array.from({ length: size * size }, (_, i) => {
    let sum = 0;
    for (let y = 0; y < scale; y++) for (let x = 0; x < scale; x++) {
      sum += data[((Math.floor(i / size) * scale + y) * canvas.width + i % size * scale + x) * 4 + 3];
    }
    return Math.round(sum / scale / scale / 255 * 9);
  });
}

// 성장 기록의 점들을 이어 상승 경로를 그립니다. 좁은 화면에서는 점이 세로로 놓여 직선이 됩니다.
const route = { length: 0, stops: [] };
function drawAscent() {
  const box = $('#path').getBoundingClientRect();
  const steps = $$('.step');
  const points = steps.map(item => {
    const rect = item.getBoundingClientRect();
    return [rect.left - box.left + 6.5, rect.top - box.top + (getComputedStyle(item, '::before').position === 'absolute' ? 13.5 : 6.5)];
  });
  if (!points.length) return;
  const climbing = points.length > 1 && points[1][0] > points[0][0] + 20;
  const tip = points[points.length - 1];
  if (climbing) {
    points.unshift([-box.left - 20, points[0][1] + 64]);
    points.push([innerWidth - box.left + 40, tip[1] - 96]);
  } else points.push([tip[0], box.height]);
  let d = 'M' + points[0];
  for (let i = 0; i < points.length - 1; i++) {
    const [before, from, to, after] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
    d += 'C' + [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6, to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6, ...to].map(n => n.toFixed(1)).join(' ');
  }
  const line = $('.route');
  line.setAttribute('d', d);
  $('.flown').setAttribute('d', d);
  route.length = line.getTotalLength();
  const samples = Array.from({ length: 201 }, (_, i) => line.getPointAtLength(route.length * i / 200));
  route.stops = points.slice(climbing ? 1 : 0, climbing ? -1 : points.length - 1).map(([x, y]) => {
    const gaps = samples.map(sample => Math.hypot(sample.x - x, sample.y - y));
    return gaps.indexOf(Math.min(...gaps)) / 200;
  });
}

function flyTo(share) {
  if (!route.length) return;
  const line = $('.route');
  const here = line.getPointAtLength(route.length * share);
  const back = line.getPointAtLength(Math.max(0, route.length * share - 2));
  const angle = share ? Math.atan2(here.y - back.y, here.x - back.x) * 180 / Math.PI : 0;
  $('.flown').style.strokeDashoffset = 1 - share;
  $('.craft').setAttribute('transform', `translate(${here.x} ${here.y}) rotate(${angle})`);
  $$('.step').forEach((item, i) => item.classList.toggle('passed', share >= route.stops[i] - .005));
}

// Repaint the fixed star field only on resize. Scrolling moves the layer as a whole.
function drawStars() {
  const canvas = $('#stars');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  let seed = 29;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const count = Math.min(720, width * height / 3300);
  for (let i = 0; i < count; i++) {
    const x = random() * width;
    const y = random() * height;
    const size = .26 + Math.pow(random(), 4) * .95;
    ctx.fillStyle = 'rgba(207,227,255,' + (.21 + random() * .56) + ')';
    ctx.shadowColor = '#86c2ff';
    ctx.shadowBlur = size > .9 ? 5 : 0;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, 2 * Math.PI);
    ctx.fill();
  }
}
function moveDrop() {
  const anchor = $('a[aria-current]', nav);
  drop.classList.toggle('on', Boolean(anchor));
  if (!anchor) return;
  drop.style.setProperty('--x', anchor.offsetLeft + 'px');
  drop.style.setProperty('--w', anchor.offsetWidth + 'px');
}

// 유리 굴절. 볼록한 가장자리를 가진 유리판의 표면 기울기를 구하고, 스넬의 법칙(굴절률 1.5)으로
// 빛이 옆으로 밀리는 거리를 계산해 변위 맵으로 만듭니다. 빨강·초록·파랑을 조금씩 다르게 밀어 색 분산을 냅니다.
function refraction(width, height, radius) {
  const bezel = Math.min(22, Math.min(width, height) / 2);
  const thickness = bezel * 1.25, base = bezel * .5;
  const shift = Array.from({ length: 129 }, (_, i) => {
    const t = Math.max(i / 128, .004), inner = (1 - t) ** 4;
    const surface = (1 - inner) ** .25;
    const slope = (1 - t) ** 3 * (1 - inner) ** -.75 * thickness / bezel;
    const incoming = Math.atan(slope);
    return (surface * thickness + base) * Math.tan(incoming - Math.asin(Math.sin(incoming) / 1.5));
  });
  const most = Math.max(...shift);
  const canvas = el('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const map = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const px = x + .5 - width / 2, py = y + .5 - height / 2;
    const qx = Math.abs(px) - (width / 2 - radius), qy = Math.abs(py) - (height / 2 - radius);
    const corner = qx > 0 && qy > 0, length = corner ? Math.hypot(qx, qy) : Math.max(qx, qy);
    const depth = (radius - length) / bezel;
    let dx = 0, dy = 0;
    if (depth < 1) {
      const push = shift[Math.round(Math.max(0, depth) * 128)] / most;
      if (corner) { dx = -Math.sign(px) * qx / length * push; dy = -Math.sign(py) * qy / length * push; }
      else if (qx > qy) dx = -Math.sign(px) * push;
      else dy = -Math.sign(py) * push;
    }
    const at = (y * width + x) * 4;
    map.data[at] = 128 + dx * 127;
    map.data[at + 1] = 128 + dy * 127;
    map.data[at + 2] = 128;
    map.data[at + 3] = 255;
  }
  ctx.putImageData(map, 0, 0);
  return { url: canvas.toDataURL(), scale: most * 2 };
}

function setupGlass() {
  const agent = navigator.userAgentData;
  const chromium = agent ? agent.brands.some(item => item.brand === 'Chromium') : /Chrome\//.test(navigator.userAgent);
  if (!chromium || !('ResizeObserver' in window)) return;
  const channel = (name, scale, row) => {
    const rows = [0, 1, 2].map(i => [0, 1, 2, 3, 4].map(j => Number(i === row && j === row)).join(' '));
    return `<feDisplacementMap in="soft" in2="map" scale="${scale.toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values="${rows.join(' ')} 0 0 0 1 0" result="${name}"/>`;
  };
  const sizes = new WeakMap();
  let made = 0;
  const watcher = new ResizeObserver(entries => entries.forEach(({ target }) => {
    const width = target.offsetWidth, height = target.offsetHeight, size = width + 'x' + height;
    if (!width || sizes.get(target) === size) return;
    sizes.set(target, size);
    const corner = Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0, width / 2, height / 2);
    const { url, scale } = refraction(width, height, corner);
    $('#' + (target.dataset.lens || 'lens-none'))?.remove();
    const id = target.dataset.lens = 'lens-' + made++;
    $('#lenses').insertAdjacentHTML('beforeend', `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" color-interpolation-filters="sRGB">
      <feImage href="${url}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="map"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="soft"/>
      ${channel('r', scale * .88, 0)}${channel('g', scale, 1)}${channel('b', scale * 1.12, 2)}
      <feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>`);
    target.style.setProperty('--lens', `url(#${id})`);
  }));
  $$('.glass').forEach(item => watcher.observe(item));
  // 상세 창에서 나중에 만들어지는 유리 버튼도 함께 처리합니다.
  new MutationObserver(() => {
    $$('.glass:not([data-lens])', panel).forEach(item => watcher.observe(item));
    const live = new Set($$('[data-lens]').map(item => item.dataset.lens));
    $$('#lenses filter').forEach(filter => live.has(filter.id) || filter.remove());
  }).observe(panel, { childList: true, subtree: true });
}

// 유리 테두리의 반사광은 커서가 있는 쪽을 향합니다.
let glare;
addEventListener('pointermove', event => {
  if (!motion || glare || event.pointerType === 'touch') return;
  glare = requestAnimationFrame(() => {
    glare = null;
    root.style.setProperty('--light', (Math.atan2(event.clientY - innerHeight / 2, event.clientX - innerWidth / 2) * 180 / Math.PI + 90).toFixed(1) + 'deg');
  });
}, { passive: true });

const clamp = value => Math.min(1, Math.max(0, value));
function requestPaint() {
  if (!frame) frame = requestAnimationFrame(paint);
}

function paint() {
  frame = null;
  const screen = innerHeight;
  const progress = clamp(scrollY / Math.max(1, root.scrollHeight - screen));
  const rects = scenes.map(section => section.getBoundingClientRect());
  let current = 'home';
  header.classList.toggle('scrolled', scrollY > 30);
  root.style.setProperty('--page', progress.toFixed(4));
  for (const [i, section] of scenes.entries()) {
    const bounds = rects[i];
    if (bounds.top < screen * .38) current = section.id;
    if (bounds.bottom < -screen || bounds.top > screen * 2) continue;
    const travel = motion ? clamp((screen - bounds.top) / (screen + bounds.height)) : .66;
    section.style.setProperty('--travel', travel.toFixed(4));
  }
  if (progress >= .998) current = 'contact';
  if (activeSection !== current) {
    activeSection = current;
    for (const anchor of navigation) {
      if (anchor.hash === '#' + current) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
    }
    moveDrop();
  }
  const t = motion ? clamp(-rects[0].top / rects[0].height) : 0;
  globe.parentElement.style.opacity = 1 - clamp((t - .25) / .6);
  globe.parentElement.style.scale = 1 + .42 * t;
  const glassLine = header.getBoundingClientRect().bottom;
  const overPaper = $$('.fig-radu,.fig-ocr', $('#work')).some(item => {
    const bounds = item.getBoundingClientRect();
    return bounds.top < glassLine && bounds.bottom > 0;
  });
  header.style.setProperty('--dim', overPaper ? .42 : rects[0].bottom > screen * .3 ? .52 : .92);
  const climb = $('.ascent').getBoundingClientRect();
  flyTo(motion ? clamp((screen * .82 - climb.top) / (climb.height + screen * .22)) : 1);
}

renderProfile();
setupArchive();
setupMotion();
lab = setupLab();
drawStars();
drawAscent();
setupGlass();
requestPaint();
addEventListener('scroll', requestPaint, { passive: true });
addEventListener('resize', () => { drawStars(); drawAscent(); requestPaint(); });
const settle = () => { drawAscent(); moveDrop(); requestPaint(); };
addEventListener('load', settle);
document.fonts?.ready.then(settle);
