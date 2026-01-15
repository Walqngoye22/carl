
export enum Sentiment {
  POSITIVE = 'positive',
  NEUTRAL = 'neutral',
  NEGATIVE = 'negative'
}

export interface Review {
  id: string;
  restaurantId: string;
  userName: string;
  originalComment: string;
  constructiveComment: string;
  rating: number; // 1-5
  sentiment: Sentiment;
  themes: string[];
  createdAt: string;
  image?: string; // Photo manuelle ajoutée par le client
}

export interface Restaurant {
  id: string;
  name: string;
  city: string;
  averageRating: number;
  totalReviews: number;
  image: string;
  topStrengths: string[];
  improvementAreas: string[];
  summary: string;
}

export interface AIAnalysisResult {
  sentiment: Sentiment;
  rating: number;
  themes: string[];
  constructiveComment: string;
  isHarmful: boolean;
}
