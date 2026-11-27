import {
  ExtractedFeature,
  NlpPipelineTrace,
  SentimentAnalysisResult,
  SentimentLabel,
  SentimentScores,
} from '../types/sentiment';

/**
 * Contraction dictionary expanded during Step 1 (Text Cleaning)
 * so negation cues like "wasn't" and "didn't" are explicitly preserved.
 */
const CONTRACTIONS: Record<string, string> = {
  "aren't": 'are not',
  "can't": 'can not',
  "cannot": 'can not',
  "couldn't": 'could not',
  "didn't": 'did not',
  "doesn't": 'does not',
  "don't": 'do not',
  "hadn't": 'had not',
  "hasn't": 'has not',
  "haven't": 'have not',
  "he'd": 'he would',
  "he'll": 'he will',
  "he's": 'he is',
  "i'd": 'i would',
  "i'll": 'i will',
  "i'm": 'i am',
  "i've": 'i have',
  "isn't": 'is not',
  "it'd": 'it would',
  "it'll": 'it will',
  "it's": 'it is',
  "let's": 'let us',
  "mightn't": 'might not',
  "mustn't": 'must not',
  "shan't": 'shall not',
  "she'd": 'she would',
  "she'll": 'she will',
  "she's": 'she is',
  "shouldn't": 'should not',
  "that's": 'that is',
  "there's": 'there is',
  "they'd": 'they would',
  "they'll": 'they will',
  "they're": 'they are',
  "they've": 'they have',
  "wasn't": 'was not',
  "we'd": 'we would',
  "we'll": 'we will',
  "we're": 'we are',
  "we've": 'we have',
  "weren't": 'were not',
  "what's": 'what is',
  "where's": 'where is',
  "who's": 'who is',
  "won't": 'will not',
  "wouldn't": 'would not',
  "you'd": 'you would',
  "you'll": 'you will',
  "you're": 'you are',
  "you've": 'you have',
};

/**
 * Standard English stop words (NLTK-aligned).
 * Negation cues, intensifiers, and contrastive conjunctions are deliberately
 * excluded from removal because they carry critical sentiment structure.
 */
const STOP_WORDS = new Set<string>([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and',
  'any', 'are', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below',
  'between', 'both', 'by', 'can', 'could', 'did', 'do', 'does', 'doing', 'down',
  'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have',
  'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his',
  'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me',
  'more', 'most', 'my', 'myself', 'now', 'of', 'off', 'on', 'once', 'only',
  'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same',
  'she', 'should', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs',
  'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those',
  'through', 'to', 'too', 'under', 'until', 'up', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with',
  'would', 'you', 'your', 'yours', 'yourself', 'yourselves',
  // Domain-neutral structural nouns often present in reviews
  'movie', 'film', 'cinema', 'watch', 'watched', 'watching', 'scenes', 'scene',
  'story', 'plot', 'acting', 'actor', 'actors', 'character', 'characters',
]);

/**
 * Explicit lemmatization map for common movie review inflections.
 */
const LEMMA_MAP: Record<string, string> = {
  amazingly: 'amazing',
  amazes: 'amaze',
  amazed: 'amaze',
  disappointing: 'disappoint',
  disappointed: 'disappoint',
  disappoints: 'disappoint',
  disappointment: 'disappoint',
  wasted: 'waste',
  wasting: 'waste',
  wastes: 'waste',
  wasteful: 'waste',
  bored: 'boring',
  boringly: 'boring',
  bores: 'boring',
  wonderfully: 'wonderful',
  fantastically: 'fantastic',
  brilliantly: 'brilliant',
  terribly: 'terrible',
  horribly: 'horrible',
  awfully: 'awful',
  loved: 'love',
  loves: 'love',
  loving: 'love',
  lovely: 'love',
  hated: 'hate',
  hates: 'hate',
  hating: 'hate',
  hateful: 'hate',
  enjoyed: 'enjoy',
  enjoys: 'enjoy',
  enjoying: 'enjoy',
  enjoyable: 'enjoy',
  liked: 'like',
  likes: 'like',
  liking: 'like',
  disliked: 'dislike',
  dislikes: 'dislike',
  disliking: 'dislike',
  failed: 'fail',
  fails: 'fail',
  failing: 'fail',
  failure: 'fail',
  ruined: 'ruin',
  ruins: 'ruin',
  ruining: 'ruin',
  recommended: 'recommend',
  recommends: 'recommend',
  recommending: 'recommend',
  entertained: 'entertain',
  entertains: 'entertain',
  entertaining: 'entertain',
  entertainment: 'entertain',
  thrilled: 'thrill',
  thrills: 'thrill',
  thrilling: 'thrill',
  captivated: 'captivate',
  captivating: 'captivate',
  mesmerized: 'mesmerize',
  mesmerizing: 'mesmerize',
  impressed: 'impress',
  impresses: 'impress',
  impressing: 'impress',
  impressive: 'impress',
  overrated: 'overrate',
  underrated: 'underrate',
  predictably: 'predictable',
  unpredictable: 'unpredictable',
  compellingly: 'compelling',
  forgotten: 'forgettable',
  forgets: 'forgettable',
  acted: 'act',
  performances: 'performance',
  performed: 'perform',
  expectations: 'expectation',
  expected: 'expect',
  holes: 'hole',
  moments: 'moment',
  looks: 'look',
  looked: 'look',
  feels: 'feel',
  felt: 'feel',
  fell: 'fall',
};

/**
 * Negation cues that invert polarity of subsequent sentiment words within a window.
 */
const NEGATION_CUES = new Set<string>([
  'not', 'no', 'never', 'neither', 'nor', 'hardly', 'barely', 'scarcely', 'without', 'lack', 'lacks', 'lacked',
]);

/**
 * Degree modifiers that amplify or dampen the weight of adjacent sentiment features.
 */
const INTENSIFIERS: Record<string, number> = {
  absolutely: 1.45,
  completely: 1.4,
  utterly: 1.45,
  extremely: 1.4,
  incredibly: 1.4,
  exceptionally: 1.4,
  truly: 1.3,
  deeply: 1.3,
  highly: 1.3,
  really: 1.25,
  very: 1.25,
  so: 1.2,
  super: 1.25,
  totally: 1.3,
  thoroughly: 1.3,
  genuinely: 1.25,
  especially: 1.2,
  remarkably: 1.3,
  quite: 1.05,
  somewhat: 0.75,
  slightly: 0.65,
  fairly: 0.85,
  pretty: 0.9,
  mildly: 0.7,
  barely: 0.5,
};

/**
 * Contrastive discourse markers where the trailing clause carries heightened weight.
 */
const CONTRASTIVE_CUES = new Set<string>([
  'but', 'however', 'although', 'though', 'yet', 'despite', 'nonetheless', 'nevertheless', 'whereas',
]);

/**
 * Positive cinema-domain unigram weights (Multinomial Naive Bayes log-likelihood inspired).
 */
const POSITIVE_LEXICON: Record<string, number> = {
  fantastic: 2.6,
  amazing: 2.5,
  masterpiece: 3.0,
  brilliant: 2.6,
  phenomenal: 2.8,
  outstanding: 2.6,
  extraordinary: 2.7,
  superb: 2.5,
  excellent: 2.4,
  breathtaking: 2.6,
  incredible: 2.4,
  wonderful: 2.3,
  magnificent: 2.5,
  exceptional: 2.5,
  marvelous: 2.4,
  terrific: 2.3,
  spectacular: 2.4,
  stunning: 2.3,
  captivate: 2.2,
  mesmerize: 2.3,
  compelling: 2.1,
  gripping: 2.1,
  riveting: 2.2,
  thrill: 2.0,
  unforgettable: 2.3,
  memorable: 1.8,
  heartwarming: 2.1,
  touching: 1.9,
  inspiring: 2.0,
  poignant: 2.0,
  hilarious: 2.2,
  funny: 1.6,
  witty: 1.8,
  clever: 1.7,
  smart: 1.5,
  genius: 2.3,
  gem: 2.1,
  triumph: 2.3,
  perfection: 2.7,
  perfect: 2.5,
  flawless: 2.6,
  great: 1.9,
  good: 1.35,
  awesome: 2.2,
  love: 2.1,
  enjoy: 1.8,
  like: 1.1,
  impress: 1.9,
  entertain: 1.8,
  recommend: 2.0,
  best: 2.1,
  favorite: 2.0,
  favourite: 2.0,
  top: 1.4,
  solid: 1.3,
  strong: 1.4,
  rich: 1.3,
  fresh: 1.4,
  original: 1.5,
  engaging: 1.8,
  immersive: 1.9,
  atmospheric: 1.5,
  nuanced: 1.6,
  authentic: 1.6,
  powerful: 1.9,
  emotional: 1.4,
  satisfying: 1.7,
  delightful: 2.0,
  charming: 1.7,
  beautiful: 1.9,
  gorgeous: 2.0,
  cinematic: 1.4,
  seamless: 1.6,
  sharp: 1.3,
  tight: 1.2,
  electric: 1.7,
  vibrant: 1.5,
  refreshing: 1.7,
  worth: 1.3,
  underrate: 1.6,
  unpredictable: 1.5,
  phenomenally: 2.6,
  rivetingly: 2.1,
  ovation: 2.2,
  award: 1.4,
  classic: 1.8,
  rewarding: 1.7,
  lively: 1.5,
  polished: 1.5,
};

/**
 * Negative cinema-domain unigram weights.
 */
const NEGATIVE_LEXICON: Record<string, number> = {
  boring: 2.3,
  disappoint: 2.3,
  waste: 2.3,
  terrible: 2.6,
  horrible: 2.6,
  awful: 2.5,
  atrocious: 2.8,
  abysmal: 2.8,
  dreadful: 2.6,
  pathetic: 2.5,
  disaster: 2.6,
  trash: 2.7,
  garbage: 2.7,
  rubbish: 2.6,
  unwatchable: 2.8,
  painful: 2.2,
  cringe: 2.1,
  cringeworthy: 2.3,
  tedious: 2.1,
  dull: 2.0,
  bland: 1.9,
  lifeless: 2.1,
  wooden: 2.0,
  flat: 1.7,
  weak: 1.8,
  poor: 1.9,
  poorly: 2.0,
  bad: 2.0,
  worst: 2.6,
  worse: 2.0,
  hate: 2.4,
  dislike: 1.8,
  fail: 2.1,
  ruin: 2.3,
  mess: 2.0,
  chaotic: 1.6,
  confusing: 1.7,
  confused: 1.6,
  incohesive: 2.0,
  incoherent: 2.2,
  nonsense: 2.1,
  ridiculous: 1.9,
  absurd: 1.7,
  laughable: 2.0,
  silly: 1.5,
  cheesy: 1.7,
  cliche: 1.8,
  cliched: 1.9,
  predictable: 1.6,
  forgettable: 1.9,
  shallow: 1.8,
  hollow: 1.8,
  superficial: 1.7,
  forced: 1.7,
  contrived: 1.9,
  lazy: 1.9,
  sloppy: 2.0,
  amateur: 2.0,
  amateurish: 2.1,
  slow: 1.3,
  drag: 1.7,
  dragged: 1.8,
  dragging: 1.8,
  bloated: 1.7,
  repetitive: 1.7,
  monotonous: 2.0,
  annoying: 2.0,
  irritating: 2.0,
  frustrating: 1.9,
  pointless: 2.2,
  meaningless: 2.1,
  mediocre: 1.5,
  underwhelming: 1.9,
  overrate: 1.6,
  uninspiring: 1.9,
  uninspired: 1.9,
  unbelievable: 1.5,
  implausible: 1.7,
  awkward: 1.6,
  stiff: 1.6,
  soulless: 2.2,
  joyless: 2.1,
  miserable: 2.3,
  depressing: 1.6,
  ugly: 1.9,
  broken: 1.8,
  flawed: 1.5,
  lacking: 1.6,
  regret: 2.0,
  asleep: 1.8,
  snooze: 2.2,
  unconvincing: 1.9,
  terribly: 2.5,
  embarrassing: 2.2,
  insulting: 2.3,
};

/**
 * Neutral / hedging / balanced-critique terms that raise the Neutral class evidence.
 */
const NEUTRAL_LEXICON: Record<string, number> = {
  okay: 1.9,
  ok: 1.9,
  alright: 1.8,
  average: 2.1,
  decent: 1.4,
  fine: 1.5,
  passable: 1.9,
  ordinary: 1.8,
  standard: 1.6,
  moderate: 1.7,
  mixed: 2.0,
  fair: 1.5,
  tolerable: 1.6,
  acceptable: 1.6,
  watchable: 1.4,
  typical: 1.5,
  conventional: 1.4,
  unremarkable: 1.8,
  forgettable: 0.9,
  predictable: 0.7,
  serviceable: 1.6,
  adequate: 1.7,
  so_so: 2.0,
  middle: 1.2,
  balanced: 1.3,
  neutral: 2.0,
  ambivalent: 1.9,
  uneven: 1.6,
  inconsistent: 1.4,
  lukewarm: 1.7,
};

/**
 * High-signal cinema bigrams (normalized tokens joined by underscore).
 */
const BIGRAM_LEXICON: Record<string, { polarity: 'positive' | 'negative' | 'neutral'; weight: number }> = {
  waste_time: { polarity: 'negative', weight: 2.8 },
  wasted_time: { polarity: 'negative', weight: 2.8 },
  not_bad: { polarity: 'positive', weight: 1.8 },
  not_good: { polarity: 'negative', weight: 2.0 },
  not_great: { polarity: 'negative', weight: 1.6 },
  not_worth: { polarity: 'negative', weight: 2.3 },
  worth_watch: { polarity: 'positive', weight: 2.2 },
  must_watch: { polarity: 'positive', weight: 2.6 },
  must_see: { polarity: 'positive', weight: 2.6 },
  standing_ovation: { polarity: 'positive', weight: 2.7 },
  fell_asleep: { polarity: 'negative', weight: 2.5 },
  fall_asleep: { polarity: 'negative', weight: 2.5 },
  plot_hole: { polarity: 'negative', weight: 2.2 },
  nothing_special: { polarity: 'neutral', weight: 2.2 },
  could_better: { polarity: 'neutral', weight: 1.7 },
  some_good: { polarity: 'neutral', weight: 1.6 },
  pretty_average: { polarity: 'neutral', weight: 2.3 },
  neither_great: { polarity: 'neutral', weight: 2.2 },
  nor_terrible: { polarity: 'neutral', weight: 2.0 },
  low_expectation: { polarity: 'neutral', weight: 0.8 },
  utter_disaster: { polarity: 'negative', weight: 3.1 },
  complete_disaster: { polarity: 'negative', weight: 3.1 },
  total_waste: { polarity: 'negative', weight: 3.0 },
  well_act: { polarity: 'positive', weight: 2.1 },
  well_written: { polarity: 'positive', weight: 2.2 },
  poorly_written: { polarity: 'negative', weight: 2.4 },
  poorly_act: { polarity: 'negative', weight: 2.4 },
  highly_recommend: { polarity: 'positive', weight: 2.7 },
  two_thumbs: { polarity: 'positive', weight: 2.2 },
  complete_mess: { polarity: 'negative', weight: 2.7 },
  visual_effect: { polarity: 'neutral', weight: 0.4 },
  soundtrack_look: { polarity: 'neutral', weight: 0.2 },
};

/**
 * Step 1: Normalize raw string by stripping HTML/URLs, expanding contractions,
 * converting to lowercase, and removing punctuation & special characters.
 */
function cleanClause(rawText: string): string {
  let text = rawText
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/so-so/g, 'so_so');

  // Expand contractions word by word before stripping apostrophes
  for (const [contraction, expanded] of Object.entries(CONTRACTIONS)) {
    const pattern = new RegExp(`\\b${contraction.replace("'", "'")}\\b`, 'g');
    text = text.replace(pattern, expanded);
  }

  // Remove punctuation and special characters while keeping spaces and underscores
  return text
    .replace(/[^a-z0-9_\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Step 4: Normalize token via explicit dictionary lookup and conservative suffix stripping.
 */
function normalizeToken(token: string): string {
  if (LEMMA_MAP[token]) {
    return LEMMA_MAP[token];
  }

  if (
    POSITIVE_LEXICON[token] !== undefined ||
    NEGATIVE_LEXICON[token] !== undefined ||
    NEUTRAL_LEXICON[token] !== undefined ||
    NEGATION_CUES.has(token) ||
    INTENSIFIERS[token] !== undefined ||
    CONTRASTIVE_CUES.has(token)
  ) {
    return token;
  }

  // Conservative morphological normalization checked against known vocabulary
  const candidates: string[] = [];
  if (token.endsWith('ies') && token.length > 4) {
    candidates.push(token.slice(0, -3) + 'y');
  }
  if (token.endsWith('ied') && token.length > 4) {
    candidates.push(token.slice(0, -3) + 'y');
  }
  if (token.endsWith('ing') && token.length > 5) {
    candidates.push(token.slice(0, -3));
    candidates.push(token.slice(0, -3) + 'e');
  }
  if (token.endsWith('ed') && token.length > 4) {
    candidates.push(token.slice(0, -2));
    candidates.push(token.slice(0, -1));
  }
  if (token.endsWith('ly') && token.length > 4) {
    candidates.push(token.slice(0, -2));
  }
  if (token.endsWith('es') && token.length > 4) {
    candidates.push(token.slice(0, -2));
  }
  if (token.endsWith('s') && token.length > 3 && !token.endsWith('ss')) {
    candidates.push(token.slice(0, -1));
  }

  for (const candidate of candidates) {
    if (
      POSITIVE_LEXICON[candidate] !== undefined ||
      NEGATIVE_LEXICON[candidate] !== undefined ||
      NEUTRAL_LEXICON[candidate] !== undefined
    ) {
      return candidate;
    }
  }

  return token;
}

/**
 * Runs the complete 7-stage NLP pipeline and Naive Bayes / Lexicon Hybrid Classifier
 * on a movie review string.
 */
export function analyzeMovieReview(rawReview: string): SentimentAnalysisResult {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const trimmed = rawReview.trim();

  // Split into sentences first to prevent negation cues from bleeding across sentence boundaries
  const rawSentences = trimmed
    .split(/[.!?;\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const cleanedSentences = rawSentences.map(cleanClause).filter((s) => s.length > 0);
  const fullCleanedText = cleanedSentences.join(' ');

  const allTokens: string[] = [];
  const removedStopWords: string[] = [];
  const filteredTokens: string[] = [];
  const normalizedTokens: string[] = [];
  const extractedFeatures: ExtractedFeature[] = [];
  const negationsDetected: string[] = [];
  const intensifiersDetected: string[] = [];
  let contrastiveShiftDetected = false;

  let positiveEvidence = 0;
  let negativeEvidence = 0;
  let neutralEvidence = 0;

  for (const cleanedSentence of cleanedSentences) {
    const sentenceTokens = cleanedSentence.split(' ').filter(Boolean);
    allTokens.push(...sentenceTokens);

    // Track filtered tokens for this sentence along with original index for bigram/negation scoping
    const sentenceFiltered: { raw: string; norm: string }[] = [];

    for (const token of sentenceTokens) {
      if (STOP_WORDS.has(token)) {
        removedStopWords.push(token);
      } else {
        filteredTokens.push(token);
        const norm = normalizeToken(token);
        normalizedTokens.push(norm);
        sentenceFiltered.push({ raw: token, norm });

        if (NEGATION_CUES.has(norm)) {
          negationsDetected.push(token);
        }
        if (INTENSIFIERS[norm] !== undefined) {
          intensifiersDetected.push(token);
        }
        if (CONTRASTIVE_CUES.has(norm)) {
          contrastiveShiftDetected = true;
        }
      }
    }

    // Track contrastive clause multiplier (clauses following "but" / "however" weigh more)
    let clauseMultiplier = 1.0;
    const consumedIndices = new Set<number>();

    for (let i = 0; i < sentenceFiltered.length; i++) {
      const current = sentenceFiltered[i];

      if (CONTRASTIVE_CUES.has(current.norm)) {
        clauseMultiplier = 1.35;
        neutralEvidence += 0.45; // Contrastive framing adds modest mixed-sentiment evidence
        continue;
      }

      if (consumedIndices.has(i)) {
        continue;
      }

      // Check Bigram match first (e.g., "not_bad", "waste_time", "nothing_special")
      if (i + 1 < sentenceFiltered.length) {
        const next = sentenceFiltered[i + 1];
        const bigramKey = `${current.norm}_${next.norm}`;
        const bigramEntry = BIGRAM_LEXICON[bigramKey];

        if (bigramEntry) {
          consumedIndices.add(i + 1);
          // Check preceding intensifier
          let modMultiplier = 1.0;
          let modifierName: string | undefined;
          if (i > 0 && INTENSIFIERS[sentenceFiltered[i - 1].norm] !== undefined) {
            modMultiplier = INTENSIFIERS[sentenceFiltered[i - 1].norm];
            modifierName = sentenceFiltered[i - 1].raw;
          }

          const weighted = Number((bigramEntry.weight * modMultiplier * clauseMultiplier).toFixed(2));
          if (bigramEntry.polarity === 'positive') {
            positiveEvidence += weighted;
          } else if (bigramEntry.polarity === 'negative') {
            negativeEvidence += weighted;
          } else {
            neutralEvidence += weighted;
          }

          extractedFeatures.push({
            term: bigramKey.replace('_', ' '),
            surfaceForm: `${current.raw} ${next.raw}`,
            polarity: bigramEntry.polarity,
            weight: bigramEntry.polarity === 'negative' ? -weighted : weighted,
            negated: current.norm === 'not',
            modifier: modifierName,
          });
          continue;
        }
      }

      // Check Unigram Lexicon weights
      const posScore = POSITIVE_LEXICON[current.norm];
      const negScore = NEGATIVE_LEXICON[current.norm];
      const neuScore = NEUTRAL_LEXICON[current.norm];

      if (posScore === undefined && negScore === undefined && neuScore === undefined) {
        continue;
      }

      // Inspect up to 3 preceding tokens for negation cues or intensifiers
      let isNegated = false;
      let modMultiplier = 1.0;
      let modifierName: string | undefined;

      for (let back = 1; back <= 3; back++) {
        const prevIdx = i - back;
        if (prevIdx < 0) break;
        const prev = sentenceFiltered[prevIdx];
        if (CONTRASTIVE_CUES.has(prev.norm)) break;

        if (NEGATION_CUES.has(prev.norm)) {
          isNegated = true;
        }
        if (back === 1 && INTENSIFIERS[prev.norm] !== undefined) {
          modMultiplier = INTENSIFIERS[prev.norm];
          modifierName = prev.raw;
        }
      }

      if (neuScore !== undefined && posScore === undefined && negScore === undefined) {
        const weightedNeu = Number((neuScore * (isNegated ? 0.6 : 1.0)).toFixed(2));
        neutralEvidence += weightedNeu;
        extractedFeatures.push({
          term: current.norm,
          surfaceForm: current.raw,
          polarity: 'neutral',
          weight: weightedNeu,
          negated: isNegated,
          modifier: modifierName,
        });
        continue;
      }

      if (posScore !== undefined) {
        const base = posScore * modMultiplier * clauseMultiplier;
        if (isNegated) {
          // Negated positive ("not good", "never fantastic") shifts negative with mild damping
          const flipped = Number((base * 0.85).toFixed(2));
          negativeEvidence += flipped;
          extractedFeatures.push({
            term: `not ${current.norm}`,
            surfaceForm: current.raw,
            polarity: 'negative',
            weight: -flipped,
            negated: true,
            modifier: modifierName,
          });
        } else {
          const val = Number(base.toFixed(2));
          positiveEvidence += val;
          extractedFeatures.push({
            term: current.norm,
            surfaceForm: current.raw,
            polarity: 'positive',
            weight: val,
            negated: false,
            modifier: modifierName,
          });
        }
      } else if (negScore !== undefined) {
        const base = negScore * modMultiplier * clauseMultiplier;
        if (isNegated) {
          // Negated negative ("not bad", "never boring") shifts moderately positive
          const flipped = Number((base * 0.72).toFixed(2));
          positiveEvidence += flipped;
          extractedFeatures.push({
            term: `not ${current.norm}`,
            surfaceForm: current.raw,
            polarity: 'positive',
            weight: flipped,
            negated: true,
            modifier: modifierName,
          });
        } else {
          const val = Number(base.toFixed(2));
          negativeEvidence += val;
          extractedFeatures.push({
            term: current.norm,
            surfaceForm: current.raw,
            polarity: 'negative',
            weight: -val,
            negated: false,
            modifier: modifierName,
          });
        }
      }
    }
  }

  // Step 6: Multinomial Naive Bayes / Log-Odds Probability Calibration
  // Neutral prior rises when review has both strong positive & negative signals (mixed polarity)
  // or very low total sentiment signal.
  const totalPolaritySignal = positiveEvidence + negativeEvidence;
  const netBalanceRatio =
    totalPolaritySignal > 0
      ? Math.abs(positiveEvidence - negativeEvidence) / totalPolaritySignal
      : 0;

  // Mixed-sentiment boost when both positive and negative cues compete closely
  const mixedSignalBoost =
    positiveEvidence > 1.0 && negativeEvidence > 1.0
      ? Math.min(positiveEvidence, negativeEvidence) * 1.15
      : 0;

  // Baseline Laplace prior so factual/non-opinionated text cleanly resolves to Neutral
  const baselineNeutralPrior = totalPolaritySignal < 1.2 ? 2.4 : 0.65;

  const rawPosLogit = positiveEvidence * 0.52;
  const rawNegLogit = negativeEvidence * 0.52;
  const rawNeuLogit =
    neutralEvidence * 0.58 +
    mixedSignalBoost * 0.55 +
    baselineNeutralPrior * 0.55 +
    (1 - netBalanceRatio) * (totalPolaritySignal > 0 ? 0.35 : 0);

  // Softmax normalization across [Positive, Negative, Neutral]
  const expPos = Math.exp(Math.min(rawPosLogit, 8));
  const expNeg = Math.exp(Math.min(rawNegLogit, 8));
  const expNeu = Math.exp(Math.min(rawNeuLogit, 8));
  const expSum = expPos + expNeg + expNeu;

  let posPct = Math.round((expPos / expSum) * 1000) / 10;
  let negPct = Math.round((expNeg / expSum) * 1000) / 10;
  let neuPct = Math.round((100 - posPct - negPct) * 10) / 10;

  // Guard against floating point -0.0 or minor rounding drift
  if (neuPct < 0) {
    neuPct = 0;
    const total = posPct + negPct;
    posPct = Math.round((posPct / total) * 1000) / 10;
    negPct = Math.round((100 - posPct) * 10) / 10;
  }

  const scores: SentimentScores = {
    positive: posPct,
    negative: negPct,
    neutral: neuPct,
  };

  let sentiment: SentimentLabel = 'Neutral';
  let confidence = neuPct;

  if (posPct >= negPct && posPct >= neuPct) {
    sentiment = 'Positive';
    confidence = posPct;
  } else if (negPct >= posPct && negPct >= neuPct) {
    sentiment = 'Negative';
    confidence = negPct;
  }

  // Generate human-readable explanation grounded in the actual extracted features
  const explanation = buildExplanation(
    sentiment,
    confidence,
    extractedFeatures,
    contrastiveShiftDetected,
    negationsDetected
  );

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const pipeline: NlpPipelineTrace = {
    stats: {
      characters: trimmed.length,
      words: allTokens.length,
      sentences: rawSentences.length,
    },
    cleanedText: fullCleanedText,
    tokens: allTokens,
    removedStopWords,
    filteredTokens,
    normalizedTokens,
    extractedFeatures,
    negationsDetected,
    intensifiersDetected,
    contrastiveShiftDetected,
  };

  return {
    sentiment,
    confidence,
    scores,
    explanation,
    pipeline,
    processingTimeMs: Math.max(1, Math.round((endTime - startTime) * 100) / 100),
  };
}

function buildExplanation(
  sentiment: SentimentLabel,
  confidence: number,
  features: ExtractedFeature[],
  contrastiveShift: boolean,
  negations: string[]
): string {
  const posTerms = features
    .filter((f) => f.polarity === 'positive')
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
    .map((f) => `"${f.surfaceForm}"`);

  const negTerms = features
    .filter((f) => f.polarity === 'negative')
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
    .map((f) => `"${f.surfaceForm}"`);

  const neuTerms = features
    .filter((f) => f.polarity === 'neutral')
    .map((f) => `"${f.surfaceForm}"`);

  if (features.length === 0) {
    return `Classified as Neutral (${confidence.toFixed(1)}% confidence) because the review contains factual or descriptive phrasing without strong positive or negative sentiment terms.`;
  }

  const parts: string[] = [];

  if (sentiment === 'Positive') {
    parts.push(
      `Classified as Positive (${confidence.toFixed(1)}% confidence) driven by strong favorable cues such as ${posTerms.slice(0, 4).join(', ')}.`
    );
    if (negations.length > 0 && features.some((f) => f.negated && f.polarity === 'positive')) {
      parts.push('Negation scoping inverted negative phrasing into a positive evaluation.');
    }
    if (negTerms.length > 0) {
      parts.push(`Minor critical notes (${negTerms.slice(0, 2).join(', ')}) did not outweigh the overall praise.`);
    }
  } else if (sentiment === 'Negative') {
    parts.push(
      `Classified as Negative (${confidence.toFixed(1)}% confidence) due to critical sentiment indicators including ${negTerms.slice(0, 4).join(', ')}.`
    );
    if (contrastiveShift && posTerms.length > 0) {
      parts.push(
        `Although earlier phrasing mentioned ${posTerms.slice(0, 2).join(', ')}, the contrastive shift gave decisive weight to the negative critique.`
      );
    }
    if (negations.length > 0 && features.some((f) => f.negated && f.polarity === 'negative')) {
      parts.push('Negation cues reversed positive adjectives into negative sentiment.');
    }
  } else {
    if (neuTerms.length > 0 && (posTerms.length > 0 || negTerms.length > 0)) {
      parts.push(
        `Classified as Neutral (${confidence.toFixed(1)}% confidence) because moderating terms (${neuTerms.slice(0, 3).join(', ')}) balanced ${posTerms.length > 0 ? `mild praise (${posTerms.slice(0, 2).join(', ')})` : 'the critique'}.`
      );
    } else if (posTerms.length > 0 && negTerms.length > 0) {
      parts.push(
        `Classified as Neutral (${confidence.toFixed(1)}% confidence) due to competing positive (${posTerms.slice(0, 2).join(', ')}) and negative (${negTerms.slice(0, 2).join(', ')}) signals.`
      );
    } else {
      parts.push(
        `Classified as Neutral (${confidence.toFixed(1)}% confidence) anchored by balanced terminology such as ${neuTerms.slice(0, 3).join(', ')}.`
      );
    }
  }

  return parts.join(' ');
}
