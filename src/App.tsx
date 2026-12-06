import { Fragment, Suspense, useEffect, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { GameProvider, useGame } from './state/GameContext';
import { navigate, useRoute } from './state/router';
import { BottomNav, Header, Page, TABS, Toasts, type TabId } from './components/layout/Shell';
import { HomeView } from './views/HomeView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RoutedOverlay } from './components/ui/ViewportPortal';
import { CeremonyHost } from './components/fx/Ceremony';
import { RewardFloats } from './components/fx/RewardFloats';
import { lazyWithRetry } from './utils/lazyWithRetry';

// Home dimuat langsung; modul lain dipecah per chunk dan dimuat saat dibuka (dengan percobaan ulang).
const WorldView = lazyWithRetry(() => import('./views/WorldView'), 'WorldView');
const QuestsView = lazyWithRetry(() => import('./views/QuestsView'), 'QuestsView');
const RankView = lazyWithRetry(() => import('./views/RankView'), 'RankView');
const NotebookView = lazyWithRetry(() => import('./views/NotebookView'), 'NotebookView');
const MenuView = lazyWithRetry(() => import('./views/MenuView'), 'MenuView');
const Library = lazyWithRetry(() => import('./views/library/LibraryRoutes'), 'LibraryRoutes');
const RecallView = lazyWithRetry(() => import('./views/RecallView'), 'RecallView');
const LearnView = lazyWithRetry(() => import('./views/LearnView'), 'LearnView');
const PlacementView = lazyWithRetry(() => import('./views/PlacementView'), 'PlacementView');
const StatusView = lazyWithRetry(() => import('./views/StatusView'), 'StatusView');

const OVERLAYS = ['recall', 'learn', 'placement', 'status', 'welcome'];

const LABELS: Record<TabId, string> = { home: 'Home', world: 'World', quests: 'Quests', rank: 'Rank', library: 'Perpustakaan', notebook: 'Notebook', menu: 'Menu' };

/** Placeholder ringan selama chunk modul diunduh. */
function PageLoading() {
  return (
    <Page>
      <div className="flex flex-col items-center gap-3 py-16" role="status" aria-live="polite">
        <div className="bar w-40"><span className="boot-bar" style={{ width: '33%' }} /></div>
        <div className="mono text-ink-3 text-[11px]">Membuka halaman…</div>
      </div>
    </Page>
  );
}

function Overlay({ children, label }: { children: ReactNode; label: string }) {
  return (
    <RoutedOverlay>
      <ErrorBoundary label={label}>
        <Suspense fallback={null}>{children}</Suspense>
      </ErrorBoundary>
    </RoutedOverlay>
  );
}

function Root() {
  const route = useRoute();
  const { save } = useGame();
  const [head, ...rest] = route;
  const isOverlay = OVERLAYS.includes(head ?? '');
  // tab yang tampil di belakang overlay
  const tab: TabId = (TABS.some((t) => t.id === head) ? head : 'home') as TabId;
  const pageKey = isOverlay ? 'home' : route.join('/') || 'home';

  useEffect(() => {
    if (!save.stats.onboarded && head !== 'welcome' && head !== 'placement') navigate('welcome', true);
  }, [save.stats.onboarded, head]);

  useEffect(() => {
    if (!isOverlay) window.scrollTo(0, 0);
  }, [pageKey, isOverlay]);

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
      <ErrorBoundary label={LABELS[tab]} resetKey={pageKey}>
        <Suspense fallback={<PageLoading />}>
          <Fragment key={pageKey}>{page}</Fragment>
        </Suspense>
      </ErrorBoundary>
      <BottomNav active={tab} />
      <AnimatePresence>
        {head === 'recall' && <Overlay key="recall" label="Recall"><RecallView /></Overlay>}
        {head === 'learn' && <Overlay key="learn" label="Belajar"><LearnView itemId={rest[0]} /></Overlay>}
        {head === 'placement' && <Overlay key="placement" label="Tes Level"><PlacementView /></Overlay>}
        {head === 'welcome' && <Overlay key="welcome" label="Panduan awal"><PlacementView onboarding /></Overlay>}
        {head === 'status' && <Overlay key="status" label="Kartu Status"><StatusView /></Overlay>}
      </AnimatePresence>
      <RewardFloats />
      <CeremonyHost />
      <Toasts />
    </>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <Root />
      </GameProvider>
    </MotionConfig>
  );
}
