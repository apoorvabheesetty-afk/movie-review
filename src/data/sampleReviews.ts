import { SampleReview } from '../types/sentiment';

/**
 * Curated sample movie reviews covering Positive, Negative, Neutral,
 * negation-heavy, and mixed-contrastive linguistic patterns.
 */
export const SAMPLE_REVIEWS: SampleReview[] = [
  {
    id: 'sample-pos-1',
    title: 'Acclaimed Drama',
    movieTitle: 'The Horizon Within',
    expectedSentiment: 'Positive',
    text: 'The movie was absolutely fantastic. The acting and story were amazing!',
  },
  {
    id: 'sample-neg-1',
    title: 'Disappointing Sequel',
    movieTitle: 'Shadows of Tomorrow',
    expectedSentiment: 'Negative',
    text: 'This movie was boring and disappointing. I wasted my time.',
  },
  {
    id: 'sample-neu-1',
    title: 'Balanced Critique',
    movieTitle: 'City Lights Overpass',
    expectedSentiment: 'Neutral',
    text: 'The movie was okay. Some scenes were good, but the story was average.',
  },
  {
    id: 'sample-pos-2',
    title: 'Negation Handling Test',
    movieTitle: 'Midnight Symphony',
    expectedSentiment: 'Positive',
    text: 'I went in with low expectations, but this film was not bad at all. The cinematography is breathtaking and the lead performance never felt forced.',
  },
  {
    id: 'sample-neg-2',
    title: 'Contrastive Shift Test',
    movieTitle: 'Orbital Protocol',
    expectedSentiment: 'Negative',
    text: 'The visual effects and soundtrack looked impressive at first, however the plot was full of holes, the dialogue felt wooden, and the ending was an utter disaster.',
  },
  {
    id: 'sample-neu-2',
    title: 'Mixed Long Review',
    movieTitle: 'Autumn Harbour',
    expectedSentiment: 'Neutral',
    text: 'Autumn Harbour is a decent weekend watch with solid camera work and passable pacing. While the supporting cast delivers fine moments, the central conflict feels somewhat predictable and neither thrilling nor terrible.',
  },
];
