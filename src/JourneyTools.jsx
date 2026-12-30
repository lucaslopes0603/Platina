import React, { useRef, useState } from 'react';
import { Download, Upload, Link2 } from 'lucide-react';
import { MAX_BACKUP_BYTES, createJourneyBackup, parseJourneyBackup, planJourneyRestore, persistJourney } from './journey.mjs';

function download(value, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function JourneyBackup({ getCurrent, onRestored, notify }) {
  const [preview, setPreview] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const request = useRef(0);
  const [recovery, setRecovery] = useState(() => Boolean(localStorage.getItem('platina-recovery-v1')));
  const current = getCurrent();
  const plan = preview ? planJourneyRestore(current, preview) : null;
  return <section className="journey-backup" aria-labelledby="backup-heading">
    <h3 id="backup-heading">Sua jornada em segurança</h3>
    <p>O backup inclui biblioteca, roadmaps e anotações. Guarde o arquivo em um lugar privado.</p>
    <button className="button secondary" onClick={() => { download(createJourneyBackup(getCurrent()), 'minha-jornada-platina.json'); notify('Sua jornada e anotações foram exportadas.'); }}>
      <Download size={15}/> Exportar minha jornada
    </button>
    <label className="field-label">Importar backup da jornada
      <input type="file" accept=".json,application/json" disabled={busy} onChange={async (e) => {
        const file = e.target.files?.[0]; e.target.value = '';
        const version = ++request.current;
        setPreview(null); setError('');
        if (!file) return;
        setBusy(true);
        try {
          if (file.size > MAX_BACKUP_BYTES) throw new Error('Escolha um backup JSON de até 8 MB.');
          const backup = parseJourneyBackup(await file.text());
          if (version === request.current) setPreview(backup);
        } catch (cause) { if (version === request.current) setError(cause.message); }
        finally { if (version === request.current) setBusy(false); }
      }}/>
    </label>
    {busy && <p role="status">Conferindo o arquivo…</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {plan && <div className="backup-preview" role="region" aria-label="Prévia da restauração">
      <h4>Confira antes de mesclar</h4>
      <p>Backup de {new Date(preview.exportedAt).toLocaleDateString('pt-BR')}.</p>
      <ul>
        <li>{plan.summary.gamesAdded} jogos serão adicionados; {plan.summary.gamesKept} já existentes serão preservados.</li>
        <li>{plan.summary.roadmapsAdded} roadmaps serão adicionados; {plan.summary.roadmapsKept} já existentes serão preservados.</li>
        {plan.summary.roadmapsSkipped > 0 && <li>{plan.summary.roadmapsSkipped} roadmaps não serão importados porque não correspondem à lista PSN vinculada. O arquivo original continua intacto.</li>}
        <li>{plan.summary.notesAdded} anotações serão recuperadas; {plan.summary.notesKept} anotações atuais serão preservadas.</li>
      </ul>
      <p>A conexão PlayStation e a preferência de spoilers atuais serão mantidas. Conteúdo existente não será substituído. Uma cópia anterior ficará disponível para baixar.</p>
      <div className="journey-actions">
        <button className="button primary" onClick={() => {
          try {
            const before = getCurrent(), freshPlan = planJourneyRestore(before, preview);
            persistJourney(localStorage, freshPlan.next, before);
            onRestored(freshPlan.next); setPreview(null); setRecovery(true); setError(''); notify('Backup mesclado. Seus dados atuais foram preservados.');
          } catch (cause) { setError(cause.message); }
        }}><Upload size={15}/> Mesclar backup</button>
        <button className="button secondary" onClick={() => { request.current++; setPreview(null); setError(''); }}>Cancelar importação</button>
      </div>
    </div>}
    {recovery && <button className="text-button" onClick={() => {
      try { const saved = parseJourneyBackup(localStorage.getItem('platina-recovery-v1')); download(saved, 'jornada-anterior-platina.json'); }
      catch { setError('A cópia anterior não pôde ser lida. Exporte a jornada atual antes de continuar.'); }
    }}><Download size={14}/> Baixar cópia anterior</button>}
  </section>;
}

export function LinkPsnGame({ source, library, onLink }) {
  const candidates = Object.values(library).map((entry) => entry.game).filter((game) => game?.npCommunicationId && game.platform !== 'PS4');
  const [target, setTarget] = useState(''), [confirmed, setConfirmed] = useState(false), [error, setError] = useState('');
  return <form onSubmit={(e) => {
    e.preventDefault(); setError('');
    if (!target || !confirmed) return;
    try { onLink(source, target); } catch (cause) { setError(cause.message); }
  }}>
    <p>Vincule <strong>{source.title}</strong> à mesma edição de um jogo importado. O progresso da PSN será mantido e favoritos e anotações do catálogo serão preservados.</p>
    {!candidates.length ? <p className="notice">Importe sua biblioteca PlayStation antes de vincular um jogo.</p> : <>
      <label className="field-label">Jogo da sua biblioteca PSN
        <select required value={target} onChange={(e) => { setTarget(e.target.value); setConfirmed(false); setError(''); }}>
          <option value="">Selecione a mesma edição</option>
          {candidates.sort((a,b) => a.title.localeCompare(b.title, 'pt-BR')).map((game) => <option key={game.id} value={game.id}>{game.title} · PS5 · {game.total || game.trophies?.length || '—'} troféus</option>)}
        </select>
      </label>
      <label className="link-confirm"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)}/> Conferi o título e confirmo que são o mesmo jogo e a mesma edição PS5.</label>
      <p className="field-help">Listas PS4, remasters e edições com troféus diferentes precisam continuar separadas. Se houver dois roadmaps salvos, o vínculo será bloqueado para preservar ambos.</p>
      <button className="button primary" disabled={!target || !confirmed}><Link2 size={16}/> Confirmar vínculo</button>
    </>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </form>;
}
