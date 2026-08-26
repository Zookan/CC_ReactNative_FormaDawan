export interface TrainingSummary {
  title: string;
  duration: string;
  description: string;
  slug: string;
  standardPrice: number;
  customPrice: number;
  objectives: string;
  prerequisites: string;
}

export interface TrainingSession {
  beginAt: string;
  finishAt: string;
  location: string;
  slug: string;
}

export interface TrainingDetail extends TrainingSummary {
  id: number;
  plan: string;
  audience: string;
  reference: string;
  satisfactionRate: string;
  sessions: TrainingSession[];
}
