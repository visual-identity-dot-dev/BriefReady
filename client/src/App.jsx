import { useState } from 'react';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ?? '';

const statusStyles = {
  Confirmed: 'border-[#408365] bg-[#edf6ee] text-[#285c43]',
  Unclear: 'border-[#d28a2e] bg-[#fff4df] text-[#79500f]',
  Missing: 'border-[#d76554] bg-[#fff0ec] text-[#8e3f34]',
};

function App() {
  const [request, setRequest] = useState('');
  const [result, setResult] = useState(null);
  const [brief, setBrief] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  async function handleAnalyze(event) {
    event.preventDefault();
    setError('');
    setCopied('');
    setBusy(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed. Please try again.');
      }

      setResult(data);
      setBrief(data.brief);
    } catch (requestError) {
      setError(requestError.message || 'Could not reach the analysis server.');
    } finally {
      setBusy(false);
    }
  }

  async function copyToClipboard(label, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setError('');
    } catch {
      setError('Clipboard access failed. Select and copy the text manually.');
      setCopied('');
    }
  }

  const questionsText = result?.questions
    .map((question, index) => `${index + 1}. ${question}`)
    .join('\n');

  return (
    <main className="min-h-screen bg-[#fffaf2] text-[#24211e]">
      <div className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-5 sm:pt-5">
        <section className="overflow-hidden rounded-[2rem] bg-[radial-gradient(ellipse_at_75%_5%,rgba(255,194,106,0.42),transparent_38%),linear-gradient(135deg,#ef6a25_0%,#ed5c20_58%,#df4c1e_100%)] px-5 pb-8 pt-4 text-white shadow-[0_24px_70px_-38px_rgba(153,64,23,0.65)] sm:rounded-[2.5rem] sm:px-9 sm:pb-12 sm:pt-6 lg:px-14">
          <header className="flex items-center justify-between rounded-full border border-white/25 bg-white/10 px-3 py-2 backdrop-blur-md sm:px-5">
            <a
              aria-label="BriefReady home"
              className="flex items-center gap-2.5 font-bold tracking-tight"
              href="#top"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#fff7ec] text-lg font-black text-[#e65b20]">
                B
              </span>
              <span className="text-lg sm:text-xl">BriefReady</span>
            </a>
            <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-5">
              <a
                className="hidden rounded-full bg-[#fff6e8] px-3 py-2 text-sm font-semibold text-[#1a0e08] transition hover:bg-white sm:inline"
                href="#how-it-works"
              >
                How it works
              </a>
              <a
                className="hidden rounded-full bg-[#fff6e8] px-3 py-2 text-sm font-semibold text-[#1a0e08] transition hover:bg-white md:inline"
                href="#privacy"
              >
                Privacy
              </a>
              <a
                className="whitespace-nowrap rounded-full bg-[#fff8ee] px-4 py-2.5 text-sm font-bold text-[#3a2920] shadow-sm transition hover:bg-white focus:outline-none focus:ring-4 focus:ring-white/30 sm:px-5"
                href="#review"
              >
                <span className="sm:hidden">Review</span>
                <span className="hidden sm:inline">Start a review</span>
                <span aria-hidden="true" className="ml-1">→</span>
              </a>
            </nav>
          </header>

          <div
            className="grid items-center gap-6 pb-4 pt-9 sm:gap-8 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-10 lg:pt-20"
            id="top"
          >
            <div className="max-w-2xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/70 bg-[#fff6e8] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#542610]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#d65a24]" />
                A clearer start to every project
              </p>
              <h1 className="max-w-[16ch] text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.055em] sm:max-w-[13ch] sm:text-6xl lg:text-7xl">
                Better briefs begin with better questions.
              </h1>
              <p className="mt-4 max-w-xl text-[0.95rem] leading-6 text-[#1a0e08] sm:mt-5 sm:text-lg sm:leading-8">
                Turn a loose client message into an evidence-linked brief. See
                what&apos;s clear, what needs a decision, and what was never
                mentioned.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:flex sm:flex-wrap sm:gap-2.5">
                {['Evidence stays visible', 'No request storage', 'You stay in control'].map(
                  (item) => (
                    <span
                      className="min-w-0 rounded-full border border-white/70 bg-[#fff6e8] px-2.5 py-2 text-[0.68rem] font-semibold leading-4 text-[#1a0e08] last:col-span-2 sm:px-3.5 sm:text-sm sm:last:col-span-1"
                      key={item}
                    >
                      <span aria-hidden="true" className="mr-1.5 text-[#b84018]">
                        ✓
                      </span>
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            <form
              className="scroll-mt-6 rounded-[1.6rem] border border-white/70 bg-[#fffaf3] p-5 text-[#25211e] shadow-[0_28px_70px_-32px_rgba(76,35,18,0.55)] sm:rounded-[1.9rem] sm:p-7"
              id="review"
              onSubmit={handleAnalyze}
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d65a24]">
                    Your clarity pass
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                    Start with the request.
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#71685f]">
                    Paste the message you received. We&apos;ll keep its wording
                    in view.
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f7e7d8] text-xl text-[#d65a24] sm:grid"
                >
                  ↓
                </span>
              </div>
              <label className="mb-2 block text-sm font-bold" htmlFor="request">
                Original request
              </label>
              <textarea
                className="min-h-36 w-full resize-y rounded-2xl border border-[#e5d9cd] bg-white p-4 text-[15px] leading-6 outline-none transition placeholder:text-[#a99d91] focus:border-[#e66529] focus:ring-4 focus:ring-[#e66529]/15"
                id="request"
                maxLength={10000}
                onChange={(event) => setRequest(event.target.value)}
                placeholder={'For example: "Build a modern website quickly."'}
                required
                value={request}
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-[24rem] text-xs leading-5 text-[#766e65]">
                  {request.length}/10,000 characters · Don&apos;t paste
                  confidential information without permission.
                </p>
                <button
                  className="w-full rounded-full bg-[#24211e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#423a34] focus:outline-none focus:ring-4 focus:ring-[#24211e]/20 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                  disabled={busy || !request.trim()}
                  type="submit"
                >
                  {busy ? 'Reviewing request…' : 'Review this request'}
                  {!busy && <span aria-hidden="true" className="ml-2">→</span>}
                </button>
              </div>
            </form>
          </div>
        </section>

        {error && (
          <p
            className="mx-auto mt-5 max-w-6xl rounded-2xl border border-[#e8b8ac] bg-[#fff0ec] p-4 text-[#8e3f34]"
            role="alert"
          >
            {error}
          </p>
        )}

        <section
          aria-label="How BriefReady works"
          className="mx-auto grid max-w-6xl gap-5 px-2 py-12 sm:grid-cols-3 sm:gap-6 sm:px-4 sm:py-16"
          id="how-it-works"
        >
          {[
            ['01', 'Keep the evidence', 'Every confirmed or unclear detail points back to the original words.'],
            ['02', 'Separate the gaps', 'Vague wording stays distinct from details the request left out.'],
            ['03', 'Decide what happens next', 'Edit the draft and send focused questions when you are ready.'],
          ].map(([number, title, description]) => (
            <article
              className="rounded-[1.6rem] border border-[#eee2d5] bg-white/75 p-5 sm:p-6"
              key={number}
            >
              <p className="text-sm font-bold tracking-wide text-[#d65a24]">{number}</p>
              <h2 className="mt-3 text-lg font-semibold tracking-tight">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#756d65]">{description}</p>
            </article>
          ))}
        </section>

        {result && (
          <section
            aria-live="polite"
            className="mx-auto max-w-6xl scroll-mt-8 space-y-5 px-2 pb-14 sm:px-4 sm:pb-20"
            id="results"
          >
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#e7dbcf] pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d65a24]">
                  Your review
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  A little more clarity.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#756d65]">
                Findings are a starting point. Check the source and decide what
                to ask before you commit.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
              <section className="rounded-[1.7rem] border border-[#eee2d5] bg-white p-5 shadow-[0_12px_34px_-28px_rgba(55,40,26,0.35)] sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">What we found</h3>
                    <p className="mt-1 text-sm text-[#756d65]">
                      Source phrases stay attached to each finding.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f8eee3] px-3 py-1.5 text-xs font-bold text-[#796b5e]">
                    {result.findings.length} findings
                  </span>
                </div>
                <ul className="mt-5 space-y-3">
                  {result.findings.map((finding, index) => (
                    <li
                      className={`rounded-2xl border-l-[3px] p-4 ${statusStyles[finding.status]}`}
                      key={`${finding.id}-${index}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-[0.12em]">
                          {finding.status}
                        </span>
                        {finding.evidence &&
                          (Array.isArray(finding.evidence)
                            ? finding.evidence
                            : [finding.evidence]
                          ).map((phrase, phraseIndex) => (
                            <span
                              className="rounded-full bg-white/75 px-2.5 py-1 text-xs font-semibold"
                              key={`${phrase}-${phraseIndex}`}
                            >
                              “{phrase}”
                            </span>
                          ))}
                      </div>
                      <p className="mt-2 text-sm leading-6">{finding.detail}</p>
                      {finding.question && (
                        <p className="mt-2 text-sm font-semibold">{finding.question}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-[1.7rem] border border-[#eee2d5] bg-[#f8f0e5] p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#d65a24]">
                      Editable, always
                    </p>
                    <h3 className="mt-1 text-xl font-semibold tracking-tight">
                      Draft project brief
                    </h3>
                    <p className="mt-1 text-sm text-[#756d65]">
                      Make it yours before sharing.
                    </p>
                  </div>
                  <button
                    className="rounded-full border border-[#d9cabb] bg-white px-4 py-2 text-sm font-bold transition hover:border-[#c5aa91] hover:bg-[#fffaf2] focus:outline-none focus:ring-4 focus:ring-[#d65a24]/15"
                    onClick={() => copyToClipboard('brief', brief)}
                    type="button"
                  >
                    {copied === 'brief' ? 'Copied ✓' : 'Copy brief'}
                  </button>
                </div>
                <label className="sr-only" htmlFor="brief">
                  Editable project brief
                </label>
                <textarea
                  className="mt-5 min-h-36 w-full resize-y rounded-2xl border border-[#e5d9cd] bg-white p-4 text-sm leading-7 outline-none focus:border-[#e66529] focus:ring-4 focus:ring-[#e66529]/15"
                  id="brief"
                  onChange={(event) => setBrief(event.target.value)}
                  value={brief}
                />
                <div className="mt-6 border-t border-[#e2d5c7] pt-5">
                  <h4 className="font-semibold">Confirmed checklist</h4>
                  {result.checklist.length ? (
                    <ul className="mt-3 space-y-2.5">
                      {result.checklist.map((item) => (
                        <li className="flex items-start gap-3 text-sm" key={item}>
                          <span
                            aria-hidden="true"
                            className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-[#c9b9a7] bg-white text-xs text-[#d65a24]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-[#756d65]">
                      Nothing is confirmed yet. That&apos;s useful to know.
                    </p>
                  )}
                </div>
              </section>
            </div>

            <section className="rounded-[1.7rem] bg-[#25221f] p-5 text-white sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#ffb47c]">
                    Move the conversation forward
                  </p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">
                    Priority questions
                  </h3>
                  <p className="mt-1 text-sm text-white/65">
                    Send these to the client to resolve the open points.
                  </p>
                </div>
                <button
                  className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold transition hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-white/15"
                  onClick={() => copyToClipboard('questions', questionsText)}
                  type="button"
                >
                  {copied === 'questions' ? 'Copied ✓' : 'Copy questions'}
                </button>
              </div>
              <ol className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {result.questions.map((question) => (
                  <li
                    className="flex gap-3 border-t border-white/15 pt-3 text-sm leading-6 text-white/90"
                    key={question}
                  >
                    <span aria-hidden="true" className="font-bold text-[#ffb47c]">
                      →
                    </span>
                    {question}
                  </li>
                ))}
              </ol>
            </section>
          </section>
        )}

        <footer
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-[#e7dbcf] px-2 py-6 text-sm text-[#756d65] sm:px-4"
          id="privacy"
        >
          <span className="font-semibold text-[#24211e]">BriefReady</span>
          <span>Evidence first. Human reviewed. Nothing sent automatically.</span>
        </footer>
      </div>
    </main>
  );
}

export default App;
