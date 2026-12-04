import { describe, expect, it } from 'vitest';
import { comparative, ingForm, pastParticiple, pastTense, pluralize, superlative, thirdPerson } from './englishInflection';

// [kata, V2, V3, -ing, -s]
const VERBS: [string, string, string, string, string][] = [
  ['work', 'worked', 'worked', 'working', 'works'], ['play', 'played', 'played', 'playing', 'plays'],
  ['study', 'studied', 'studied', 'studying', 'studies'], ['try', 'tried', 'tried', 'trying', 'tries'],
  ['stop', 'stopped', 'stopped', 'stopping', 'stops'], ['plan', 'planned', 'planned', 'planning', 'plans'],
  ['like', 'liked', 'liked', 'liking', 'likes'], ['live', 'lived', 'lived', 'living', 'lives'],
  ['make', 'made', 'made', 'making', 'makes'], ['take', 'took', 'taken', 'taking', 'takes'],
  ['go', 'went', 'gone', 'going', 'goes'], ['do', 'did', 'done', 'doing', 'does'],
  ['have', 'had', 'had', 'having', 'has'], ['be', 'was', 'been', 'being', 'is'],
  ['watch', 'watched', 'watched', 'watching', 'watches'], ['wash', 'washed', 'washed', 'washing', 'washes'],
  ['fix', 'fixed', 'fixed', 'fixing', 'fixes'], ['miss', 'missed', 'missed', 'missing', 'misses'],
  ['buzz', 'buzzed', 'buzzed', 'buzzing', 'buzzes'], ['die', 'died', 'died', 'dying', 'dies'],
  ['lie', 'lay', 'lain', 'lying', 'lies'], ['tie', 'tied', 'tied', 'tying', 'ties'],
  ['see', 'saw', 'seen', 'seeing', 'sees'], ['agree', 'agreed', 'agreed', 'agreeing', 'agrees'],
  ['open', 'opened', 'opened', 'opening', 'opens'], ['visit', 'visited', 'visited', 'visiting', 'visits'],
  ['listen', 'listened', 'listened', 'listening', 'listens'], ['happen', 'happened', 'happened', 'happening', 'happens'],
  ['prefer', 'preferred', 'preferred', 'preferring', 'prefers'], ['admit', 'admitted', 'admitted', 'admitting', 'admits'],
  ['begin', 'began', 'begun', 'beginning', 'begins'], ['forget', 'forgot', 'forgotten', 'forgetting', 'forgets'],
  ['fix', 'fixed', 'fixed', 'fixing', 'fixes'], ['snow', 'snowed', 'snowed', 'snowing', 'snows'],
  ['enjoy', 'enjoyed', 'enjoyed', 'enjoying', 'enjoys'], ['carry', 'carried', 'carried', 'carrying', 'carries'],
  ['cry', 'cried', 'cried', 'crying', 'cries'], ['hope', 'hoped', 'hoped', 'hoping', 'hopes'],
  ['hop', 'hopped', 'hopped', 'hopping', 'hops'], ['use', 'used', 'used', 'using', 'uses'],
  ['need', 'needed', 'needed', 'needing', 'needs'], ['wait', 'waited', 'waited', 'waiting', 'waits'],
  ['rain', 'rained', 'rained', 'raining', 'rains'], ['cook', 'cooked', 'cooked', 'cooking', 'cooks'],
  ['clean', 'cleaned', 'cleaned', 'cleaning', 'cleans'], ['dance', 'danced', 'danced', 'dancing', 'dances'],
  ['write', 'wrote', 'written', 'writing', 'writes'], ['eat', 'ate', 'eaten', 'eating', 'eats'],
  ['run', 'ran', 'run', 'running', 'runs'], ['swim', 'swam', 'swum', 'swimming', 'swims'],
  ['sit', 'sat', 'sat', 'sitting', 'sits'], ['get', 'got', 'gotten', 'getting', 'gets'],
  ['put', 'put', 'put', 'putting', 'puts'], ['cut', 'cut', 'cut', 'cutting', 'cuts'],
  ['teach', 'taught', 'taught', 'teaching', 'teaches'], ['buy', 'bought', 'bought', 'buying', 'buys'],
  ['think', 'thought', 'thought', 'thinking', 'thinks'], ['bring', 'brought', 'brought', 'bringing', 'brings'],
  ['catch', 'caught', 'caught', 'catching', 'catches'], ['fly', 'flew', 'flown', 'flying', 'flies'],
  ['say', 'said', 'said', 'saying', 'says'], ['pay', 'paid', 'paid', 'paying', 'pays'],
  ['panic', 'panicked', 'panicked', 'panicking', 'panics'], ['picnic', 'picnicked', 'picnicked', 'picnicking', 'picnics'],
  ['travel', 'traveled', 'traveled', 'traveling', 'travels'], ['cancel', 'canceled', 'canceled', 'canceling', 'cancels'],
  ['visit', 'visited', 'visited', 'visiting', 'visits'], ['offer', 'offered', 'offered', 'offering', 'offers'],
  ['answer', 'answered', 'answered', 'answering', 'answers'], ['decide', 'decided', 'decided', 'deciding', 'decides'],
  ['recommend', 'recommended', 'recommended', 'recommending', 'recommends'], ['negotiate', 'negotiated', 'negotiated', 'negotiating', 'negotiates'],
  ['borrow', 'borrowed', 'borrowed', 'borrowing', 'borrows'], ['lend', 'lent', 'lent', 'lending', 'lends'],
  ['know', 'knew', 'known', 'knowing', 'knows'], ['learn', 'learned', 'learned', 'learning', 'learns'],
  ['mix', 'mixed', 'mixed', 'mixing', 'mixes'], ['show', 'showed', 'shown', 'showing', 'shows'],
  ['echo', 'echoed', 'echoed', 'echoing', 'echoes'], ['marry', 'married', 'married', 'marrying', 'marries'],
  ['obey', 'obeyed', 'obeyed', 'obeying', 'obeys'], ['shop', 'shopped', 'shopped', 'shopping', 'shops'],
  ['drop', 'dropped', 'dropped', 'dropping', 'drops'], ['jog', 'jogged', 'jogged', 'jogging', 'jogs'],
  ['rob', 'robbed', 'robbed', 'robbing', 'robs'], ['beg', 'begged', 'begged', 'begging', 'begs'],
];

const UK_VERBS: [string, string, string][] = [
  ['travel', 'travelled', 'travelling'], ['cancel', 'cancelled', 'cancelling'], ['label', 'labelled', 'labelling'],
  ['learn', 'learnt', 'learning'], ['dream', 'dreamt', 'dreaming'], ['spell', 'spelt', 'spelling'],
];

const PLURALS: [string, string][] = [
  ['book', 'books'], ['cat', 'cats'], ['bus', 'buses'], ['box', 'boxes'], ['watch', 'watches'], ['dish', 'dishes'],
  ['baby', 'babies'], ['city', 'cities'], ['day', 'days'], ['boy', 'boys'], ['key', 'keys'], ['child', 'children'],
  ['man', 'men'], ['woman', 'women'], ['person', 'people'], ['foot', 'feet'], ['tooth', 'teeth'], ['mouse', 'mice'],
  ['sheep', 'sheep'], ['fish', 'fish'], ['knife', 'knives'], ['wife', 'wives'], ['leaf', 'leaves'], ['potato', 'potatoes'],
  ['tomato', 'tomatoes'], ['hero', 'heroes'], ['photo', 'photos'], ['piano', 'pianos'], ['radio', 'radios'],
  ['information', 'information'], ['advice', 'advice'], ['crisis', 'crises'],
  ['family', 'families'], ['ticket', 'tickets'], ['class', 'classes'], ['church', 'churches'], ['toy', 'toys'],
];

const ADJ: [string, string, string][] = [
  ['big', 'bigger', 'biggest'], ['small', 'smaller', 'smallest'], ['tall', 'taller', 'tallest'], ['happy', 'happier', 'happiest'],
  ['busy', 'busier', 'busiest'], ['easy', 'easier', 'easiest'], ['nice', 'nicer', 'nicest'], ['large', 'larger', 'largest'],
  ['hot', 'hotter', 'hottest'], ['thin', 'thinner', 'thinnest'], ['good', 'better', 'best'], ['bad', 'worse', 'worst'],
  ['far', 'farther', 'farthest'], ['cheap', 'cheaper', 'cheapest'], ['old', 'older', 'oldest'], ['new', 'newer', 'newest'],
  ['beautiful', 'more beautiful', 'most beautiful'], ['expensive', 'more expensive', 'most expensive'],
  ['comfortable', 'more comfortable', 'most comfortable'], ['careful', 'more careful', 'most careful'],
  ['interesting', 'more interesting', 'most interesting'], ['difficult', 'more difficult', 'most difficult'],
  ['fast', 'faster', 'fastest'], ['slow', 'slower', 'slowest'], ['strong', 'stronger', 'strongest'],
];

describe('englishInflection golden', () => {
  it('memuat ≥ 200 kasus', () => {
    const total = VERBS.length * 4 + UK_VERBS.length * 2 + PLURALS.length + ADJ.length * 2;
    expect(total).toBeGreaterThanOrEqual(200);
  });
  for (const [v, v2, v3, ing, s] of VERBS) {
    it(`verb ${v}`, () => {
      expect(pastTense(v)).toBe(v2);
      expect(pastParticiple(v)).toBe(v3);
      expect(ingForm(v)).toBe(ing);
      expect(thirdPerson(v)).toBe(s);
    });
  }
  for (const [v, v2, ing] of UK_VERBS) {
    it(`verb UK ${v}`, () => {
      expect(pastTense(v, 'uk')).toBe(v2);
      expect(ingForm(v, 'uk')).toBe(ing);
    });
  }
  for (const [n, p] of PLURALS) {
    it(`plural ${n}`, () => expect(pluralize(n)).toBe(p));
  }
  for (const [a, c, s] of ADJ) {
    it(`adj ${a}`, () => {
      expect(comparative(a)).toBe(c);
      expect(superlative(a)).toBe(s);
    });
  }
});
