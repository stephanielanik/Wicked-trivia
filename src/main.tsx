import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownToLine, ArrowRight, BookOpen, BookOpenCheck, CalendarDays, CircleHelp, ClipboardList, Clock3, Feather, LayoutDashboard, LibraryBig, Plus, Sparkles, Star, Target } from 'lucide-react';
import { scenes } from './content.ts';
import { deadline, emptyStudy, importQuestions, latestResults, loadStudy, migrateChecklist, storageKey, withBundledQuestions } from './study.ts';
import type { Study } from './study.ts';
import { Guide, Notebook } from './notebook.tsx';
import { Bank, Flashcards, Quiz } from './practice.tsx';
import { Export } from './transfer.tsx';
import './style.css';

const navigation = [
  ['Overview', LayoutDashboard], ['Rewatch guide', BookOpen], ['Notebook', Feather],
  ['Question bank', LibraryBig], ['Quiz', CircleHelp], ['Flashcards', ClipboardList], ['Export', ArrowDownToLine],
] as const;
type Page = typeof navigation[number][0];
const pageSlug = (page: Page) => page.toLowerCase().replaceAll(' ', '-');
const currentPage = () => navigation.find(([page]) => '#' + pageSlug(page) === location.hash)?.[0] ?? 'Overview';

function Countdown() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);
  const remaining = Math.max(0, Math.floor((deadline - now) / 1000));
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  return <section className="panel countdown">
    <div className="section-title"><span className="icon rose"><CalendarDays size={21}/></span><div><h2>Trivia night countdown</h2><p>Tuesday, December 15 · 7:30 p.m. Central</p></div></div>
    {now >= deadline ? <p>The scheduled start time has passed.</p> : <div className="count-values">{values.map((value, index) => <div key={index}><b>{String(value).padStart(2, '0')}</b><span>{['Days', 'Hours', 'Minutes', 'Seconds'][index]}</span></div>)}</div>}
  </section>;
}

function Overview({ study, go, newNote }: { study: Study; go: (page: Page) => void; newNote: () => void }) {
  const reviewed = latestResults(study.rounds);
  const mastered = study.questions.filter(question => reviewed.get(question.id) === true || (reviewed.get(question.id) === undefined && study.cards[question.id] === 'known')).length;
  const missed = [...reviewed.values()].filter(correct => !correct).length;
  const completed = scenes.filter(scene => study.scenes[scene.id]?.done).length;
  const percent = Math.round(completed / scenes.length * 100);
  return <>
    <section className="hero">
      <div className="hero-content"><p className="eyebrow"><Sparkles size={15}/> WICKED (2024) · PART ONE</p>
        <h1>Wicked Trivia<br/>Study Lab</h1>
        <p>Rewatch the film, catch the details, and get ready for trivia night.</p>
        <div className="actions"><button className="gold" onClick={() => go('Rewatch guide')}><BookOpen size={17}/> Open rewatch guide</button><button className="on-dark" onClick={newNote}><Plus size={18}/> Add observation</button></div>
      </div>
    </section>
    <div className="overview-row">
      <Countdown/>
      <section className="panel progress-panel"><div className="section-title"><span className="icon sage"><Target size={22}/></span><div><h2>Rewatch progress</h2><p>{completed} of {scenes.length} scenes complete</p></div></div>
        <div className="progress-line"><progress value={completed} max={scenes.length} aria-label="Scene completion"/><strong>{percent}%</strong></div>
      </section>
    </div>
    <div className="stats">{[[Feather, study.notes.length, 'Observations', 'Notebook', 'rose'], [Star, mastered, 'Mastered', 'Flashcards', 'sage'], [Target, missed, 'Missed', 'Quiz', 'amber']].map(([Icon, count, label, page, tone]) => {
      const StatIcon = Icon as typeof Feather;
      return <button className="panel stat" key={String(label)} onClick={() => go(page as Page)}><span className={`icon ${tone}`}><StatIcon size={20}/></span><span><strong>{String(count)}</strong><small>{String(label)}</small></span><ArrowRight size={17} className="trailing"/></button>;
    })}</div>
    <section className="shortcuts"><h2>Pick up where you left off</h2><div className="overview-row">
      <button className="panel shortcut" onClick={() => go('Quiz')}><span className="icon sage"><CircleHelp size={22}/></span><span><b>Practice a five-question round</b><small>Multiple choice or self-graded free response</small></span><ArrowRight size={18} className="trailing"/></button>
      <button className="panel shortcut" onClick={() => go('Export')}><span className="icon rose"><ArrowDownToLine size={22}/></span><span><b>Export study data</b><small>Copy for ChatGPT or download a backup</small></span><ArrowRight size={18} className="trailing"/></button>
    </div></section>
  </>;
}
function readStudy() {
  try {
    const raw = localStorage.getItem(storageKey);
    let error = '';
    const study = loadStudy(raw, migrated => {
      try {
        if (localStorage.getItem(storageKey) === raw) localStorage.setItem(storageKey, JSON.stringify(migrated));
      } catch {
        error = 'The checklist update could not be saved yet. Export a backup if local saving continues to fail.';
      }
    });
    return { study, error, blocked: false };
  } catch {
    return { study: emptyStudy(), error: 'Saved data could not be loaded. Changes are held in memory. Export a backup before leaving, or restore a valid backup to resume local saving.', blocked: true };
  }
}
function App() {
  const [loaded] = useState(readStudy);
  const [study, setStudy] = useState(loaded.study);
  const [error, setError] = useState(loaded.error);
  const current = useRef({ study: loaded.study, blocked: loaded.blocked, unsaved: Boolean(loaded.error) });
  const [page, setPage] = useState(currentPage);
  const [noteScene, setNoteScene] = useState<string | null>(null);
  const [guideFocus, setGuideFocus] = useState('');
  useEffect(() => {
    function sync() { setPage(currentPage()); }
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  function go(next: Page) { setPage(next); location.hash = pageSlug(next); window.scrollTo(0, 0); }
  function save(next: Study, restore = false) {
    const state = current.current;
    state.study = next;
    setStudy(next);
    if (state.blocked && !restore) return true;
    if (restore) state.blocked = false;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      state.unsaved = false;
      setError('');
      return true;
    } catch {
      state.unsaved = true;
      setError('Local saving failed. Changes are held in memory. Download a JSON backup before leaving.');
      return false;
    }
  }
  function addQuestions(value: unknown) {
    const state = current.current;
    // A file read may finish after another tab or screen has saved an observation.
    const base = state.blocked || state.unsaved ? state.study : loadStudy(localStorage.getItem(storageKey));
    const result = importQuestions(value, base.questions);
    if (result.added) save({ ...base, questions: result.questions });
    return result;
  }
  function newNote(scene = '') { setGuideFocus(scene); setNoteScene(scene); go('Notebook'); }
  return <div className="shell">
    <aside className="sidebar"><a className="brand" href="#overview" onClick={() => go('Overview')}><span className="brand-mark"><BookOpenCheck size={24}/></span><span><b>Wicked Trivia</b><small>STUDY LAB</small></span></a>
      <nav aria-label="Study lab">{navigation.map(([item, Icon]) => <a key={item} href={'#' + pageSlug(item)} onClick={() => go(item)} aria-current={page === item ? 'page' : undefined}><Icon size={19}/><span>{item}</span></a>)}</nav>
      <div className="sidebar-footer"><Clock3 size={16}/><span>Progress stays in this browser. Clearing browser data can erase it.</span></div>
    </aside>
    <main>
      {error && <div role="alert" className="notice">{error}</div>}
      {page === 'Overview' && <Overview study={study} go={go} newNote={() => newNote()}/>}
      {page === 'Rewatch guide' && <Guide study={study} save={save} add={newNote} focus={guideFocus}/>}
      {page === 'Notebook' && <Notebook study={study} save={save} newScene={noteScene} clearNew={() => setNoteScene(null)} back={guideFocus ? () => { setNoteScene(null); go('Rewatch guide'); } : undefined}/>}
      {page === 'Question bank' && <Bank study={study} addQuestions={addQuestions}/>}
      {page === 'Quiz' && <Quiz study={study} save={save}/>}
      {page === 'Flashcards' && <Flashcards study={study} save={save}/>}
      {page === 'Export' && <Export study={study} restore={next => save(withBundledQuestions(migrateChecklist(next)), true)}/>}
      <footer>Wicked (2024) · Part One <span>Study data is stored on this device.</span></footer>
    </main>
  </div>;
}

createRoot(document.getElementById('root')!).render(<App/>);
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(console.warn);
  });
}
