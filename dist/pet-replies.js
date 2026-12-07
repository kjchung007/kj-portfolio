const featured = [
  ['croc-on-tree', 'Browse Sabah vacancies by district and see how to apply.'],
  ['look', 'A mobile app in development that scans receipts and tracks who owes whom.'],
  ['lofee', 'A lo-fi music studio with a track editor and WAV export.']
];

export function portfolioOverview(question) {
  const phrase = question.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim()
    .replace(/^(?:(?:can|could|would) you |please )+/, '').replace(/\s+please[?!.]*$/, '');
  const intro = /^(?:hi|hello)[!.]?\s+(?:who|tell|introduce)\b/.test(phrase) ? phrase.replace(/^\S+\s+/, '') : phrase;
  if (/^(?:who (?:is|are) (?:chung )?(?:kai jian|kj|you)|(?:tell me (?:a bit )?about|introduce) (?:chung )?(?:kai jian|kj|yourself)|(?:show me |give me |what is )?(?:an |a short |his |your |kj(?:'s)? |kai jian's )?(?:intro(?:duction)?|bio(?:graphy)?|r[eé]sum[eé]|cv)|about (?:chung )?(?:kai jian|kj))(?:[?!.]|$|\s+(?:and\b|to\b|of\b|about\b))/.test(intro)
      || /^(?:siapa|kenalkan|ceritakan tentang) (?:kai jian|kj)[?!. ]*$/.test(phrase) || /^(?:介绍一下|介绍|谁是)\s*(?:kai jian|kj)[？?。！! ]*$/.test(phrase)) return 'intro';
  if (/^(?:(?:what|which) (?:projects|apps) (?:did|has|does) (?:he|(?:chung )?kai jian|kj) (?:build|built|make|made|work on)|what (?:did|has) (?:he|(?:chung )?kai jian|kj) (?:build|built|make|made)|(?:(?:what are|show me|list|tell me about) )?(?:(?:some of )?(?:his|your|kj's|kai jian's) )?(?:projects|apps|portfolio))(?:[?!.]|$)/.test(phrase)
      || /^(?:projek(?:-projek)? (?:kai jian|kj)|(?:apa|senaraikan) projek (?:kai jian|kj))[?!. ]*$/.test(phrase) || /^(?:看看|介绍|有哪些)?\s*(?:kai jian|kj)\s*(?:的)?(?:项目|作品)[？?。！! ]*$/.test(phrase)) return 'projects';
  return null;
}

function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function action(label, id, className = 'classic') {
  const button = node('button', label, className);
  button.type = 'button';
  button.dataset.open = id;
  return button;
}

export function showReplyAction(actions, projects, id) {
  const labels = {contact:'Open Contact', about:'Open About Me', resume:'View résumé'};
  const project = projects.get(id);
  const label = Object.hasOwn(labels, id) ? labels[id] : project && 'Open ' + project.name;
  if (!label) return;
  actions.replaceChildren(action(label, id));
  actions.hidden = false;
}

export function showPortfolioOverview(details, actions, projects, kind, question) {
  const intro = kind === 'intro';
  const malay = /^(?:siapa|kenalkan|ceritakan|projek|apa projek|senaraikan)/i.test(question);
  const chinese = /[\u3400-\u9fff]/.test(question);
  const heading = chinese ? '精选项目' : malay ? 'Projek pilihan' : 'Selected projects';
  const introHeading = chinese ? '关于 Kai Jian' : malay ? 'Tentang Kai Jian' : 'About Kai Jian';
  const resumeLabel = chinese ? '查看简历' : malay ? 'Lihat résumé' : 'View his résumé';
  const projectsLabel = chinese ? '查看全部项目' : malay ? 'Lihat semua projek' : 'View all projects';
  const bio = chinese ? [
    '来自沙巴山打根，在马来西亚砂拉越大学（UNIMAS）修读计算机科学，专攻网络计算。',
    '开发网页及手机应用。'
  ] : malay ? [
    'Berasal dari Sandakan, Sabah, dan belajar Sains Komputer dalam pengkhususan Pengkomputeran Rangkaian di UNIMAS.',
    'Membina aplikasi web dan mudah alih.'
  ] : [
    'From Sandakan, Sabah. Studied Computer Science at UNIMAS in Kuching, specialising in Network Computing.',
    'Builds web and mobile apps.'
  ];
  const cards = node('ul', '', 'pet-project-list');
  for (const [id, description] of featured) {
    const project = projects.get(id);
    if (!project) continue;
    const item = node('li');
    const button = action('', id, 'pet-project-card');
    const logo = node('img');
    logo.src = 'assets/' + project.icon;
    logo.alt = '';
    logo.width = 25;
    logo.height = 25;
    const copy = node('span');
    copy.append(node('strong', project.name), node('span', description));
    button.append(logo, copy);
    item.append(button);
    cards.append(item);
  }

  const content = [];
  if (intro) {
    const list = node('ul', '', 'pet-answer-list');
    for (const line of bio) list.append(node('li', line));
    content.push(node('h3', introHeading), list);
  }
  actions.replaceChildren();
  if (intro) actions.append(action(resumeLabel, 'resume'));
  actions.append(action(projectsLabel, 'projects'));
  details.replaceChildren(...content, node('h3', heading), cards);
  details.hidden = false;
  actions.hidden = false;
}

export function splitAnswer(answer) {
  const lines = answer.split(/\r?\n/);
  const bullets = lines.filter(line => /^\s*[-•]\s+/.test(line));
  if (!bullets.length) return {summary:answer};
  return {
    summary:lines.filter(line => !/^\s*[-•]\s+/.test(line)).join('\n').trim(),
    bullets:bullets.map(line => line.replace(/^\s*[-•]\s+/, ''))
  };
}

export function showAnswerBullets(details, bullets) {
  const list = node('ul', '', 'pet-answer-list');
  for (const line of bullets) list.append(node('li', line));
  details.replaceChildren(list);
  details.hidden = false;
}
