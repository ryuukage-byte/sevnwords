import { useMemo, useState } from 'react';
import { Hammer } from 'lucide-react';
import { Page } from '../../components/layout/Shell';
import { AudioButton, Chip, Panel, PanelTitle, Seg, SubHeader } from '../../components/ui/common';
import { useGame } from '../../state/GameContext';
import { goBack } from '../../state/router';
import { comparative, ingForm, irregularVerbList, isIrregularVerb, isUncountable, pastParticiple, pastTense, pluralize, superlative, thirdPerson } from '../../engine/morphology/englishInflection';
import { lemmatize } from '../../engine/morphology/lemmatize';
import { gradeSpelling } from '../../engine/spelling/grade';
import { bumpQuest } from '../../engine/actions';
import { pick } from '../../utils/random';
import { sfx } from '../../utils/audio';

const COMMON = ['be', 'have', 'do', 'go', 'get', 'make', 'say', 'see', 'come', 'take', 'know', 'think', 'give', 'find', 'tell', 'become', 'leave', 'feel', 'bring', 'begin', 'keep', 'hold', 'write', 'stand', 'hear', 'let', 'mean', 'set', 'meet', 'run', 'pay', 'sit', 'speak', 'lie', 'lead', 'read', 'grow', 'lose', 'fall', 'send', 'build', 'understand', 'draw', 'break', 'spend', 'cut', 'rise', 'drive', 'buy', 'wear', 'choose', 'eat', 'teach', 'catch', 'fly', 'forget', 'sing', 'swim', 'drink', 'sleep', 'win', 'throw', 'steal', 'hide', 'ride', 'lend'];

export function DojoView() {
  const [tab, setTab] = useState<'latihan' | 'sandbox' | 'tabel'>('latihan');
  return (
    <Page>
      <SubHeader crumb="Verb Forms Dojo" onBack={() => goBack('library')} />
      <Panel stitched><PanelTitle icon={<Hammer size={20} />} title="Verb Forms Dojo" subtitle="Irregular verbs (V1 · V2 · V3), -ing, -s, jamak, dan perbandingan." /></Panel>
      <Seg value={tab} onChange={setTab} options={[{ value: 'latihan', label: 'Latihan' }, { value: 'sandbox', label: 'Sandbox' }, { value: 'tabel', label: 'Tabel' }]} />
      {tab === 'latihan' && <DojoDrill />}
      {tab === 'sandbox' && <Sandbox />}
      {tab === 'tabel' && <VerbTable />}
    </Page>
  );
}

function DojoDrill() {
  const { save, update, award } = useGame();
  const verbs = useMemo(() => irregularVerbList().filter((v) => COMMON.includes(v.v1)), []);
  const [cur, setCur] = useState(() => pick(verbs));
  const [v2, setV2] = useState('');
  const [v3, setV3] = useState('');
  const [res, setRes] = useState<{ ok2: boolean; ok3: boolean } | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const accept = (s: string) => s.split('/');

  const check = () => {
    const ok2 = accept(cur.v2).some((a) => gradeSpelling(v2, a, cur.v2.split('/')).correct) || (cur.v1 === 'be' && ['was', 'were', 'was/were'].includes(v2.trim().toLowerCase()));
    const ok3 = accept(cur.v3).some((a) => gradeSpelling(v3, a, cur.v3.split('/')).correct);
    setRes({ ok2, ok3 });
    setScore((s) => ({ right: s.right + (ok2 && ok3 ? 1 : 0), total: s.total + 1 }));
    update((s) => bumpQuest(s, 'spelling'));
    if (save.settings.sfx) sfx(ok2 && ok3 ? 'ok' : 'bad');
    if (ok2 && ok3) award('verb_forms_dojo', `${cur.v1}|v2v3`, 12);
  };
  const next = () => { setCur(pick(verbs.filter((v) => v.v1 !== cur.v1))); setV2(''); setV3(''); setRes(null); };

  return (
    <>
      <Panel stitched className="text-center">
        <div className="crumb">V1 → V2 · V3 · skor {score.right}/{score.total}</div>
        <div className="mt-2 flex items-center justify-center gap-3"><span className="serif text-[40px]">{cur.v1}</span><AudioButton text={cur.v1} size={44} /></div>
      </Panel>
      <form className="grid grid-cols-2 gap-2" onSubmit={(e) => { e.preventDefault(); if (res) next(); else check(); }}>
        <label className="field flex-col !items-stretch !gap-0 !py-2"><span className="crumb">V2 (past)</span><input value={v2} onChange={(e) => setV2(e.target.value)} disabled={!!res} autoCapitalize="off" autoCorrect="off" spellCheck={false} className="mono" aria-label="V2" /></label>
        <label className="field flex-col !items-stretch !gap-0 !py-2"><span className="crumb">V3 (past participle)</span><input value={v3} onChange={(e) => setV3(e.target.value)} disabled={!!res} autoCapitalize="off" autoCorrect="off" spellCheck={false} className="mono" aria-label="V3" /></label>
        <button type="submit" className="btn col-span-2" disabled={!res && (!v2.trim() || !v3.trim())}>{res ? 'Kata berikutnya' : 'Periksa'}</button>
      </form>
      {res && (
        <Panel>
          <div className="flex justify-between text-[15px]"><span>V2: <b className="mono">{cur.v2}</b></span><span style={{ color: res.ok2 ? 'var(--color-state-success)' : 'var(--oxblood-accent)' }}>{res.ok2 ? 'benar' : `kamu: ${v2 || '—'}`}</span></div>
          <div className="flex justify-between text-[15px]"><span>V3: <b className="mono">{cur.v3}</b></span><span style={{ color: res.ok3 ? 'var(--color-state-success)' : 'var(--oxblood-accent)' }}>{res.ok3 ? 'benar' : `kamu: ${v3 || '—'}`}</span></div>
          {(cur.v2.includes('/') || cur.v3.includes('/')) && <div className="text-ink-2 mt-1 text-[12.5px]">Bentuk setelah "/" lazim di bahasa Inggris UK; keduanya diterima.</div>}
        </Panel>
      )}
    </>
  );
}

function Sandbox() {
  const { save } = useGame();
  const [w, setW] = useState('study');
  const word = w.trim().toLowerCase();
  const lemma = word ? lemmatize(word) : '';
  const a = save.settings.accent;
  return (
    <>
      <label className="field"><span className="crumb">Kata</span><input value={w} onChange={(e) => setW(e.target.value)} autoCapitalize="off" spellCheck={false} aria-label="Kata untuk diinfleksikan" /></label>
      {word && (
        <>
          {lemma !== word && <Panel><div className="text-[14px]">Bentuk dasar (lemma) dari <b>{word}</b>: <b className="text-primary">{lemma}</b></div></Panel>}
          <Panel>
            <div className="crumb mb-2">Sebagai kata kerja {isIrregularVerb(lemma) && <Chip color="var(--oxblood-accent)">IRREGULAR</Chip>}</div>
            <Grid rows={[['V1', lemma], ['V2', pastTense(lemma, a)], ['V3', pastParticiple(lemma, a)], ['-ing', ingForm(lemma, a)], ['he/she/it', thirdPerson(lemma)]]} />
          </Panel>
          <Panel>
            <div className="crumb mb-2">Sebagai kata benda / sifat</div>
            <Grid rows={[['jamak', isUncountable(lemma) ? 'tak terhitung' : pluralize(lemma)], ['lebih …', comparative(lemma)], ['paling …', superlative(lemma)]]} />
            <div className="text-ink-3 mt-2 text-[12px]">Sandbox menerapkan aturan umum; tidak semua kata punya semua bentuk (mis. kata kerja tidak punya bentuk jamak).</div>
          </Panel>
        </>
      )}
    </>
  );
}

function Grid({ rows }: { rows: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {rows.map(([k, v]) => <div key={k} className="panel-inset flex items-center justify-between p-3"><span className="text-ink-2 text-[12px]">{k}</span><span className="mono text-[15px]">{v}</span></div>)}
    </div>
  );
}

function VerbTable() {
  const list = irregularVerbList();
  return (
    <Panel>
      <div className="crumb mb-2">{list.length} irregular verbs</div>
      <table className="w-full text-[14px]">
        <thead><tr className="text-ink-2 text-left"><th className="font-normal">V1</th><th className="font-normal">V2</th><th className="font-normal">V3</th></tr></thead>
        <tbody>{list.map((v) => <tr key={v.v1} className="border-t border-dotted" style={{ borderColor: 'var(--rule)' }}><td className="py-1 font-bold">{v.v1}</td><td className="mono">{v.v2}</td><td className="mono">{v.v3}</td></tr>)}</tbody>
      </table>
    </Panel>
  );
}
