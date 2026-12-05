/** Kata kerja tak beraturan: [V1, V2, V3]. Varian dipisah "/" (US dulu, lalu UK). */
export const IRREGULAR_VERBS: [string, string, string][] = [
  ['arise', 'arose', 'arisen'], ['awake', 'awoke', 'awoken'], ['be', 'was/were', 'been'], ['bear', 'bore', 'borne'],
  ['beat', 'beat', 'beaten'], ['become', 'became', 'become'], ['begin', 'began', 'begun'], ['bend', 'bent', 'bent'],
  ['bet', 'bet', 'bet'], ['bind', 'bound', 'bound'], ['bite', 'bit', 'bitten'], ['bleed', 'bled', 'bled'],
  ['blow', 'blew', 'blown'], ['break', 'broke', 'broken'], ['breed', 'bred', 'bred'], ['bring', 'brought', 'brought'],
  ['build', 'built', 'built'], ['burn', 'burned/burnt', 'burned/burnt'], ['burst', 'burst', 'burst'], ['buy', 'bought', 'bought'],
  ['catch', 'caught', 'caught'], ['choose', 'chose', 'chosen'], ['come', 'came', 'come'], ['cost', 'cost', 'cost'],
  ['creep', 'crept', 'crept'], ['cut', 'cut', 'cut'], ['deal', 'dealt', 'dealt'], ['dig', 'dug', 'dug'],
  ['do', 'did', 'done'], ['draw', 'drew', 'drawn'], ['dream', 'dreamed/dreamt', 'dreamed/dreamt'], ['drink', 'drank', 'drunk'],
  ['drive', 'drove', 'driven'], ['eat', 'ate', 'eaten'], ['fall', 'fell', 'fallen'], ['feed', 'fed', 'fed'],
  ['feel', 'felt', 'felt'], ['fight', 'fought', 'fought'], ['find', 'found', 'found'], ['fly', 'flew', 'flown'],
  ['forbid', 'forbade', 'forbidden'], ['forget', 'forgot', 'forgotten'], ['forgive', 'forgave', 'forgiven'], ['freeze', 'froze', 'frozen'],
  ['get', 'got', 'gotten/got'], ['give', 'gave', 'given'], ['go', 'went', 'gone'], ['grow', 'grew', 'grown'],
  ['hang', 'hung', 'hung'], ['have', 'had', 'had'], ['hear', 'heard', 'heard'], ['hide', 'hid', 'hidden'],
  ['hit', 'hit', 'hit'], ['hold', 'held', 'held'], ['hurt', 'hurt', 'hurt'], ['keep', 'kept', 'kept'],
  ['know', 'knew', 'known'], ['lay', 'laid', 'laid'], ['lead', 'led', 'led'], ['learn', 'learned/learnt', 'learned/learnt'],
  ['leave', 'left', 'left'], ['lend', 'lent', 'lent'], ['let', 'let', 'let'], ['lie', 'lay', 'lain'],
  ['light', 'lit', 'lit'], ['lose', 'lost', 'lost'], ['make', 'made', 'made'], ['mean', 'meant', 'meant'],
  ['meet', 'met', 'met'], ['misunderstand', 'misunderstood', 'misunderstood'], ['pay', 'paid', 'paid'], ['put', 'put', 'put'],
  ['quit', 'quit', 'quit'], ['read', 'read', 'read'], ['rewrite', 'rewrote', 'rewritten'], ['ride', 'rode', 'ridden'],
  ['ring', 'rang', 'rung'], ['rise', 'rose', 'risen'], ['run', 'ran', 'run'], ['say', 'said', 'said'],
  ['see', 'saw', 'seen'], ['seek', 'sought', 'sought'], ['sell', 'sold', 'sold'], ['send', 'sent', 'sent'],
  ['set', 'set', 'set'], ['shake', 'shook', 'shaken'], ['shine', 'shone', 'shone'], ['shoot', 'shot', 'shot'],
  ['show', 'showed', 'shown'], ['shut', 'shut', 'shut'], ['sing', 'sang', 'sung'], ['sink', 'sank', 'sunk'],
  ['sit', 'sat', 'sat'], ['sleep', 'slept', 'slept'], ['slide', 'slid', 'slid'], ['speak', 'spoke', 'spoken'],
  ['spell', 'spelled/spelt', 'spelled/spelt'], ['spend', 'spent', 'spent'], ['spread', 'spread', 'spread'], ['stand', 'stood', 'stood'],
  ['steal', 'stole', 'stolen'], ['stick', 'stuck', 'stuck'], ['sting', 'stung', 'stung'], ['strike', 'struck', 'struck'],
  ['swear', 'swore', 'sworn'], ['sweep', 'swept', 'swept'], ['swim', 'swam', 'swum'], ['swing', 'swung', 'swung'],
  ['take', 'took', 'taken'], ['teach', 'taught', 'taught'], ['tear', 'tore', 'torn'], ['tell', 'told', 'told'],
  ['think', 'thought', 'thought'], ['throw', 'threw', 'thrown'], ['understand', 'understood', 'understood'], ['wake', 'woke', 'woken'],
  ['wear', 'wore', 'worn'], ['win', 'won', 'won'], ['write', 'wrote', 'written'],
];

export const IRREGULAR_PLURALS: Record<string, string> = {
  child: 'children', man: 'men', woman: 'women', person: 'people', foot: 'feet', tooth: 'teeth', goose: 'geese',
  mouse: 'mice', ox: 'oxen', sheep: 'sheep', fish: 'fish', deer: 'deer', series: 'series', species: 'species',
  knife: 'knives', wife: 'wives', life: 'lives', leaf: 'leaves', half: 'halves', wolf: 'wolves', shelf: 'shelves',
  thief: 'thieves', loaf: 'loaves', potato: 'potatoes', tomato: 'tomatoes', hero: 'heroes', echo: 'echoes',
  cactus: 'cacti', crisis: 'crises', analysis: 'analyses', phenomenon: 'phenomena', criterion: 'criteria',
};

/** Kata benda tak terhitung (tidak dijamakkan). */
export const UNCOUNTABLE = new Set([
  'information', 'advice', 'furniture', 'luggage', 'baggage', 'equipment', 'homework', 'news', 'knowledge', 'money',
  'water', 'rice', 'music', 'traffic', 'weather', 'research', 'evidence', 'bread',
]);

export const IRREGULAR_COMPARATIVES: Record<string, [string, string]> = {
  good: ['better', 'best'], well: ['better', 'best'], bad: ['worse', 'worst'], far: ['farther', 'farthest'],
  little: ['less', 'least'], many: ['more', 'most'], much: ['more', 'most'],
};
