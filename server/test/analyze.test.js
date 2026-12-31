import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeRequest } from '../src/analyze.js';

test('confirms a stated deliverable, flags vague terms, and lists missing details', () => {
  const request = 'Build a modern website quickly.';
  const result = analyzeRequest(request);

  assert.deepEqual(
    result.findings.map(({ status, evidence }) => [status, evidence]),
    [
      ['Confirmed', 'website'],
      ['Unclear', 'modern'],
      ['Unclear', 'quickly'],
      ['Missing', null],
      ['Missing', null],
      ['Missing', null],
      ['Missing', null],
    ],
  );
  assert.ok(result.findings.every(
    ({ evidence }) => evidence === null || request.includes(evidence),
  ));
  assert.match(result.brief, /Deliverable: Website\./);
  assert.deepEqual(result.checklist, ['Website']);
  assert.ok(result.questions.includes('What must the site do, and which pages?'));
  assert.ok(result.questions.includes('What date do you mean by the timing?'));
});

test('marks explicit details as confirmed with evidence from the request', () => {
  const request =
    'Build a website with 3 pages and features including attendance tracking. The client will provide the content. Budget $500, deadline 2026-10-12. Done when users can check in to an event.';
  const result = analyzeRequest(request);
  const confirmed = result.findings.filter(({ status }) => status === 'Confirmed');

  assert.ok(confirmed.some(({ id }) => id === 'deliverable'));
  assert.ok(confirmed.some(({ id }) => id === 'pagesFeatures'));
  assert.ok(confirmed.some(({ id }) => id === 'content'));
  assert.ok(confirmed.some(({ id }) => id === 'budget'));
  assert.ok(confirmed.some(({ id }) => id === 'deadline'));
  assert.ok(confirmed.some(({ id }) => id === 'definition'));
  assert.ok(confirmed.every(({ evidence }) =>
    (Array.isArray(evidence) ? evidence : [evidence]).every((phrase) =>
      request.includes(phrase),
    ),
  ));
  assert.equal(result.findings.some(({ status }) => status === 'Missing'), false);
});

test('does not treat an unidentified speaker as a confirmed content owner', () => {
  for (const request of [
    'I will provide the content.',
    'We will provide the content.',
    'You will provide the content.',
  ]) {
    const result = analyzeRequest(request);
    const content = result.findings.find(({ id }) => id === 'content');

    assert.equal(content.status, 'Unclear');
    assert.ok(request.includes(content.evidence));
    assert.equal(content.question, 'Who provides the content?');
    assert.match(content.detail, /role is not identified/);
  }
});

test('does not confirm pages or features from topic mentions alone', () => {
  const request = 'Build a website with pages and features.';
  const result = analyzeRequest(request);
  const pagesFeatures = result.findings.find(({ id }) => id === 'pagesFeatures');

  assert.equal(pagesFeatures.status, 'Unclear');
  assert.deepEqual(pagesFeatures.evidence, ['pages', 'features']);
  assert.ok(pagesFeatures.question);
});

test('does not confirm completion criteria from a label alone', () => {
  const request = 'Build a website and include acceptance criteria.';
  const result = analyzeRequest(request);
  const definition = result.findings.find(({ id }) => id === 'definition');

  assert.equal(definition.status, 'Unclear');
  assert.equal(definition.evidence, 'acceptance criteria');
  assert.ok(definition.question);
});

test('a budget mention without an amount is unclear rather than confirmed', () => {
  const result = analyzeRequest('Build a website within the budget.');
  const budget = result.findings.find(({ id }) => id === 'budget');

  assert.equal(budget.status, 'Unclear');
  assert.equal(budget.evidence, 'budget');
  assert.ok(budget.question);
});

test('rejects empty or non-string requests', () => {
  assert.throws(() => analyzeRequest('  '), {
    name: 'TypeError',
    message: 'Request must be a non-empty string.',
  });
  assert.throws(() => analyzeRequest(null), {
    name: 'TypeError',
    message: 'Request must be a non-empty string.',
  });
});
