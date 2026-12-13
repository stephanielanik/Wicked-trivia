import { useState } from 'react';
import { Copy, Download, Upload } from 'lucide-react';
import { exportMarkdown, parseBackup } from './study.ts';
import type { Study } from './study.ts';

export function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
const downloadBackup = (study: Study) => download('wicked-study-backup.json', JSON.stringify(study, null, 2), 'application/json');
export function Export({ study, restore }: { study: Study; restore: (study: Study) => boolean }) {
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState<Study | null>(null);
  const [show, setShow] = useState(false);
  const markdown = exportMarkdown(study);
  return <><header className="page-header"><h1>Export study data</h1><p>Take your notes and practice history to ChatGPT or keep a portable backup.</p></header>
    <section className="panel form"><h2>For ChatGPT</h2><p>The Markdown export includes your scene notes, observations, quiz results, weak categories and research questions.</p>
      <div className="actions"><button onClick={async () => {
        try { await navigator.clipboard.writeText(markdown); setStatus('Copied for ChatGPT.'); }
        catch { setShow(true); setStatus('Clipboard access was unavailable. Select and copy the text below.'); }
      }}><Copy size={18}/> Copy for ChatGPT</button>
        <button className="secondary" onClick={() => download('wicked-study-notes.md', markdown, 'text/markdown;charset=utf-8')}><Download size={18}/> Download Markdown</button>
        <button className="secondary" onClick={() => setShow(!show)}>{show ? 'Hide preview' : 'Preview export'}</button></div>
      {show && <label>Markdown export<textarea rows={12} readOnly value={markdown} onFocus={event => event.target.select()}/></label>}
    </section>
    <section className="panel form"><h2>JSON backup and restore</h2><p>Clearing browser data can erase your progress. Keep a JSON backup to move your work between devices or recover it later.</p>
      <div className="actions"><button onClick={() => downloadBackup(study)}><Download size={18}/> Download JSON backup</button></div>
      <label><Upload size={16}/> Choose a backup to restore<input type="file" accept=".json,application/json" onChange={async event => {
        const input = event.currentTarget;
        const file = input.files?.[0]; input.value = '';
        setPending(null); setStatus('');
        if (file) try { setPending(parseBackup(JSON.parse(await file.text()))); }
        catch (error) { setStatus(error instanceof SyntaxError ? 'The selected file is not valid JSON.' : (error as Error).message); }
      }}/></label>
      {pending && <div className="notice"><p>Restore {pending.notes.length} observations, {pending.questions.length} questions and {pending.rounds.length} rounds? This replaces all current study data. Download your current backup first to keep a copy.</p>
        <div className="actions"><button onClick={() => { setStatus(restore(pending) ? 'Backup restored.' : 'Backup loaded in memory. Local saving failed.'); setPending(null); }}>Replace with backup</button><button className="secondary" onClick={() => setPending(null)}>Cancel</button></div></div>}
    </section><p role="status">{status}</p>
  </>;
}
