const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const lessons = require('../app/src/main/assets/lessons.js');
const source = fs.readFileSync(path.join(__dirname, '../app/src/main/assets/app.js'), 'utf8');

// Exercise classroom events and persisted data without making a network request.
// Animation timers are held; these tests assert navigation/data, not rendering.
function classroom() {
  class Element {
    constructor(id) {
      this.id = id; this.value = ''; this.textContent = ''; this.children = []; this.style = {};
      const classes = new Set();
      this.classList = {
        add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name),
        toggle: (name, on = !classes.has(name)) => on ? classes.add(name) : classes.delete(name)
      };
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener() {}
    setAttribute() {}
    blur() {}
  }
  const elements = new Map(), storage = new Map(), events = new Map(), sent = [];
  const element = id => {
    if (!elements.has(id)) elements.set(id, new Element(id));
    return elements.get(id);
  };
  const document = {
    body: new Element('body'), getElementById: element,
    createElement: () => new Element(), createTextNode: text => ({textContent:text}),
    querySelectorAll: () => ['home', 'lesson', 'library', 'settings'].map(element),
    addEventListener: (name, handler) => events.set(name, handler)
  };
  const window = {ChalkLessons:lessons, ChalkPresentation:require('../app/src/main/assets/presentation.js'), ChalkNative:{send:json => sent.push(JSON.parse(json))}, confirm:() => true};
  vm.runInNewContext(source, {
    document, window, localStorage:{getItem:key => storage.get(key) ?? null, setItem:(key, value) => storage.set(key, value)},
    navigator:{language:'en-US'}, setTimeout:() => 0, clearTimeout:() => {}
  });
  const app = window.ChalkApp;
  const click = action => events.get('click')({target:{closest:() => ({dataset:{action}})}});
  const start = question => {
    app.receive({type:'config', data:{hasKey:true}});
    click('liveMode'); app.submitNative(question);
    return sent.findLast(message => message.action === 'ask');
  };
  const complete = (request, lesson) => app.receive({type:'lesson', data:{id:request.id, lesson}});
  return {app, element, sent, start, complete, click, history:() => JSON.parse(storage.get('chalk.history') || '[]')};
}

test('finishing the handwriting never skips a page; forward and back remain learner controlled', () => {
  const page = classroom();
  page.complete(page.start('Explain triangles'),lessons.en.pythagoras);
  const firstLabel = page.element('stepLabel').textContent;
  page.click('next');
  assert.equal(page.element('stepLabel').textContent,firstLabel);
  assert.equal(page.element('boardHeading').textContent,lessons.en.pythagoras.title);
  assert.equal(page.element('nextButton').textContent,'Next page →');
  page.click('next');
  assert.match(page.element('stepLabel').textContent,/PAGE 2 /);
  page.click('previous');
  assert.equal(page.element('stepLabel').textContent,firstLabel);
});
test('lesson boards hide question entry until explicitly requested, without removing native navigation', () => {
  const page = classroom();
  page.app.receive({type:'config',data:{nativeComposer:true,hasKey:true}});
  page.complete(page.start('Explain triangles'),lessons.en.pythagoras);
  assert.equal(page.sent.findLast(message => message.action === 'composer').visible,false);
  page.click('followup');
  assert.equal(page.sent.findLast(message => message.action === 'composer').visible,true);
  page.app.back();
  assert.equal(page.sent.findLast(message => message.action === 'composer').visible,true);
});
test('native Close recovers question input without a reachable WebView control and keeps the draft', () => {
  const page = classroom();
  page.app.receive({type:'config',data:{nativeComposer:true,hasKey:true}});
  page.complete(page.start('Explain triangles'),lessons.en.pythagoras);
  page.click('followup');
  page.element('question').value = 'Keep this question';
  assert.equal(page.sent.findLast(message => message.action === 'composer').visible,true);
  page.app.closeInput();
  assert.equal(page.sent.findLast(message => message.action === 'composer').visible,false);
  assert.equal(page.element('question').value,'Keep this question');
  page.app.closeInput();
  assert.equal(page.sent.findLast(message => message.action === 'composer').visible,false);
});
test('opening follow-up input immediately refits the board even without a window resize', () => {
  const page = classroom(), lesson = structuredClone(lessons.en.pythagoras);
  lesson.summary = 'A detailed introduction. '.repeat(18);
  lesson.steps.forEach(step => { step.diagram = {kind:'none',labels:[]}; });
  page.complete(page.start('Explain triangles'),lesson);
  page.click('next');
  const before = Number(page.element('stepLabel').textContent.split('/')[1]);
  const board = page.element('boardContent');
  Object.defineProperties(board,{
    clientHeight:{get:() => page.element('composerArea').classList.contains('hidden') ? 200 : 100},
    scrollHeight:{get:() => Math.max(board.clientHeight,
      page.element('boardHeading').textContent.length + page.element('boardBody').textContent.length + page.element('boardEquation').textContent.length)},
    clientWidth:{value:500}, scrollWidth:{value:500}
  });
  page.click('followup');
  const after = Number(page.element('stepLabel').textContent.split('/')[1]);
  assert.ok(after > before,'smaller board needs more pages');
  assert.ok(board.scrollHeight <= board.clientHeight,'restored visible text fits immediately');
});
test('a page needing more space can be skipped without exposing clipped content', () => {
  const page = classroom(), lesson = structuredClone(lessons.en.pythagoras);
  lesson.steps.forEach(step => { step.diagram = {kind:'none',labels:[]}; });
  page.complete(page.start('Explain triangles'),lesson);
  const board = page.element('boardContent');
  Object.defineProperties(board,{
    clientHeight:{value:1},scrollHeight:{value:2},clientWidth:{value:100},scrollWidth:{value:100}
  });
  page.click('followup');
  assert.equal(page.element('nextButton').textContent,'Skip this page →');
  assert.equal(page.element('nextButton').disabled,false);
  assert.equal(page.element('boardBody').textContent,'');
  page.click('next');
  assert.match(page.element('stepLabel').textContent,/PAGE 2 /);
  assert.equal(page.element('boardBody').textContent,'');
});
test('opening question input preserves already written text and leaves the writer paused', () => {
  const page = classroom();
  page.complete(page.start('Explain triangles'),lessons.en.pythagoras);
  page.element('boardHeading').textContent = lessons.en.pythagoras.title;
  const prefix = lessons.en.pythagoras.summary.slice(0,24);
  page.element('boardBody').textContent = prefix;
  page.click('followup');
  assert.equal(page.element('boardBody').textContent,prefix);
  assert.equal(page.element('boardHeading').textContent,lessons.en.pythagoras.title);
  assert.match(page.element('pauseButton').textContent,/Resume/);
});
test('refitting the current page does not stop active narration', () => {
  const page = classroom();
  page.complete(page.start('Explain triangles'),lessons.en.pythagoras);
  page.app.receive({type:'speaking',data:true});
  const before = page.sent.filter(message => message.action === 'stopSpeech').length;
  page.click('followup');
  assert.equal(page.sent.filter(message => message.action === 'stopSpeech').length,before);
  assert.equal(page.element('readButton').textContent,'Stop reading');
  page.click('read');
  assert.equal(page.sent.filter(message => message.action === 'stopSpeech').length,before + 1);
  assert.equal(page.element('readButton').textContent,'Read aloud');
});
test('making room after a blocked page restores its paused text, not the recovery overlay', () => {
  const page = classroom(), lesson = structuredClone(lessons.en.pythagoras);
  lesson.steps.forEach(step => { step.diagram = {kind:'none',labels:[]}; });
  page.complete(page.start('Explain triangles'),lesson);
  page.element('boardHeading').textContent = lesson.title;
  const prefix = lesson.summary.slice(0,24);
  page.element('boardBody').textContent = prefix;
  const board = page.element('boardContent'); let height = 1;
  Object.defineProperties(board,{
    clientHeight:{get:() => height},clientWidth:{value:300},scrollWidth:{value:300},
    scrollHeight:{get:() => !page.element('boardSpaceNotice').classList.contains('hidden') ? height + 1 :
      Math.max(height,page.element('boardHeading').textContent.length + page.element('boardBody').textContent.length + page.element('boardEquation').textContent.length)}
  });
  page.click('followup');
  assert.equal(page.element('followupButton').textContent,'Close input');
  assert.match(page.element('writingState').textContent,/close input or skip/);
  height = 200;
  page.click('followup');
  assert.equal(page.element('boardSpaceNotice').classList.contains('hidden'),true);
  assert.equal(page.element('boardBody').textContent,prefix);
  assert.match(page.element('pauseButton').textContent,/Resume/);
});
test('closing question input retains all text revealed before its smaller page fragments', () => {
  const page = classroom(), lesson = structuredClone(lessons.en.pythagoras);
  lesson.summary = 'A detailed introduction. '.repeat(18);
  lesson.steps.forEach(step => { step.diagram = {kind:'none',labels:[]}; });
  const board = page.element('boardContent');
  Object.defineProperties(board,{
    clientHeight:{get:() => page.element('composerArea').classList.contains('hidden') ? 200 : 100},
    scrollHeight:{get:() => Math.max(board.clientHeight,
      page.element('boardHeading').textContent.length + page.element('boardBody').textContent.length + page.element('boardEquation').textContent.length)},
    clientWidth:{value:500},scrollWidth:{value:500}
  });
  page.complete(page.start('Explain triangles'),lesson);
  page.click('next');
  const original = page.element('boardBody').textContent;
  page.click('followup');
  assert.ok(page.element('boardBody').textContent.length < original.length);
  page.click('followup');
  assert.equal(page.element('boardBody').textContent,original);
  assert.equal(page.element('nextButton').textContent,'Next page →');
});
test('distinct AI lessons with the same title both remain in history', () => {
  const page = classroom();
  const first = structuredClone(lessons.en.pythagoras);
  const second = structuredClone(first);
  second.summary = 'A different explanation with the same title';
  second.steps[0].body = 'A distinct first step';
  page.complete(page.start('First explanation'), first);
  page.complete(page.start('A different explanation'), second);
  assert.equal(page.history().length, 2);
  assert.deepEqual(page.history().map(item => item.lesson.summary), [second.summary, first.summary]);
});

test('reopening an identical lesson does not duplicate its saved entry', () => {
  const page = classroom();
  page.complete(page.start('First explanation'), lessons.en.pythagoras);
  page.complete(page.start('Repeat explanation'), structuredClone(lessons.en.pythagoras));
  assert.equal(page.history().length, 1);
});

test('Back waits for a pending Home request so its completed lesson is saved', () => {
  const page = classroom();
  const request = page.start('Explain triangles');
  page.app.back();
  assert.equal(page.sent.filter(message => message.action === 'exit').length, 0);
  assert.match(page.element('toast').textContent, /preparing a lesson/);
  page.complete(request, lessons.en.pythagoras);
  assert.equal(page.history().length, 1);
  page.app.back(); // Lesson to Home.
  page.app.back(); // Home can now exit normally.
  assert.equal(page.sent.filter(message => message.action === 'exit').length, 1);
});

test('Back can exit after a pending request fails', () => {
  const page = classroom();
  const request = page.start('Explain triangles');
  page.app.receive({type:'lessonError', data:{id:request.id, message:'Offline'}});
  page.app.back();
  assert.equal(page.sent.filter(message => message.action === 'exit').length, 1);
  assert.equal(page.history().length, 0);
});

test('Romanian water words and English water topics select the curated water lesson', () => {
  for (const question of ['apă', 'APĂ?', 'apa', 'Ciclul apei', 'water cycle', 'rain', 'clouds', 'Why is it raining?', 'What is rainfall?', 'Why is it cloudy?', 'rainy']) {
    const page = classroom();
    page.app.submitNative(question);
    assert.equal(page.element('lessonTitle').textContent, lessons.en.water.title, question);
    assert.equal(page.element('question').value, '');
  }
});

test('water substrings inside unrelated words do not route or discard the draft', () => {
  for (const question of ['Explain trains', 'How does the brain work?', 'watermelon']) {
    const page = classroom();
    page.app.submitNative(question);
    assert.equal(page.history().length, 0, question);
    assert.equal(page.element('question').value, question);
    assert.match(page.element('toast').textContent, /three curated topics/);
  }
});
