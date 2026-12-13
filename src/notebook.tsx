import { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, Feather, Plus, Search } from 'lucide-react';
import { categories, confidence, filmReference, scenes, screenplayReference } from './content.ts';
import { emptyScene, sceneName } from './study.ts';
import type { Note, SceneStudy, Study } from './study.ts';

type Props = { study: Study; save: (study: Study) => void };
export function Guide({ study, save, add, focus }: Props & { add: (scene: string) => void; focus: string }) {
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView({ block: 'start' }); }, [focus]);
  return <><header className="page-header"><h1>Rewatch guide</h1><p>Follow the film in order. Check off details as you investigate and record approximate times in your observations.</p></header>
    <div className="stack">{scenes.map((scene, index) => {
      const entry = study.scenes[scene.id] ?? emptyScene;
      const update = (change: Partial<SceneStudy>) => save({ ...study, scenes: { ...study.scenes, [scene.id]: { ...entry, ...change } } });
      const count = study.notes.filter(note => note.scene === scene.id).length;
      return <details key={scene.id} id={scene.id} className="panel scene" open={focus === scene.id || undefined}>
        <summary><span className={`icon ${entry.done ? 'sage' : 'amber'}`}><BookOpen size={19}/></span><span><strong>{index + 1}. {scene.title}</strong><small>{scene.context}</small></span><span className="scene-status">{entry.done ? 'Complete' : `${entry.checks.length}/${scene.prompts.length}`}</span><ChevronDown size={18}/></summary>
        <div className="scene-body">
          {scene.prompts.map((prompt, check) => <label className="check" key={prompt}><input type="checkbox" checked={entry.checks.includes(check)} onChange={event => update({ checks: event.target.checked ? [...entry.checks, check] : entry.checks.filter(item => item !== check) })}/>{prompt}</label>)}
          <label>Scene notes<textarea rows={3} value={entry.notes} placeholder="Write notes here. Changes save as you type." onChange={event => update({ notes: event.target.value })}/></label>
          <div className="actions"><button onClick={() => add(scene.id)}><Plus size={17}/> Add observation</button><label className="check"><input type="checkbox" checked={entry.done} onChange={event => update({ done: event.target.checked })}/> Mark scene complete</label>{count > 0 && <small>{count} recorded</small>}</div>
        </div>
      </details>;
    })}</div><p className="muted">Sequence references · <a href={filmReference} target="_blank" rel="noreferrer">Wicked (2024) plot summary</a> · <a href={screenplayReference} target="_blank" rel="noreferrer">2024 screenplay</a></p></>;
}
const blank = (scene: string): Note => ({ id: crypto.randomUUID(), scene, timestamp: '', observation: '', category: categories[2], prompt: '', answer: '', confidence: confidence[0], source: '' });
export function Notebook({ study, save, newScene, clearNew, back }: Props & { newScene: string | null; clearNew: () => void; back?: () => void }) {
  const [draft, setDraft] = useState<Note | null>(() => newScene === null ? null : blank(newScene));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sceneFilter, setSceneFilter] = useState('');
  const [confidenceFilter, setConfidenceFilter] = useState('');
  const [deleted, setDeleted] = useState<Note | null>(null);
  const [status, setStatus] = useState('');
  function close() { setDraft(null); clearNew(); }
  const visible = study.notes.filter(note => (!category || note.category === category) &&
    (!sceneFilter || (sceneFilter === 'general' ? !note.scene : note.scene === sceneFilter)) &&
    (!confidenceFilter || note.confidence === confidenceFilter) &&
    [note.observation, note.timestamp, note.prompt, note.answer, note.source, sceneName(note.scene)].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const field = (key: keyof Note, value: string) => setDraft(previous => previous && ({ ...previous, [key]: value }));
  return <><header className="page-header split"><div><h1>Observation notebook</h1><p>Capture details during your rewatch and turn them into trivia questions.</p></div><button onClick={() => { setDraft(blank('')); setStatus(''); }} disabled={Boolean(draft)}><Plus size={18}/> Add observation</button></header>
    {back && <p><button className="secondary" onClick={() => { if (!draft || ![draft.timestamp, draft.observation, draft.prompt, draft.answer, draft.source].some(value => value.trim()) || confirm('Discard this observation draft?')) back(); }}>Back to scene</button></p>}
    {draft && <form className="panel form" onSubmit={event => {
      event.preventDefault();
      if (!draft.observation.trim()) return;
      const notes = study.notes.some(note => note.id === draft.id) ? study.notes.map(note => note.id === draft.id ? draft : note) : [draft, ...study.notes];
      save({ ...study, notes }); close(); setStatus('Observation saved.');
    }}>
      <h2>{study.notes.some(note => note.id === draft.id) ? 'Edit observation' : 'New observation'}</h2>
      <label>Observation<textarea rows={3} autoFocus required value={draft.observation} placeholder="What did you notice?" onChange={event => field('observation', event.target.value)}/></label>
      <div className="fields"><label>Scene<select value={draft.scene} onChange={event => field('scene', event.target.value)}><option value="">General / unsorted</option>{scenes.map(scene => <option key={scene.id} value={scene.id}>{scene.title}</option>)}</select></label>
        <label>Approximate timestamp<input placeholder="e.g. 1:02:30" value={draft.timestamp} onChange={event => field('timestamp', event.target.value)}/></label>
        <label>Category<select value={draft.category} onChange={event => field('category', event.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Confidence<select value={draft.confidence} onChange={event => field('confidence', event.target.value)}>{confidence.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Potential trivia question<input value={draft.prompt} onChange={event => field('prompt', event.target.value)}/></label>
        <label>Answer<input value={draft.answer} onChange={event => field('answer', event.target.value)}/></label></div>
      <label>Source or verification note <small>(optional)</small><input value={draft.source} onChange={event => field('source', event.target.value)}/></label>
      <div className="actions"><button>Save observation</button><button type="button" className="secondary" onClick={close}>Cancel</button></div>
    </form>}
    <div className="filters"><label><Search size={16}/> Search observations<input type="search" value={search} onChange={event => setSearch(event.target.value)}/></label>
      <label>Scene<select value={sceneFilter} onChange={event => setSceneFilter(event.target.value)}><option value="">All scenes</option><option value="general">General / unsorted</option>{scenes.map(scene => <option key={scene.id} value={scene.id}>{scene.title}</option>)}</select></label>
      <label>Category<select value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Confidence<select value={confidenceFilter} onChange={event => setConfidenceFilter(event.target.value)}><option value="">All levels</option>{confidence.map(item => <option key={item}>{item}</option>)}</select></label></div>
    <div className="actions" role="status">{status}{deleted && <button className="secondary" onClick={() => { save({ ...study, notes: [deleted, ...study.notes] }); setDeleted(null); setStatus('Observation restored.'); }}>Undo deletion</button>}</div>
    <div className="stack">{visible.length === 0 && <div className="panel empty"><Feather size={26}/><p>{study.notes.length ? 'No observations match these filters.' : 'Your observations will appear here.'}</p></div>}
      {visible.map(note => <article className="panel entry" key={note.id}><small>{sceneName(note.scene)}{note.timestamp && ` · ${note.timestamp}`} · {note.category} · {note.confidence}</small>
        <p className="preserve">{note.observation}</p>{note.prompt && <p><b>Potential question</b> {note.prompt}</p>}{note.answer && <p><b>Answer</b> {note.answer}</p>}{note.source && <p><b>Source</b> {note.source}</p>}
        <div className="actions"><button disabled={Boolean(draft)} className="secondary" onClick={() => { setDraft(note); window.scrollTo(0, 0); }}>Edit</button><button disabled={Boolean(draft)} className="secondary danger" onClick={() => {
          if (confirm('Delete this observation?')) { save({ ...study, notes: study.notes.filter(item => item.id !== note.id) }); setDeleted(note); setStatus('Observation deleted.'); }
        }}>Delete</button></div>
      </article>)}</div>
  </>;
}
