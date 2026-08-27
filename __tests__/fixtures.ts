import { TrainingDetail, TrainingSummary } from '../src/types/training';

export const mockTrainings: TrainingSummary[] = [
  {
    title: 'React Native',
    duration: '5',
    description: '<p>Formation <strong>React Native</strong></p>',
    slug: 'react-native',
    standardPrice: 2500,
    customPrice: 2000,
    objectives: 'Créer une application mobile',
    prerequisites: 'JavaScript',
  },
  {
    title: 'TypeScript Avancé',
    duration: '3',
    description: 'Maîtriser le typage avancé',
    slug: 'typescript-avance',
    standardPrice: 1800,
    customPrice: 1500,
    objectives: '',
    prerequisites: '',
  },
  {
    title: 'Java Entreprise',
    duration: '10',
    description: 'Spring et architecture',
    slug: 'java-entreprise',
    standardPrice: 3200,
    customPrice: 2800,
    objectives: '',
    prerequisites: '',
  },
];

export const mockTrainingDetail: TrainingDetail = {
  ...mockTrainings[0],
  id: 42,
  plan: '<p>Jour 1 : bases</p>',
  audience: 'Développeurs web',
  reference: 'RN-001',
  satisfactionRate: '4.5',
  sessions: [
    {
      beginAt: '2026-09-01',
      finishAt: '2026-09-05',
      location: 'distance-france',
      slug: 'session-distance',
    },
    {
      beginAt: '2026-10-12',
      finishAt: '2026-10-16',
      location: 'Paris',
      slug: 'session-paris',
    },
  ],
};

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
