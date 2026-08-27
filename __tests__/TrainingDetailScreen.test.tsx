import { render, screen } from '@testing-library/react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { TrainingDetailScreen } from '../src/screens/TrainingDetailScreen';
import { fetchTrainingDetail } from '../src/services/api';
import { RootStackParamList } from '../src/navigation/types';
import { deferred, mockTrainingDetail } from './fixtures';

jest.mock('../src/services/api', () => ({
  fetchTrainings: jest.fn(),
  fetchTrainingDetail: jest.fn(),
  sendQuote: jest.fn(),
}));

const mockedFetchDetail = fetchTrainingDetail as jest.MockedFunction<
  typeof fetchTrainingDetail
>;

async function renderDetail() {
  const navigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    setOptions: jest.fn(),
  } as unknown as NativeStackNavigationProp<
    RootStackParamList,
    'TrainingDetail'
  >;

  const route = {
    key: 'TrainingDetail',
    name: 'TrainingDetail',
    params: { slug: 'react-native', title: 'React Native' },
  } as RouteProp<RootStackParamList, 'TrainingDetail'>;

  return render(
    <TrainingDetailScreen navigation={navigation} route={route} />,
  );
}

describe('TrainingDetailScreen', () => {
  beforeEach(() => {
    mockedFetchDetail.mockReset();
  });

  it('affiche un indicateur pendant le chargement', async () => {
    const { promise } = deferred<typeof mockTrainingDetail>();
    mockedFetchDetail.mockReturnValue(promise);

    await renderDetail();

    expect(screen.queryByText('React Native')).toBeNull();
  });

  it('affiche une erreur si le détail ne charge pas', async () => {
    mockedFetchDetail.mockRejectedValue(new Error('réseau'));

    await renderDetail();

    expect(
      await screen.findByText('Erreur lors du chargement du détail.'),
    ).toBeOnTheScreen();
  });

  it('affiche Formation introuvable si la réponse est vide', async () => {
    mockedFetchDetail.mockResolvedValue(null as never);

    await renderDetail();

    expect(await screen.findByText('Formation introuvable.')).toBeOnTheScreen();
  });

  it('affiche les informations complètes de la formation', async () => {
    mockedFetchDetail.mockResolvedValue(mockTrainingDetail);

    await renderDetail();

    expect(await screen.findByText('React Native')).toBeOnTheScreen();
    expect(screen.getByText('5 jour(s) · Réf. RN-001')).toBeOnTheScreen();
    expect(screen.getByText('2000 €')).toBeOnTheScreen();
    expect(screen.getByText('Tarif standard : 2500 €')).toBeOnTheScreen();
    expect(screen.getByText('Jour 1 : bases')).toBeOnTheScreen();
    expect(screen.getByText('Développeurs web')).toBeOnTheScreen();
    expect(screen.getByText('Créer une application mobile')).toBeOnTheScreen();
    expect(screen.getByText('JavaScript')).toBeOnTheScreen();
    expect(screen.getByText('Formation React Native')).toBeOnTheScreen();
    expect(screen.getByText('Taux de satisfaction : 4.5 / 5')).toBeOnTheScreen();
    expect(screen.getByText('À distance (France)')).toBeOnTheScreen();
    expect(screen.getByText('Paris')).toBeOnTheScreen();
    expect(screen.getByText('Prochaines sessions')).toBeOnTheScreen();
    expect(screen.getByText('Demander un devis')).toBeOnTheScreen();
  });

  it('masque les sections vides, les sessions et le taux de satisfaction', async () => {
    mockedFetchDetail.mockResolvedValue({
      ...mockTrainingDetail,
      description: '',
      objectives: '',
      prerequisites: '',
      audience: '',
      plan: '',
      satisfactionRate: '',
      sessions: [],
    });

    await renderDetail();

    await screen.findByText('React Native');

    expect(screen.queryByText('Description')).toBeNull();
    expect(screen.queryByText('Objectifs')).toBeNull();
    expect(screen.queryByText('Prérequis')).toBeNull();
    expect(screen.queryByText('Public')).toBeNull();
    expect(screen.queryByText('Programme')).toBeNull();
    expect(screen.queryByText('Prochaines sessions')).toBeNull();
    expect(screen.queryByText(/Taux de satisfaction/)).toBeNull();
  });
});
