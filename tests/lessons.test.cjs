const assert = require('node:assert/strict');
const {test} = require('node:test');
const lessons = require('../app/src/main/assets/lessons.js');
for (const [language, topics] of Object.entries(lessons)) {
  for (const [topic, lesson] of Object.entries(topics)) {
    test(`${language}/${topic}: complete offline lesson and bounded scene`, () => {
      assert.equal(lesson.language,language);
      assert.ok(lesson.title.length > 0 && lesson.title.length <= 100);
      assert.ok(lesson.summary.length <= 500);
      assert.ok(lesson.steps.length >= 3 && lesson.steps.length <= 5);
      for (const step of lesson.steps) {
        assert.ok(step.title.length <= 100 && step.body.length <= 900 && step.equation.length <= 180);
        assert.ok(['none','flow','cycle','triangle'].includes(step.diagram.kind));
        assert.ok(step.diagram.labels.length <= 4);
        if (step.diagram.kind === 'triangle') assert.equal(step.diagram.labels.length,3);
        if (step.diagram.kind !== 'none') assert.ok(step.diagram.labels.length >= 2);
        for (const label of step.diagram.labels) assert.ok(label.length <= 70);
      }
      assert.ok(lesson.quiz.question && lesson.quiz.answer);
    });
  }
}
test('Romanian and English have the same three topics', () => assert.deepEqual(Object.keys(lessons.ro),Object.keys(lessons.en)));
