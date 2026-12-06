import { LibraryHome } from './LibraryHome';
import { VocabDetail, VocabList } from './VocabViews';
import { GrammarDetail, GrammarList } from './GrammarViews';
import { WordPartDetail, WordPartList } from './WordPartViews';
import { SoundDetail, SoundList } from './SoundViews';
import { QuestionBank } from './QuestionViews';
import { DojoView } from './DojoView';

/** Sub-rute Library (#/library/<bagian>/<id>), dimuat sebagai satu chunk. */
export function LibraryRoutes({ parts }: { parts: string[] }) {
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
