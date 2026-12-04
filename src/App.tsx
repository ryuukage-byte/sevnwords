import { useEffect } from 'react';
import { GameProvider, useGame } from './state/GameContext';
import { navigate, useRoute } from './state/router';
import { BottomNav, Header, TABS, Toasts, type TabId } from './components/layout/Shell';
import { HomeView } from './views/HomeView';
import { WorldView } from './views/WorldView';
import { QuestsView } from './views/QuestsView';
import { RankView } from './views/RankView';
import { NotebookView } from './views/NotebookView';
import { MenuView } from './views/MenuView';
import { LibraryHome } from './views/library/LibraryHome';
import { VocabDetail, VocabList } from './views/library/VocabViews';
import { GrammarDetail, GrammarList } from './views/library/GrammarViews';
import { WordPartDetail, WordPartList } from './views/library/WordPartViews';
import { SoundDetail, SoundList } from './views/library/SoundViews';
import { QuestionBank } from './views/library/QuestionViews';
import { DojoView } from './views/library/DojoView';
import { RecallView } from './views/RecallView';
import { LearnView } from './views/LearnView';
import { PlacementView } from './views/PlacementView';
import { StatusView } from './views/StatusView';

const OVERLAYS = ['recall', 'learn', 'placement', 'status', 'welcome'];

function Library({ parts }: { parts: string[] }) {
  const [sec, id] = parts;
  switch (sec) {
    case 'vocab': return id ? <VocabDetail id={id} /> : <VocabList />;
    case 'grammar': return id ? <GrammarDetail id={id} /> : <GrammarList />;
    case 'wordparts': return id ? <WordPartDetail id={id} /> : <WordPartList />;
    case 'sounds': return id ? <SoundDetail id={id} /> : <SoundList />;
    case 'questions': return <QuestionBank />;
    case 'dojo': return <DojoView />;
    default: return <LibraryHome />;
  }
}

function Root() {
  const route = useRoute();
  const { save } = useGame();
  const [head, ...rest] = route;
  const isOverlay = OVERLAYS.includes(head ?? '');
  // tab yang tampil di belakang overlay
  const tab: TabId = (TABS.some((t) => t.id === head) ? head : 'home') as TabId;

  useEffect(() => {
    if (!save.stats.onboarded && head !== 'welcome' && head !== 'placement') navigate('welcome', true);
  }, [save.stats.onboarded, head]);

  useEffect(() => {
    if (!isOverlay) window.scrollTo(0, 0);
  }, [route.join('/'), isOverlay]); // eslint-disable-line react-hooks/exhaustive-deps

  let page;
  switch (tab) {
    case 'world': page = <WorldView sub={rest[0]} />; break;
    case 'quests': page = <QuestsView />; break;
    case 'rank': page = <RankView />; break;
    case 'library': page = <Library parts={rest} />; break;
    case 'notebook': page = <NotebookView />; break;
    case 'menu': page = <MenuView />; break;
    default: page = <HomeView />;
  }

  return (
    <>
      <Header />
      {page}
      <BottomNav active={tab} />
      {head === 'recall' && <RecallView />}
      {head === 'learn' && <LearnView itemId={rest[0]} />}
      {head === 'placement' && <PlacementView />}
      {head === 'welcome' && <PlacementView onboarding />}
      {head === 'status' && <StatusView />}
      <Toasts />
    </>
  );
}

export function App() {
  return (
    <GameProvider>
      <Root />
    </GameProvider>
  );
}
