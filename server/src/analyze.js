const FIELD_QUESTIONS = {
  deliverable: 'What should be delivered?',
  pagesFeatures: 'What must the site do, and which pages?',
  deadline: 'What date do you mean by the timing?',
  content: 'Who provides the content?',
  style: 'What does that style look like to you?',
  definition: 'How will we agree it is done?',
  budget: 'What budget range do you have?',
};

const VAGUE_TERMS = [
  {
    pattern: /\b(?:modern|stylish|beautiful|attractive|professional|clean)\b/gi,
    question: FIELD_QUESTIONS.style,
    detail: 'The style is subjective and needs an example or description.',
  },
  {
    pattern: /\b(?:quickly|soon|fast|asap|immediately)\b/gi,
    question: FIELD_QUESTIONS.deadline,
    detail: 'The timing is vague and needs a specific date.',
  },
  {
    pattern: /\b(?:easy|simple|user[- ]friendly|intuitive|secure|scalable)\b/gi,
    question: 'What would that mean for this project?',
    detail: 'This term does not define a measurable requirement.',
  },
];

const DELIVERABLE_PATTERN =
  /\b(?:website|web site|web app|mobile app|application|app|landing page|logo|brand identity|dashboard|platform|online store|e-?commerce site)\b/i;
const PAGES_MENTION_PATTERN = /\b(?:pages?|screens?|sections?)\b/i;
const PAGE_DETAIL_PATTERN =
  /\b(?:(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:pages?|screens?)|(?:home|about|contact|pricing|faq|login|dashboard|profile|settings|checkout|product|service)\s+pages?)\b/i;
const FEATURES_MENTION_PATTERN = /\b(?:features?|functionality)\b/i;
const FEATURE_DETAIL_PATTERN =
  /\b(?:features?|functionality)\s+(?:(?:include|includes|including|such as|like)\s+|:\s*)[^.!?;]+/i;
const CONTENT_PATTERN = /\b(?:content|copy|text|photos?|images?)\b/i;
const BUDGET_PATTERN =
  /\b(?:budget|cost|price|spend|usd|dollars?|eur|euros?|gbp|pounds?|inr|rupees?)\b|[$€£₹]/i;
const BUDGET_AMOUNT_PATTERN =
  /[$€£₹]\s?\d[\d,]*(?:\.\d{1,2})?|\b\d[\d,]*(?:\.\d{1,2})?\s?(?:usd|dollars?|eur|euros?|gbp|pounds?|inr|rupees?)\b/i;
const DATE_PATTERN =
  /\b(?:20\d{2}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:,?\s+20\d{2})?)\b/i;
const DEADLINE_MENTION_PATTERN = /\b(?:deadline|launch date|due date)\b/i;
const CONTENT_OWNER_CLAUSE_PATTERN =
  /\b(?:i|we|you|the client|the team)(?:'ll| will) (?:provide|supply|write|create) (?:the )?(?:content|copy|text)\b/i;
const EXPLICIT_CONTENT_OWNER_PATTERN =
  /\b(?:the client|the team)(?:'ll| will) (?:provide|supply|write|create) (?:the )?(?:content|copy|text)\b/i;
const DEFINITION_MENTION_PATTERN =
  /\b(?:acceptance criteria|definition of done|success criteria|done when|consider(?:ed)? complete)\b/i;
const DEFINITION_DETAIL_PATTERN =
  /\b(?:acceptance criteria|success criteria)\s*(?::|are|include|includes)\s+[^.!?;]+|\bdone when\s+[^.!?;]+|\bdefinition of done\s*(?::|is)\s+[^.!?;]+/i;

function firstMatch(text, pattern) {
  const match = text.match(pattern);
  return match?.[0] ?? null;
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function uniqueEvidence(...phrases) {
  return [...new Set(phrases.filter(Boolean))];
}

export function analyzeRequest(request) {
  if (typeof request !== 'string' || !request.trim()) {
    throw new TypeError('Request must be a non-empty string.');
  }

  const text = request.trim();
  const findings = [];
  const confirmed = [];
  const vagueMatches = [];
  const deliverable = firstMatch(text, DELIVERABLE_PATTERN);

  if (deliverable) {
    findings.push({
      id: 'deliverable',
      status: 'Confirmed',
      evidence: deliverable,
      detail: `A ${deliverable} is requested.`,
    });
    confirmed.push(titleCase(deliverable));
  } else {
    findings.push({
      id: 'deliverable',
      status: 'Missing',
      evidence: null,
      detail: 'The requested deliverable is not specified.',
      question: FIELD_QUESTIONS.deliverable,
    });
  }

  for (const vagueTerm of VAGUE_TERMS) {
    for (const match of text.matchAll(vagueTerm.pattern)) {
      const evidence = match[0];
      vagueMatches.push({ evidence, question: vagueTerm.question });
      findings.push({
        id: `vague-${evidence.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        status: 'Unclear',
        evidence,
        detail: vagueTerm.detail,
        question: vagueTerm.question,
      });
    }
  }

  const hasTimingAmbiguity = vagueMatches.some(
    ({ question }) => question === FIELD_QUESTIONS.deadline,
  );
  const pagesMention = firstMatch(text, PAGES_MENTION_PATTERN);
  const pageDetail = firstMatch(text, PAGE_DETAIL_PATTERN);
  const featuresMention = firstMatch(text, FEATURES_MENTION_PATTERN);
  const featureDetail = firstMatch(text, FEATURE_DETAIL_PATTERN);
  const pagesFeaturesConfirmed = Boolean(pageDetail && featureDetail);

  if (pagesFeaturesConfirmed) {
    findings.push({
      id: 'pagesFeatures',
      status: 'Confirmed',
      evidence: uniqueEvidence(pageDetail, featureDetail),
      detail: 'Specific pages and features are stated.',
    });
    confirmed.push(`${pageDetail}; ${featureDetail}`);
  } else if (pagesMention || featuresMention) {
    findings.push({
      id: 'pagesFeatures',
      status: 'Unclear',
      evidence: uniqueEvidence(pageDetail ?? pagesMention, featureDetail ?? featuresMention),
      detail: 'Pages or features are mentioned, but their scope needs specifics.',
      question: FIELD_QUESTIONS.pagesFeatures,
    });
  } else {
    findings.push({
      id: 'pagesFeatures',
      status: 'Missing',
      evidence: null,
      detail: 'Pages and features are not specified.',
      question: FIELD_QUESTIONS.pagesFeatures,
    });
  }

  const content = firstMatch(text, CONTENT_PATTERN);
  const contentOwnerClause = firstMatch(text, CONTENT_OWNER_CLAUSE_PATTERN);
  const explicitContentOwner = firstMatch(text, EXPLICIT_CONTENT_OWNER_PATTERN);
  let contentStatus;
  if (explicitContentOwner) {
    contentStatus = 'Confirmed';
    findings.push({
      id: 'content',
      status: contentStatus,
      evidence: explicitContentOwner,
      detail: 'Who will provide the content is stated.',
    });
    confirmed.push(explicitContentOwner);
  } else if (contentOwnerClause) {
    contentStatus = 'Unclear';
    findings.push({
      id: 'content',
      status: contentStatus,
      evidence: contentOwnerClause,
      detail: 'The speaker says they will provide the content, but their role is not identified.',
      question: FIELD_QUESTIONS.content,
    });
  } else if (content) {
    contentStatus = 'Unclear';
    findings.push({
      id: 'content',
      status: contentStatus,
      evidence: content,
      detail: 'Content is mentioned, but who will provide it is unclear.',
      question: FIELD_QUESTIONS.content,
    });
  } else {
    contentStatus = 'Missing';
    findings.push({
      id: 'content',
      status: contentStatus,
      evidence: null,
      detail: 'The content and who will provide it are not specified.',
      question: FIELD_QUESTIONS.content,
    });
  }

  const budget = firstMatch(text, BUDGET_PATTERN);
  const budgetAmount = firstMatch(text, BUDGET_AMOUNT_PATTERN);
  let budgetStatus;
  if (budgetAmount) {
    budgetStatus = 'Confirmed';
    findings.push({
      id: 'budget',
      status: budgetStatus,
      evidence: budgetAmount,
      detail: 'A budget amount is stated.',
    });
    confirmed.push(`Budget ${budgetAmount}`);
  } else if (budget) {
    budgetStatus = 'Unclear';
    findings.push({
      id: 'budget',
      status: budgetStatus,
      evidence: budget,
      detail: 'A budget is mentioned, but no amount or range is provided.',
      question: FIELD_QUESTIONS.budget,
    });
  } else {
    budgetStatus = 'Missing';
    findings.push({
      id: 'budget',
      status: budgetStatus,
      evidence: null,
      detail: 'No budget range or amount is stated.',
      question: FIELD_QUESTIONS.budget,
    });
  }

  const date = firstMatch(text, DATE_PATTERN);
  const deadlineMention = firstMatch(text, DEADLINE_MENTION_PATTERN);
  const timingIsResolved = Boolean(date && deadlineMention);
  let deadlineStatus;
  if (timingIsResolved) {
    deadlineStatus = 'Confirmed';
    findings.push({
      id: 'deadline',
      status: deadlineStatus,
      evidence: date,
      detail: 'A specific deadline date is stated.',
    });
    confirmed.push(`Deadline ${date}`);
  } else if (hasTimingAmbiguity) {
    deadlineStatus = 'Unclear';
  } else if (deadlineMention) {
    deadlineStatus = 'Unclear';
    findings.push({
      id: 'deadline',
      status: deadlineStatus,
      evidence: deadlineMention,
      detail: 'A deadline is mentioned but no specific date is provided.',
      question: FIELD_QUESTIONS.deadline,
    });
  } else {
    deadlineStatus = 'Missing';
    findings.push({
      id: 'deadline',
      status: deadlineStatus,
      evidence: null,
      detail: 'A specific deadline is not stated.',
      question: FIELD_QUESTIONS.deadline,
    });
  }

  const definitionMention = firstMatch(text, DEFINITION_MENTION_PATTERN);
  const definitionDetail = firstMatch(text, DEFINITION_DETAIL_PATTERN);
  let definitionStatus;
  if (definitionDetail) {
    definitionStatus = 'Confirmed';
    findings.push({
      id: 'definition',
      status: definitionStatus,
      evidence: definitionDetail,
      detail: 'A completion criterion is stated.',
    });
    confirmed.push(definitionDetail);
  } else if (definitionMention) {
    definitionStatus = 'Unclear';
    findings.push({
      id: 'definition',
      status: definitionStatus,
      evidence: definitionMention,
      detail: 'Completion criteria are mentioned but not described.',
      question: FIELD_QUESTIONS.definition,
    });
  } else {
    definitionStatus = 'Missing';
    findings.push({
      id: 'definition',
      status: definitionStatus,
      evidence: null,
      detail: 'Completion or acceptance criteria are not specified.',
      question: FIELD_QUESTIONS.definition,
    });
  }

  const questions = [
    ...(deliverable ? [] : [FIELD_QUESTIONS.deliverable]),
    ...(pagesFeaturesConfirmed ? [] : [FIELD_QUESTIONS.pagesFeatures]),
    ...(timingIsResolved ? [] : [FIELD_QUESTIONS.deadline]),
    ...(contentStatus === 'Confirmed' ? [] : [FIELD_QUESTIONS.content]),
    ...vagueMatches.map(({ question }) => question),
    ...(definitionStatus === 'Confirmed' ? [] : [FIELD_QUESTIONS.definition]),
    ...(budgetStatus === 'Confirmed' ? [] : [FIELD_QUESTIONS.budget]),
  ].filter((question, index, allQuestions) => allQuestions.indexOf(question) === index)
    .slice(0, 5);

  const deliverableText = deliverable ? titleCase(deliverable) : 'To be confirmed';
  const fieldLabels = {
    deliverable: 'deliverable',
    pagesFeatures: 'pages and features',
    content: 'content owner',
    budget: 'budget',
    deadline: 'deadline',
    definition: 'definition of done',
  };
  const unresolvedFields = [
    ...new Set(
      findings
        .filter(({ id, status }) => status !== 'Confirmed' && fieldLabels[id])
        .map(({ id }) => fieldLabels[id]),
    ),
  ];
  if (deadlineStatus === 'Unclear' && !unresolvedFields.includes('deadline')) {
    unresolvedFields.push('deadline');
  }
  if (vagueMatches.some(({ question }) => question === FIELD_QUESTIONS.style)) {
    unresolvedFields.push('style');
  }

  const confirmedDetails = confirmed.filter(
    (item) => item !== titleCase(deliverable ?? ''),
  );
  const brief = `Deliverable: ${deliverableText}. Confirmed details: ${
    confirmedDetails.length ? confirmedDetails.join(', ') : 'none'
  }. To be confirmed: ${
    unresolvedFields.length ? [...new Set(unresolvedFields)].join(', ') : 'none'
  }.`;

  return { findings, brief, checklist: confirmed, questions };
}
