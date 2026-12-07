/* Board pages preserve all lesson content; the renderer supplies a real viewport-fit check. */
(function(root) {
  'use strict';
  function paginate(lesson, fits = page => Array.from(page.body || page.equation || '').length <= 170) {
    const pages = [];
    const ro = /^ro\b/i.test(lesson.language);
    function text(key, title, value, kind, stepIndex) {
      const chars = Array.from(value);
      if (kind === 'equation') {
        const page = {key,title,kind,stepIndex,start:0,end:chars.length,body:'',equation:value,diagram:null};
        pages.push({...page,blocked:!fits(page)});
        return;
      }
      let start = 0;
      while (start < chars.length) {
        let low = 1, high = chars.length - start, count = 0;
        const page = length => ({key, title, kind, stepIndex, start,
          body:kind === 'equation' ? '' : chars.slice(start,start + length).join(''),
          equation:kind === 'equation' ? chars.slice(start,start + length).join('') : '', diagram:null});
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          if (fits(page(mid))) { count = mid; low = mid + 1; } else high = mid - 1;
        }
        // No fitting glyph means insufficient viewport space, not hundreds of glyph pages.
        if (!count) {
          pages.push({...page(chars.length - start),end:chars.length,blocked:true});
          break;
        }
        // Prefer word boundaries; never drop whitespace, Unicode characters, or long words.
        if (start + count < chars.length) {
          for (let n = count; n > count / 2; n--) {
            if (/\s/u.test(chars[start + n - 1])) { count = n; break; }
          }
        }
        pages.push({...page(count), end:start + count});
        start += count;
      }
    }
    text('intro',lesson.title,lesson.summary,'intro',-1);
    lesson.steps.forEach((step,index) => {
      text('body-' + index,step.title,step.body,'body',index);
      if (step.equation) text('equation-' + index,step.title,step.equation,'equation',index);
      if (step.diagram.kind !== 'none') {
        const page = {key:'diagram-' + index,title:step.title,
          kind:'diagram',stepIndex:index,start:0,end:1,body:'',equation:'',diagram:step.diagram};
        pages.push({...page,blocked:!fits(page)});
      }
    });
    text('quiz',ro ? 'Încearcă singur' : 'Your turn',lesson.quiz.question,'quiz',lesson.steps.length);
    text('answer',ro ? 'Să verificăm împreună' : 'Let’s work it through',lesson.quiz.answer,'answer',lesson.steps.length);
    return pages;
  }
  function restore(pages, anchor) {
    if (!anchor) return 0;
    const exact = pages.findIndex(page => page.key === anchor.key && page.start <= anchor.start && page.end > anchor.start);
    return exact >= 0 ? exact : Math.max(0,pages.findIndex(page => page.key === anchor.key));
  }
  function wrapLabel(text, measure, width) {
    const lines = []; let line = '';
    for (const word of text.trim().split(/\s+/u)) {
      if (line && measure(line + ' ' + word) <= width) { line += ' ' + word; continue; }
      if (line) { lines.push(line); line = ''; }
      for (const char of Array.from(word)) {
        if (line && measure(line + char) > width) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  const writingDelay = char => /[.!?;:]/u.test(char) ? 420 : char === ',' ? 220 : 95;
  const api = {paginate, restore, writingDelay, wrapLabel};
  if (typeof module !== 'undefined') module.exports = api; else root.ChalkPresentation = api;
})(typeof window !== 'undefined' ? window : globalThis);
