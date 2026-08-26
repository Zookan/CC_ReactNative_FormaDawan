import { Platform } from 'react-native';
import { TrainingDetail, TrainingSummary } from '../types/training';

const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:3001/public/training'
    : 'https://dawan.org/public/training';

export async function fetchTrainings(): Promise<TrainingSummary[]> {
  const response = await fetch(`${BASE_URL}/`);

  if (!response.ok) {
    throw new Error('Impossible de charger le catalogue des formations.');
  }

  return response.json();
}

export async function fetchTrainingDetail(
  slug: string
): Promise<TrainingDetail> {
  const response = await fetch(`${BASE_URL}/show/${slug}`);

  if (!response.ok) {
    throw new Error('Impossible de charger le détail de la formation.');
  }

  return response.json();
}