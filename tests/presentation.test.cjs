const {test} = require('node:test');
const assert = require('node:assert/strict');
const {paginate,restore,writingDelay,wrapLabel} = require('../app/src/main/assets/presentation.js');
const lessons = require('../app/src/main/assets/lessons.js');
test('diagram captions wrap by measured width, including Romanian and long Unicode words', () => {
  const measure = text => Array.from(text).reduce((width,char) => width + (char === 'W' ? 22 : 12),0);
  for (const text of ['Aceeași operație','Fracție echivalentă','WWWWWWWWWWWWWWWWWWWWWW','î'.repeat(70)]) {
    const lines = wrapLabel(text,measure,136);
    assert.equal(lines.join('').replace(/\s/gu,''),text.replace(/\s/gu,''));
    assert.ok(lines.every(line => measure(line) <= 136));
  }
});
test('default handwriting gives a short explanation real reading time and punctuation pauses', () => {
  const explanation = 'A square with sides 3 units long has an area of 3 × 3 = 9 square units. We compare the areas, not just the lengths. Take your time to picture it.';
  const duration = Array.from(explanation).reduce((sum,char) => sum + writingDelay(char),0);
  assert.ok(duration >= 12000 && duration <= 30000);
  assert.ok(writingDelay('.') > writingDelay('a') * 3);
});

for (const locale of ['en','ro']) for (const [topic,lesson] of Object.entries(lessons[locale])) {
  test(`${locale}/${topic}: narrow and tall boards preserve every explanation, formula, diagram and quiz`, () => {
    for (const capacity of [45,170,320]) {
      const pages = paginate(lesson,p => Array.from(p.body || p.equation).length <= capacity);
      const content = key => pages.filter(p => p.key === key).map(p => p.body || p.equation).join('');
      assert.equal(content('intro'),lesson.summary);
      lesson.steps.forEach((step,index) => {
        assert.equal(content('body-' + index),step.body);
        assert.equal(content('equation-' + index),step.equation);
        const scenes = pages.filter(p => p.key === 'diagram-' + index);
        assert.equal(scenes.length,step.diagram.kind === 'none' ? 0 : 1);
        if (scenes.length) assert.deepEqual(scenes[0].diagram,step.diagram);
      });
      assert.equal(content('quiz'),lesson.quiz.question);
      assert.equal(content('answer'),lesson.quiz.answer);
      assert.ok(pages.filter(p => !p.blocked).every(p => Array.from(p.body || p.equation).length <= capacity));
    }
  });
}
test('resizing resumes at the same content rather than skipping or returning to the start', () => {
  const original = paginate(lessons.ro.pythagoras,p => p.body.length <= 60 && p.equation.length <= 60);
  const anchor = original.filter(p => p.key === 'body-5')[2];
  const resized = paginate(lessons.ro.pythagoras,p => p.body.length <= 150 && p.equation.length <= 150);
  const resumed = resized[restore(resized,anchor)];
  assert.equal(resumed.key,anchor.key);
  assert.ok(resumed.start <= anchor.start && resumed.end > anchor.start);
});
test('tiny boards split long unbroken Unicode text without losing code points', () => {
  const lesson = structuredClone(lessons.en.water);
  lesson.steps[0].body = '🌱'.repeat(40) + '  apă\nși lumină';
  const pages = paginate(lesson,p => Array.from(p.body || p.equation).length <= 7);
  assert.equal(pages.filter(p => p.key === 'body-0').map(p => p.body).join(''),lesson.steps[0].body);
  assert.ok(pages.every(p => !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/u.test(p.body)));
});
test('insufficient room produces a recoverable page, not one page per character', () => {
  const lesson = lessons.ro.pythagoras;
  const pages = paginate(lesson,() => false);
  const body = pages.filter(p => p.key === 'body-0');
  assert.equal(body.length,1);
  assert.equal(body[0].body,lesson.steps[0].body);
  assert.equal(body[0].blocked,true);
  assert.ok(pages.filter(p => p.kind === 'diagram').every(p => p.blocked));
  const recovered = paginate(lesson,p => (p.body || p.equation).length <= 170);
  assert.equal(recovered[restore(recovered,body[0])].start,0);
});
test('a formula stays intact even when the viewport cannot fit it', () => {
  const lesson = lessons.en.pythagoras;
  const pages = paginate(lesson,p => (p.body || p.equation).length <= 3);
  const equation = pages.filter(p => p.key === 'equation-1');
  assert.equal(equation.length,1);
  assert.equal(equation[0].equation,lesson.steps[1].equation);
  assert.equal(equation[0].blocked,true);
});
