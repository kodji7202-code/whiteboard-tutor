(function() {
  'use strict';
  const $ = id => document.getElementById(id);
  const native = (action, payload = {}) => {
    if (window.ChalkNative) window.ChalkNative.send(JSON.stringify({action, ...payload}));
    else if (action === 'settings') toast('Key storage and live lessons are available in the Android app.');
    else if (action === 'listen') toast('Open the Android app to use device speech, or type your question.');
    else if (action === 'speak') toast('Read-aloud uses Android device voices in the installed app.');
  };
  const safeRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { toast('Device storage is full. This lesson was not saved.'); } };
  let screen = 'home', lesson = null, source = 'demo', mode = 'demo';
  let language = safeRead('chalk.language', 'auto');
  let config = {hasKey:false, requests:0, limit:20}, speaking = false;
  let history = safeRead('chalk.history', []);
  if (!Array.isArray(history)) history = [];
  history = history.filter(item => item && item.lesson && Array.isArray(item.lesson.steps)).slice(0, 10);
  let run = 0, paused = false, finished = false, speed = 1, request = null, timer;
  let pages = [], pageIndex = 0, askingFollowup = false, resizeTimer, reflowSnapshot = null;
  const symbols = Array.from;
  function toast(message) { $('toast').textContent = message; $('toast').classList.remove('hidden'); clearTimeout(timer); timer = setTimeout(() => $('toast').classList.add('hidden'), 6500); }
  function show(target) {
    if (request) { toast('Your tutor is preparing a lesson. Please wait.'); return; }
    if (target !== 'lesson') { ++run; stopSpeech(); }
    screen = target;
    document.body.classList.toggle('teaching', target === 'lesson');
    document.querySelectorAll('.screen').forEach(node => node.classList.toggle('active', node.id === target));
    ['Home','Library','Settings'].forEach(name => $('nav' + name).classList.toggle('active', target === name.toLowerCase() || (name === 'Home' && target === 'lesson')));
    $('composerArea').classList.toggle('hidden', target !== 'home' && !(target === 'lesson' && askingFollowup));
    $('contextHint').classList.toggle('hidden', target !== 'lesson');
    updateConfig();
    if (target === 'library') renderHistory();
    if (target === 'lesson' && lesson) rebuildPages();
    (target === 'lesson' ? $('lessonScroll') : $(target)).scrollTop = 0;
  }
  function updateConfig() {
    document.body.classList.toggle('native-composer', Boolean(config.nativeComposer));
    if (!config.hasKey && mode === 'live') mode = 'demo';
    $('modeBadge').replaceChildren(); const dot = document.createElement('i'); $('modeBadge').append(dot, document.createTextNode(mode === 'demo' ? 'Free demo' : 'Live AI'));
    $('demoMode').classList.toggle('selected', mode === 'demo'); $('liveMode').classList.toggle('selected', mode === 'live');
    $('connectionText').textContent = config.hasKey ? 'Key connected on this device. Live AI uses your OpenAI credits.' : 'Demo lessons never call an API. Add a key for your own questions.';
    $('usage').textContent = `${config.requests} / ${config.limit}`;
    $('composerCaption').textContent = mode === 'demo' ? 'Free demo · choose a topic above, or connect Live AI.' : 'Live AI · one question, one request · device voice is separate.';
    $('question').placeholder = screen === 'lesson' ? 'Ask a follow-up question…' : 'What are you curious about?';
    syncComposer();
  }
  function syncComposer() {
    if (config.nativeComposer) native('composer', {visible:screen === 'home' || (screen === 'lesson' && askingFollowup), screen, language, busy:Boolean(request), placeholder:$('question').placeholder, caption:$('composerCaption').textContent});
  }
  function clearQuestion() {
    $('question').value = '';
    if (config.nativeComposer) native('clearQuestion');
  }
  function validLesson(value) {
    if (!value || typeof value.title !== 'string' || typeof value.summary !== 'string' || typeof value.language !== 'string' || !Array.isArray(value.steps) || value.steps.length < 1 || value.steps.length > 8 || !value.quiz || typeof value.quiz.question !== 'string' || typeof value.quiz.answer !== 'string') return false;
    return value.steps.every(s => s && ['title','body','equation'].every(k => typeof s[k] === 'string') && s.diagram && ['none','triangle','flow','cycle'].includes(s.diagram.kind) && Array.isArray(s.diagram.labels) && s.diagram.labels.length <= 4 && s.diagram.labels.every(x => typeof x === 'string' && x.length <= 70) && (s.diagram.kind === 'none' || s.diagram.labels.length >= 2) && (s.diagram.kind !== 'triangle' || s.diagram.labels.length === 3));
  }
  function openLesson(value, origin, remember = true) {
    if (!validLesson(value)) { toast('This lesson could not be read. Please choose another.'); return; }
    lesson = value; source = origin;
    pages = []; pageIndex = 0; askingFollowup = false; reflowSnapshot = null;
    $('followupButton').textContent = 'Ask a question';
    $('lessonTitle').textContent = value.title; $('lessonSummary').textContent = value.summary;
    $('lessonSource').textContent = origin === 'demo' ? 'CURATED DEMO' : 'AI LESSON';
    $('quizQuestion').textContent = value.quiz.question; $('quizAnswer').textContent = value.quiz.answer;
    $('quizAnswer').classList.add('hidden'); $('quiz').classList.add('hidden');
    if (remember) {
      const content = JSON.stringify(value);
      history = [{lesson:value, source:origin, date:new Date().toISOString()}, ...history.filter(item => item.source !== origin || JSON.stringify(item.lesson) !== content)].slice(0,10);
      save('chalk.history', history);
    }
    show('lesson');
  }
  function demo(id) {
    const lang = language === 'ro' || (language === 'auto' && /^ro\b/i.test(navigator.language)) ? 'ro' : 'en';
    if (!['auto','en','ro'].includes(language)) toast('This curated demo is in English. Live AI can use your selected language.');
    openLesson(window.ChalkLessons[lang][id], 'demo');
  }
  function updateSpeechButton() {
    $('readButton').textContent = speaking ? 'Stop reading' : 'Read aloud';
    $('readButton').disabled = Boolean(pages[pageIndex]?.blocked) && !speaking;
  }
  function stopSpeech() { if (speaking) native('stopSpeech'); speaking = false; updateSpeechButton(); }
  async function tick(ms, ticket) {
    let elapsed = 0;
    while (elapsed < ms || paused) {
      await new Promise(resolve => setTimeout(resolve, 22));
      if (ticket !== run) return false;
      if (!paused) elapsed += 22 * speed;
    }
    return ticket === run;
  }
  async function write(node, text, ticket, start = 0) {
    if (ticket !== run) return false;
    const chars = symbols(text); node.textContent = chars.slice(0,start).join('');
    for (let i = start; i < chars.length; i++) {
      if (!(await tick(window.ChalkPresentation.writingDelay(chars[i]), ticket))) return false;
      node.textContent += chars[i];
    }
    return ticket === run;
  }
  function svgElement(tag, attrs = {}, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function diagramView(diagram) {
    if (diagram.kind === 'none') return null;
    const svg = svgElement('svg', {viewBox:'0 0 300 190', role:'img', 'aria-label':diagram.labels.join(' → ')});
    // Measure labels in the live SVG so wrapping uses the actual font, not character counts.
    $('boardDiagram').append(svg);
    const path = (d, cls = '') => svg.append(svgElement('path',{d, class:cls}));
    const label = (x,y,text) => {
      const t = svgElement('text',{x,y,'text-anchor':'middle'});
      const words = text.split(' '); let line = '', lines = [];
      words.forEach(word => { if ((line + ' ' + word).length > 18 && line) { lines.push(line); line = word; } else line += (line ? ' ' : '') + word; });
      if (line) lines.push(line);
      lines.forEach((part,i) => t.append(svgElement('tspan',{x,dy:i === 0 ? (lines.length > 1 ? -4 : 0) : 24}, part)));
      svg.append(t);
    };
    if (diagram.kind === 'triangle') {
      path('M65 143 L65 23 L246 143 Z M65 126 L82 126 L82 143');
      label(32,85,diagram.labels[0]); label(155,174,diagram.labels[1]); label(183,64,diagram.labels[2]);
    } else {
      const n = diagram.labels.length;
      const nodes = diagram.labels.map(text => {
        const node = svgElement('text',{'text-anchor':'middle','dominant-baseline':'middle'}); svg.append(node);
        const lines = window.ChalkPresentation.wrapLabel(text, part => {
          node.textContent = part;
          return typeof node.getComputedTextLength === 'function' ? node.getComputedTextLength() : symbols(part).length * 14;
        },136);
        node.replaceChildren();
        return {node,lines};
      });
      const height = Math.max(64,...nodes.map(item => item.lines.length * 30 + 24));
      const top = 16 + height / 2, bottom = top + height + 54;
      // A 24-unit gutter keeps captions above 16 CSS px even on a 320px phone.
      const points = n === 2 ? [[96,top],[280,top]] : n === 3 ? [[96,top],[280,top],[188,bottom]] : [[96,top],[280,top],[280,bottom],[96,bottom]];
      for (let i = 0; i < n - (diagram.kind === 'cycle' ? 0 : 1); i++) {
        const from = points[i], to = points[(i + 1) % n], dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx,dy), ux = dx/length, uy = dy/length;
        const edge = Math.min(80 / Math.abs(ux),height / 2 / Math.abs(uy));
        const x1 = from[0] + ux*(edge+4), y1 = from[1] + uy*(edge+4), x2 = to[0] - ux*(edge+8), y2 = to[1] - uy*(edge+8);
        path(`M${x1} ${y1} L${x2} ${y2} M${x2 - ux*7 - uy*4} ${y2 - uy*7 + ux*4} L${x2} ${y2} L${x2 - ux*7 + uy*4} ${y2 - uy*7 - ux*4}`, 'arrow');
      }
      points.forEach(([x,y],i) => {
        const {node,lines} = nodes[i];
        svg.append(svgElement('rect',{x:x-80,y:y-height/2,width:160,height,rx:10}));
        lines.forEach((part,line) => node.append(svgElement('tspan',{x,y:y + (line - (lines.length-1)/2) * 30},part)));
        svg.append(node);
      });
    }
    return svg;
  }
  async function draw(svg, ticket, resume = false) {
    if (ticket !== run) return;
    const paths = [...svg.querySelectorAll('path,rect')]; const labels = [...svg.querySelectorAll('text')];
    paths.forEach(path => { if (!resume || !path.style.strokeDasharray) { const size = path.getTotalLength(); path.style.strokeDasharray = size; path.style.strokeDashoffset = size; } });
    labels.forEach(label => { if (!resume || !label.style.opacity) label.style.opacity = '0'; });
    for (const path of paths) {
      const length = path.getTotalLength();
      const start = 1 - parseFloat(path.style.strokeDashoffset) / (length || 1);
      for (let part = start; part < 1; part += .12) { if (!(await tick(20,ticket))) return; path.style.strokeDashoffset = length * (1-part); }
      path.style.strokeDashoffset = '0';
    }
    for (const label of labels) { if (label.style.opacity === '1') continue; if (!(await tick(90,ticket))) return; label.style.opacity = '1'; }
  }
  function paintPage(page, complete) {
    $('boardHeading').textContent = complete ? page.title : '';
    $('boardBody').textContent = complete ? page.body : '';
    $('boardEquation').textContent = complete ? page.equation : '';
    $('boardBody').classList.toggle('hidden', !page.body);
    $('boardEquation').classList.toggle('hidden', !page.equation);
    $('boardDiagram').classList.toggle('hidden', !page.diagram);
    $('boardDiagram').replaceChildren();
    if (complete && page.diagram) mountDiagram(page.diagram);
  }
  function mountDiagram(diagram, existing) {
    const svg = existing || diagramView(diagram); $('boardDiagram').append(svg);
    // Include every label in the scene bounds rather than clipping longer captions.
    if (typeof svg.getBBox === 'function') {
      const b = svg.getBBox();
      if (b.width && b.height) svg.setAttribute('viewBox',`${b.x - 12} ${b.y - 12} ${b.width + 24} ${b.height + 24}`);
    }
    return svg;
  }
  function rebuildPages() {
    if (screen !== 'lesson' || !lesson) return;
    const anchor = pages[pageIndex], board = $('boardContent');
    const previous = reflowSnapshot?.page.key === anchor?.key ? reflowSnapshot : null;
    let snapshot = anchor && !anchor.blocked ? {page:anchor,paused,finished,
      heading:Math.max(previous?.heading || 0,symbols($('boardHeading').textContent).length),
      bodyEnd:Math.max(previous?.bodyEnd || 0,anchor.start + symbols($('boardBody').textContent).length),
      equationEnd:Math.max(previous?.equationEnd || 0,anchor.start + symbols($('boardEquation').textContent).length),
      completedEnd:Math.max(previous?.completedEnd || 0,finished ? anchor.end : 0),
      diagram:$('boardDiagram').children[0] || previous?.diagram} : previous;
    if (snapshot) reflowSnapshot = snapshot;
    $('boardSpaceNotice').classList.add('hidden');
    const fits = board.clientHeight > 0 ? page => {
      paintPage(page,true);
      if (board.scrollHeight > board.clientHeight || board.scrollWidth > board.clientWidth) return false;
      if (page.diagram) {
        const svg = $('boardDiagram').querySelector('svg'), box = svg.getBoundingClientRect(), view = svg.viewBox.baseVal;
        const scale = Math.min(box.width / view.width,box.height / view.height);
        const label = svg.querySelector('text');
        return !label || scale * parseFloat(window.getComputedStyle(label).fontSize) >= 16;
      }
      return true;
    } : undefined;
    pages = window.ChalkPresentation.paginate(lesson,fits);
    pageIndex = window.ChalkPresentation.restore(pages,anchor);
    const page = pages[pageIndex];
    if (snapshot && snapshot.page.key !== page.key) snapshot = null;
    const count = (text,end) => Math.max(0,Math.min(symbols(text).length,end - page.start));
    const progress = snapshot ? {
      heading:Math.min(symbols(page.title).length,snapshot.heading),
      body:count(page.body,snapshot.bodyEnd),
      equation:count(page.equation,snapshot.equationEnd)
    } : {};
    const complete = Boolean(snapshot && page.end <= snapshot.completedEnd);
    renderStep({reflow:true,keepSpeech:Boolean(anchor && speaking),progress,complete,
      paused:Boolean(snapshot?.paused || (snapshot?.finished && !complete)),diagram:snapshot?.diagram});
  }
  function readyPage() {
    finished = true; paused = false;
    $('pen').classList.add('hidden'); $('pauseButton').disabled = true;
    $('writingState').textContent = '✓ Read at your pace. Continue when you are ready.';
    $('pauseButton').textContent = 'Your pace';
    $('nextButton').disabled = pageIndex === pages.length - 1;
    $('nextButton').textContent = pageIndex === pages.length - 1 ? 'Lesson complete' : pages[pageIndex].kind === 'quiz' && pages[pageIndex + 1].kind === 'answer' ? 'Reveal explanation →' : 'Next page →';
  }
  async function renderStep(options = {}) {
    if (!options.reflow) reflowSnapshot = null;
    if (!options.keepSpeech) stopSpeech();
    const ticket = ++run, page = pages[pageIndex];
    if (!page) return;
    paused = Boolean(options.paused); finished = false;
    $('pen').classList.toggle('hidden',paused); $('pauseButton').disabled = false;
    $('previousButton').disabled = pageIndex === 0;
    $('nextButton').disabled = false; $('nextButton').textContent = 'Show whole page';
    $('stepLabel').textContent = `PAGE ${pageIndex + 1} / ${pages.length}`;
    $('stepDots').replaceChildren();
    lesson.steps.forEach((_,i) => {
      const dot = document.createElement('button'); dot.setAttribute('aria-label', `Go to step ${i + 1}`);
      dot.classList.toggle('current',i === page.stepIndex);
      dot.addEventListener('click',() => { pageIndex = pages.findIndex(p => p.stepIndex === i && p.kind === 'body'); renderStep(); });
      $('stepDots').append(dot);
    });
    paintPage(page,false);
    $('boardSpaceNotice').classList.toggle('hidden',!page.blocked || $('boardContent').clientHeight < 32);
    updateSpeechButton();
    if (page.blocked) {
      $('pen').classList.add('hidden'); $('pauseButton').disabled = true; $('nextButton').disabled = pageIndex === pages.length - 1;
      $('nextButton').textContent = 'Skip this page →'; $('pauseButton').textContent = '';
      $('writingState').textContent = askingFollowup ? 'Needs room: close input or skip' : 'Needs room: use a taller view or skip';
      return;
    }
    $('boardContent').dir = /^(ar|he|fa|ur)(-|$)/.test(lesson.language) ? 'rtl' : 'auto';
    if (options.complete) { paintPage(page,true); readyPage(); return; }
    const progress = options.progress || {};
    $('boardHeading').textContent = symbols(page.title).slice(0,progress.heading || 0).join('');
    $('boardBody').textContent = symbols(page.body).slice(0,progress.body || 0).join('');
    $('boardEquation').textContent = symbols(page.equation).slice(0,progress.equation || 0).join('');
    if (page.diagram && options.diagram) mountDiagram(page.diagram,options.diagram);
    $('pauseButton').textContent = paused ? '▶ Resume writing' : 'Ⅱ Pause writing';
    $('writingState').textContent = paused ? 'Ⅱ Your board is paused' : '✎ Slowly, one idea at a time';
    if (!(await write($('boardHeading'),page.title,ticket,progress.heading || 0))) return;
    if (!(await write($('boardBody'),page.body,ticket,progress.body || 0))) return;
    if (!(await write($('boardEquation'),page.equation,ticket,progress.equation || 0))) return;
    if (ticket !== run) return;
    if (page.diagram) await draw(mountDiagram(page.diagram,options.diagram),ticket,Boolean(options.diagram));
    if (ticket === run) readyPage();
  }
  function renderHistory() {
    $('historyList').replaceChildren();
    if (!history.length) { const empty = document.createElement('p'); empty.className = 'empty-state'; empty.textContent = 'Your first aha moment is waiting. Try a lesson in Learn, then find it here.'; $('historyList').append(empty); return; }
    history.forEach(item => {
      const button = document.createElement('button'); button.className = 'history-item';
      const small = document.createElement('small'); small.textContent = `${item.source === 'demo' ? 'CURATED DEMO' : 'AI LESSON'} · ${new Date(item.date).toLocaleDateString()}`;
      const title = document.createElement('strong'); title.textContent = item.lesson.title;
      const p = document.createElement('p'); p.textContent = item.lesson.summary;
      button.append(small,title,p); button.addEventListener('click',() => openLesson(item.lesson,item.source,false)); $('historyList').append(button);
    });
  }
  function submit() {
    const question = $('question').value.trim();
    if (!question) { toast('Start with something you are curious about.'); return; }
    if (request) return;
    if (mode === 'demo') {
      const normalized = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      if (/pitag|pythag|triang|triungh|3.?4.?5/.test(normalized)) demo('pythagoras');
      else if (/photo|foto|plant|leaf|frunz/.test(normalized)) demo('photosynthesis');
      else if (/\b(?:water|circuitul apei|ciclul apei|apa|cloud(?:s|y)?|ploaie|rain(?:s|ing|fall|y)?)\b/.test(normalized)) demo('water');
      else { toast('Demo mode has three curated topics. Choose one, or connect your key in Settings for any question.'); return; }
      clearQuestion(); $('question').blur(); return;
    }
    if (!config.hasKey) { toast('Connect an OpenAI key in Settings first.'); return; }
    request = String(Date.now()); $('loading').classList.remove('hidden'); $('sendButton').disabled = true; $('question').blur(); stopSpeech();
    const context = screen === 'lesson' && lesson ? lesson.title + '\n' + lesson.steps.map(s => s.body + ' ' + s.equation).join('\n') : '';
    native('ask',{id:request,question,language,context:context.slice(0,2400)});
  }
  function receive(event) {
    switch (event.type) {
      case 'config': config = {...config,...event.data}; updateConfig(); break;
      case 'lesson':
        if (event.data.id !== request) return;
        request = null; $('loading').classList.add('hidden'); $('sendButton').disabled = false;
        if (!validLesson(event.data.lesson)) { toast('The tutor returned an unreadable lesson. Your question is still in the box.'); return; }
        clearQuestion(); openLesson(event.data.lesson,'ai'); break;
      case 'lessonError':
        if (event.data.id !== request) return;
        request = null; $('loading').classList.add('hidden'); $('sendButton').disabled = false; toast(event.data.message); break;
      case 'transcript': $('question').value = symbols(String(event.data)).slice(0,1200).join(''); if(config.nativeComposer) native('setQuestion',{text:$('question').value}); toast('Question captured. Review it, then tap ↑ to send.'); break;
      case 'speaking': speaking = Boolean(event.data); updateSpeechButton(); break;
      case 'error': case 'notice': toast(String(event.data)); break;
      default: break;
    }
    syncComposer();
  }
  const actions = {
    home:() => show('home'), library:() => show('library'), settings:() => { show('settings'); native('config'); },
    replay:() => renderStep(),
    pause:() => { if (finished) return; paused = !paused; $('pauseButton').textContent = paused ? '▶ Resume writing' : 'Ⅱ Pause writing'; $('writingState').textContent = paused ? 'Ⅱ Your board is paused' : '✎ Tutor is writing'; $('pen').classList.toggle('hidden',paused); },
    speed:() => { speed = speed === 1 ? 1.5 : speed === 1.5 ? .5 : 1; $('speedButton').textContent = speed + '×'; },
    next:() => { if (pages[pageIndex].blocked) { if (pageIndex < pages.length - 1) { pageIndex++; renderStep(); } return; } if (!finished) { ++run; paintPage(pages[pageIndex],true); readyPage(); } else if (pageIndex < pages.length - 1) { pageIndex++; renderStep(); } },
    previous:() => { if (pageIndex > 0) { pageIndex--; renderStep(); } },
    followup:() => { askingFollowup = !askingFollowup; if (!paused && !finished && !pages[pageIndex].blocked) actions.pause(); $('followupButton').textContent = askingFollowup ? 'Close input' : 'Ask a question'; $('composerArea').classList.toggle('hidden',!askingFollowup); syncComposer(); rebuildPages(); },
    answer:() => { $('quizAnswer').classList.toggle('hidden'); },
    read:() => { if (!lesson) return; if (speaking) stopSpeech(); else { const p = pages[pageIndex]; native('speak',{text:`${p.title}. ${p.body} ${p.equation} ${p.diagram ? p.diagram.labels.join('. ') : ''}`.slice(0,3900),language:lesson.language}); } },
    voice:() => native('listen',{language}), connect:() => native('settings'),
    demoMode:() => { mode = 'demo'; updateConfig(); },
    liveMode:() => { if (!config.hasKey) { toast('Connect an OpenAI key below to enable Live AI.'); return; } mode = 'live'; updateConfig(); },
    clearHistory:() => { if (!history.length) { toast('No lessons to clear.'); return; } if (window.confirm('Delete saved lessons from this device? Your OpenAI key is not affected.')) { history=[]; save('chalk.history',history); renderHistory(); toast('Saved lessons cleared.'); } }
  };
  document.addEventListener('click',event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.demo) demo(button.dataset.demo);
    else if (actions[button.dataset.action]) actions[button.dataset.action]();
  });
  $('questionForm').addEventListener('submit',event => { event.preventDefault(); submit(); });
  $('question').addEventListener('keydown',event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit(); } });
  $('language').value = language;
  if (!$('language').value) { language = 'auto'; $('language').value = 'auto'; }
  $('language').addEventListener('change',() => { language = $('language').value; save('chalk.language',language); syncComposer(); toast('Language saved for your next lesson.'); });
  window.ChalkApp = {receive, closeInput:() => { if (screen === 'lesson' && askingFollowup) actions.followup(); }, navigate:target => { if (['home','library','settings'].includes(target)) actions[target](); }, submitNative:text => { $('question').value = String(text).slice(0,1200); submit(); syncComposer(); }, back:() => { if (request) { toast('Your tutor is preparing a lesson. Please wait.'); return; } if (screen !== 'home') show('home'); else native('exit'); }};
  function scheduleFit() { clearTimeout(resizeTimer); resizeTimer = setTimeout(rebuildPages,150); }
  if (window.addEventListener) window.addEventListener('resize',scheduleFit);
  if (window.ResizeObserver) new window.ResizeObserver(scheduleFit).observe($('boardContent'));
  if (document.fonts) document.fonts.ready.then(rebuildPages);
  updateConfig(); native('config');
})();
