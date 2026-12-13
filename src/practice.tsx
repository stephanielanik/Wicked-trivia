import { useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { categories, difficulties } from './content.ts';
import type { Question } from './content.ts';
import { latestResults, shuffle, weakCategories } from './study.ts';
import type { Result, Study } from './study.ts';
import { download } from './transfer.tsx';

type Props = { study: Study; save: (study: Study) => void };
const modes = ['Multiple choice', 'Free response'] as const;
type Mode = typeof modes[number];
const newQuestion = (): Question => ({ id: crypto.randomUUID(), prompt: '', answer: '', explanation: '', source: '', category: categories[0], difficulty: difficulties[0], verified: false, distractors: [] });

function Filters({ category, difficulty, setCategory, setDifficulty }: { category: string; difficulty: string; setCategory: (value: string) => void; setDifficulty: (value: string) => void }) {
  return <><label>Category<select value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
    <label>Difficulty<select value={difficulty} onChange={event => setDifficulty(event.target.value)}><option value="">All difficulties</option>{difficulties.map(item => <option key={item}>{item}</option>)}</select></label></>;
}
const matches = (question: Question, category: string, difficulty: string) => (!category || question.category === category) && (!difficulty || question.difficulty === difficulty);
type Verification = 'all' | 'verified' | 'leads';
const matchesVerification = (question: Question, filter: Verification) =>
  filter === 'all' || question.verified === (filter === 'verified');
function VerificationFilter({ value, onChange }: { value: Verification; onChange: (value: Verification) => void }) {
  return <label>Verification<select value={value} onChange={event => onChange(event.target.value as Verification)}>
    <option value="all">All questions</option><option value="verified">Verified only</option><option value="leads">Research leads only</option>
  </select></label>;
}
function VerificationBadge({ question }: { question: Question }) {
  return <span className={`verification-badge ${question.verified ? 'sage' : 'amber'}`}>{question.verified ? 'Verified' : 'Research lead · Unverified'}</span>;
}
function Details({ question }: { question: Question }) {
  const sourceLink = /^https?:\/\/[^\s]+$/i.test(question.source);
  return <div className="answer"><strong>{question.answer}</strong>{!question.verified && <p>Proposed answer. Verify it against the film or a source before relying on it.</p>}<p>{question.explanation}</p>{question.source && <small>{sourceLink ? <a href={question.source} target="_blank" rel="noreferrer">View source</a> : question.source}</small>}</div>;
}
export function Bank({ study, addQuestions }: { study: Study; addQuestions: (value: unknown) => { added: number; skipped: number } }) {
  const [draft, setDraft] = useState<Question | null>(null);
  const [options, setOptions] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [search, setSearch] = useState('');
  const [verification, setVerification] = useState<Verification>('all');
  const field = <K extends keyof Question>(key: K, value: Question[K]) => setDraft(previous => previous && ({ ...previous, [key]: value }));
  function add(value: unknown) {
    try {
      const result = addQuestions(value);
      setStatus(`Added ${result.added}. Skipped ${result.skipped} duplicate${result.skipped === 1 ? '' : 's'}.`);
      return result.added > 0;
    } catch (error) { setStatus((error as Error).message); return false; }
  }
  const visible = study.questions.filter(question => matches(question, category, difficulty) && matchesVerification(question, verification) &&
    (question.prompt + ' ' + question.answer).toLowerCase().includes(search.trim().toLowerCase()));
  return <><header className="page-header split"><div><h1>Question bank</h1><p>{study.questions.length} questions about Wicked (2024).</p></div><button onClick={() => { setDraft(newQuestion()); setOptions(''); setStatus(''); }}>Add question</button></header>
    <div className="panel entry actions"><label>Import question JSON<input type="file" accept=".json,application/json" onChange={async event => {
      const input = event.currentTarget;
      const file = input.files?.[0]; input.value = '';
      if (file) try { add(JSON.parse(await file.text())); } catch { setStatus('The selected file could not be read as JSON.'); }
    }}/></label><button className="secondary" onClick={() => download('wicked-question-template.json', JSON.stringify({ questions: [{
      prompt: 'Replace with your question', answer: 'Replace with the answer', explanation: 'Explain the answer', category: categories[0], difficulty: difficulties[0], source: '', verified: false, distractors: []
    }] }, null, 2), 'application/json')}>Download JSON template</button></div>
    <p role="status">{status}</p>
    {draft && <form className="panel form" onSubmit={event => {
      event.preventDefault();
      if (add([{ ...draft, distractors: options.split('\n').map(option => option.trim()).filter(Boolean) }])) setDraft(null);
    }}>
      <h2>New question</h2>
      <label>Question<input required value={draft.prompt} onChange={event => field('prompt', event.target.value)}/></label>
      <label>Answer<input required value={draft.answer} onChange={event => field('answer', event.target.value)}/></label>
      <label>Explanation<textarea required value={draft.explanation} onChange={event => field('explanation', event.target.value)}/></label>
      <div className="fields"><label>Category<select value={draft.category} onChange={event => field('category', event.target.value as Question['category'])}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Difficulty<select value={draft.difficulty} onChange={event => field('difficulty', event.target.value as Question['difficulty'])}>{difficulties.map(item => <option key={item}>{item}</option>)}</select></label></div>
      <label>Source<input required={draft.verified} value={draft.source} onChange={event => field('source', event.target.value)}/></label>
      <label className="check"><input type="checkbox" checked={draft.verified} onChange={event => field('verified', event.target.checked)}/> Verified against the source</label>
      <label>Incorrect choices (optional, one per line)<textarea value={options} onChange={event => setOptions(event.target.value)}/></label>
      <div className="actions"><button>Save question</button><button type="button" className="secondary" onClick={() => setDraft(null)}>Cancel</button></div>
    </form>}
    <div className="filters"><label>Search questions<input type="search" value={search} onChange={event => setSearch(event.target.value)}/></label>
      <Filters {...{ category, difficulty, setCategory, setDifficulty }}/><VerificationFilter value={verification} onChange={setVerification}/></div>
    <div className="stack">{visible.map(question => <details className="panel scene" key={question.id}><summary><span><strong>{question.prompt}</strong><small>{question.category} · {question.difficulty}</small><VerificationBadge question={question}/></span><span className="trailing">↴</span></summary><div className="scene-body"><Details question={question}/></div></details>)}
      {!visible.length && <p>No matching questions.</p>}</div>
  </>;
}

export function Quiz({ study, save }: Props) {
  const [mode, setMode] = useState<Mode>(modes[0]);
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [length, setLength] = useState(5);
  const [missed, setMissed] = useState(false);
  const [verification, setVerification] = useState<Verification>('verified');
  const [deck, setDeck] = useState<{ question: Question; options: string[] }[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [response, setResponse] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [graded, setGraded] = useState<boolean | null>(null);
  const latest = latestResults(study.rounds);
  const playable = study.questions.filter(question => (mode !== 'Multiple choice' || question.distractors.length > 0) && matchesVerification(question, verification));
  const eligible = playable.filter(question => matches(question, category, difficulty) && (!missed || latest.get(question.id) === false));
  const active = deck[results.length];
  const finish = deck.length > 0 && !active;
  function start(pool: Question[], size: number) {
    setDeck(shuffle(pool).slice(0, size).map(question => ({ question, options: shuffle([question.answer, ...question.distractors]) })));
    setResults([]); setRevealed(false); setGraded(null); setResponse('');
  }
  function next(correct: boolean) {
    const updated = [...results, { questionId: active.question.id, response, correct }];
    if (updated.length === deck.length) save({ ...study, rounds: [...study.rounds, { date: new Date().toISOString(), mode, results: updated }] });
    setResults(updated); setRevealed(false); setGraded(null); setResponse('');
  }
  return <><header className="page-header"><h1>Quiz practice</h1><p>Run a five-question pub round or focus a custom round on the details you miss.</p></header>
    {!deck.length && <>
      <section className="panel form"><h2>Round setup</h2>
        <label>Answer mode<select value={mode} onChange={event => setMode(event.target.value as Mode)}>{modes.map(item => <option key={item}>{item}</option>)}</select></label>
        <VerificationFilter value={verification} onChange={setVerification}/>
        <div><button disabled={playable.length < 5} onClick={() => start(playable, 5)}>Start five-question pub round <ArrowRight size={17}/></button>{playable.length < 5 && <p>Five eligible questions are needed for a pub round.</p>}</div>
        <hr/><h2>Custom practice</h2><div className="fields"><Filters {...{ category, difficulty, setCategory, setDifficulty }}/>
          <label>Question limit<input type="number" min={1} max={50} value={length} onChange={event => setLength(Math.max(1, Math.min(50, Math.trunc(Number(event.target.value)) || 1)))}/></label>
          <label className="check"><input type="checkbox" checked={missed} onChange={event => setMissed(event.target.checked)}/> Review missed questions only</label></div>
        <div className="actions"><button disabled={!eligible.length} onClick={() => start(eligible, length)}>Start custom round</button><small>{eligible.length} eligible</small></div>
      </section>
      <section className="panel entry"><h2>Weak categories</h2>{weakCategories(study).length ? <ul>{weakCategories(study).map(([name, score]) => <li key={name}>{name} · {score.correct}/{score.total} correct</li>)}</ul> : <p>No recorded misses yet.</p>}</section>
    </>}
    {active && <section className="panel form">
      <div className="split"><small>Question {results.length + 1} of {deck.length} · {active.question.difficulty} <VerificationBadge question={active.question}/></small><button className="secondary" onClick={() => { if (confirm('End this unfinished round?')) setDeck([]); }}>End round</button></div>
      <h2>{active.question.prompt}</h2>
      {mode === 'Multiple choice' ? <div className="stack">{active.options.map(option => <button className={`choice ${revealed && option === active.question.answer ? 'right' : ''} ${revealed && option === response && !graded ? 'wrong' : ''}`} disabled={revealed} key={option} onClick={() => {
        setResponse(option); setGraded(option === active.question.answer); setRevealed(true);
      }}>{option}</button>)}</div> : <label>Your response<textarea rows={3} value={response} readOnly={revealed} onChange={event => setResponse(event.target.value)}/></label>}
      {!revealed && <div><button className="secondary" onClick={() => { setRevealed(true); if (mode === 'Multiple choice') setGraded(false); }}>Reveal answer</button></div>}
      {revealed && <><Details question={active.question}/>{graded === null ?
        <div className="actions"><button onClick={() => next(true)}><Check size={17}/> I got it</button><button className="secondary" onClick={() => next(false)}><X size={17}/> I missed it</button></div> :
        <div className="actions"><strong>{graded ? 'Correct' : 'Missed'}</strong><button onClick={() => next(graded)}>{results.length + 1 === deck.length ? 'See results' : 'Next question'} <ArrowRight size={17}/></button></div>}</>}
    </section>}
    {finish && <section className="panel form"><h2>{results.filter(result => result.correct).length} of {deck.length} correct</h2>
      <div className="actions"><button onClick={() => setDeck([])}><RotateCcw size={17}/> New round</button>
        <button className="secondary" disabled={results.every(result => result.correct)} onClick={() => start(deck.filter((_, index) => !results[index].correct).map(item => item.question), deck.length)}>Retry misses</button></div>
      {deck.map(({ question }, index) => <article key={question.id}><h3>{results[index].correct ? 'Correct' : 'Missed'} · {question.prompt}</h3><VerificationBadge question={question}/><p>Your response: {results[index].response || '(blank)'}</p><Details question={question}/></article>)}
    </section>}
  </>;
}

export function Flashcards({ study, save }: Props) {
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [priority, setPriority] = useState(true);
  const [verification, setVerification] = useState<Verification>('all');
  const [deck, setDeck] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const latest = latestResults(study.rounds);
  const eligible = study.questions.filter(question => matches(question, category, difficulty) && matchesVerification(question, verification));
  const active = deck[index];
  function advance(status?: 'known' | 'review') {
    if (status) save({ ...study, cards: { ...study.cards, [active.id]: status } });
    setIndex(index + 1); setFlipped(false);
  }
  return <><header className="page-header"><h1>Flashcards</h1><p>Recall each answer before flipping. Mark cards for future review.</p></header>
    <section className="panel form">
      {!active ? <><h2>{deck.length ? 'Deck complete' : 'Build a deck'}</h2><div className="fields"><Filters {...{ category, difficulty, setCategory, setDifficulty }}/><VerificationFilter value={verification} onChange={setVerification}/></div>
        <label className="check"><input type="checkbox" checked={priority} onChange={event => setPriority(event.target.checked)}/> Prioritize missed and Needs Review questions</label>
        <div><button disabled={!eligible.length} onClick={() => {
          const needsReview = (question: Question) => Number(study.cards[question.id] === 'review' || (latest.get(question.id) === false && study.cards[question.id] !== 'known'));
          const shuffled = shuffle(eligible);
          setDeck(priority ? shuffled.sort((a, b) => needsReview(b) - needsReview(a)) : shuffled);
          setIndex(0); setFlipped(false);
        }}>Start deck ({eligible.length})</button></div></> :
      <><div className="split"><small>Card {index + 1} of {deck.length} · {active.difficulty} <VerificationBadge question={active}/></small><button className="secondary" onClick={() => setDeck([])}>Change filters</button></div>
        <h2>{active.prompt}</h2>{flipped && <Details question={active}/>}
        <div className="actions"><button className={flipped ? 'secondary' : ''} onClick={() => setFlipped(!flipped)}>{flipped ? 'Hide answer' : 'Flip to reveal'}</button>{flipped && <><button onClick={() => advance('known')}>Known</button><button className="secondary" onClick={() => advance('review')}>Needs Review</button></>}<button className="secondary" onClick={() => advance()}>Skip</button></div></>}
    </section>
  </>;
}
