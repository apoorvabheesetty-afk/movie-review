/**
 * Core TypeScript definitions for the Movie Review Sentiment Analysis System.
 */

export type SentimentLabel = 'Positive' | 'Negative' | 'Neutral';

export type NavigationPage = 'home' | 'analyze' | 'history' | 'about';

export type ThemeMode = 'light' | 'dark';

export interface ExtractedFeature {
  /** Normalized token or bigram phrase */
  term: string;
  /** Original surface form as found in the review */
  surfaceForm: string;
  /** Polarity direction of this feature */
  polarity: 'positive' | 'negative' | 'neutral';
  /** Computed contribution score after negation, intensifier, and clause weights */
  weight: number;
  /** Whether a negation cue flipped this feature's polarity */
  negated: boolean;
  /** Intensifier or dampener multiplier applied, if any */
  modifier?: string;
}

export interface NlpPipelineTrace {
  /** Raw character, word, and sentence counts */
  stats: {
    characters: number;
    words: number;
    sentences: number;
  };
  /** Step 1: Lowercased, contraction-expanded, punctuation-stripped text */
  cleanedText: string;
  /** Step 2: Word tokens extracted from cleaned text */
  tokens: string[];
  /** Step 3: Standard stop words removed during filtering */
  removedStopWords: string[];
  /** Step 3b: Retained content-bearing tokens */
  filteredTokens: string[];
  /** Step 4: Lemmatized / normalized tokens */
  normalizedTokens: string[];
  /** Step 5: Weighted sentiment features (unigrams, bigrams, negation/intensifier effects) */
  extractedFeatures: ExtractedFeature[];
  /** Detected negation cues in the text */
  negationsDetected: string[];
  /** Detected degree modifiers / intensifiers */
  intensifiersDetected: string[];
  /** Whether a contrastive discourse shift ("but", "however", etc.) was detected */
  contrastiveShiftDetected: boolean;
}

export interface SentimentScores {
  positive: number;
  negative: number;
  neutral: number;
}

export interface SentimentAnalysisResult {
  sentiment: SentimentLabel;
  confidence: number;
  scores: SentimentScores;
  explanation: string;
  pipeline: NlpPipelineTrace;
  processingTimeMs: number;
}

export interface ReviewHistoryItem {
  id: string;
  reviewText: string;
  movieTitle?: string;
  sentiment: SentimentLabel;
  confidence: number;
  scores: SentimentScores;
  explanation: string;
  pipeline: NlpPipelineTrace;
  analyzedAt: string;
}

export interface SampleReview {
  id: string;
  title: string;
  movieTitle: string;
  expectedSentiment: SentimentLabel;
  text: string;
}
