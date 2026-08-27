import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { HomeScreen } from '../src/screens/HomeScreen';
import { fetchTrainings } from '../src/services/api';
import { RootStackParamList } from '../src/navigation/types';
import { deferred, mockTrainings } from './fixtures';

jest.mock('../src/services/api', () => ({
  fetchTrainings: jest.fn(),
  fetchTrainingDetail: jest.fn(),
  sendQuote: jest.fn(),
}));

const mockedFetchTrainings = fetchTrainings as jest.MockedFunction<
  typeof fetchTrainings
>;

function getVisibleTitles() {
  return screen
    .getAllByText(/^(TypeScript Avancé|React Native|Java Entreprise)$/)
    .map((node) => node.props.children);
}

async function renderHome() {
  const navigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    setOptions: jest.fn(),
  } as unknown as NativeStackNavigationProp<RootStackParamList, 'Home'>;

  const route = {
    key: 'Home',
    name: 'Home',
  } as RouteProp<RootStackParamList, 'Home'>;

  const result = await render(
    <HomeScreen navigation={navigation} route={route} />,
  );
  return { ...result, navigation };
}

describe('HomeScreen', () => {
  beforeEach(() => {
    mockedFetchTrainings.mockReset();
  });

  it('affiche un indicateur pendant le chargement du catalogue', async () => {
    const { promise } = deferred<typeof mockTrainings>();
    mockedFetchTrainings.mockReturnValue(promise);

    await renderHome();

    expect(screen.getByText('Chargement du catalogue...')).toBeOnTheScreen();
  });

  it('affiche une erreur si le catalogue ne charge pas', async () => {
    mockedFetchTrainings.mockRejectedValue(new Error('réseau'));

    await renderHome();

    expect(
      await screen.findByText('Erreur lors du chargement des formations.'),
    ).toBeOnTheScreen();
  });

  it('affiche les formations triées par prix croissant par défaut', async () => {
    mockedFetchTrainings.mockResolvedValue(mockTrainings);

    await renderHome();
    await screen.findByText('React Native');

    expect(getVisibleTitles()).toEqual([
      'TypeScript Avancé',
      'React Native',
      'Java Entreprise',
    ]);
  });

  it('filtre les formations selon la recherche (insensible à la casse)', async () => {
    mockedFetchTrainings.mockResolvedValue(mockTrainings);

    await renderHome();
    await screen.findByText('React Native');

    await fireEvent.changeText(
      screen.getByPlaceholderText('Rechercher par nom...'),
      '  REACT  ',
    );

    await waitFor(() => {
      expect(screen.getByText('React Native')).toBeOnTheScreen();
      expect(screen.queryByText('TypeScript Avancé')).toBeNull();
      expect(screen.queryByText('Java Entreprise')).toBeNull();
    });
  });

  it('affiche un message si aucune formation ne correspond', async () => {
    mockedFetchTrainings.mockResolvedValue(mockTrainings);

    await renderHome();
    await screen.findByText('React Native');

    await fireEvent.changeText(
      screen.getByPlaceholderText('Rechercher par nom...'),
      'python',
    );

    expect(
      await screen.findByText(
        'Aucune formation ne correspond à votre recherche.',
      ),
    ).toBeOnTheScreen();
  });

  it('trie par prix décroissant au tap sur Décroissant', async () => {
    mockedFetchTrainings.mockResolvedValue(mockTrainings);

    await renderHome();
    await screen.findByText('React Native');

    await fireEvent.press(screen.getByText('Décroissant'));

    await waitFor(() => {
      expect(getVisibleTitles()).toEqual([
        'Java Entreprise',
        'React Native',
        'TypeScript Avancé',
      ]);
    });
  });

  it('revient au tri croissant au tap sur Croissant', async () => {
    mockedFetchTrainings.mockResolvedValue(mockTrainings);

    await renderHome();
    await screen.findByText('React Native');

    await fireEvent.press(screen.getByText('Décroissant'));
    await fireEvent.press(screen.getByText('Croissant'));

    await waitFor(() => {
      expect(getVisibleTitles()).toEqual([
        'TypeScript Avancé',
        'React Native',
        'Java Entreprise',
      ]);
    });
  });

  it('navigue vers le détail au tap sur une formation', async () => {
    mockedFetchTrainings.mockResolvedValue(mockTrainings);

    const { navigation } = await renderHome();
    await screen.findByText('React Native');

    await fireEvent.press(screen.getByText('React Native'));

    expect(navigation.navigate).toHaveBeenCalledWith('TrainingDetail', {
      slug: 'react-native',
      title: 'React Native',
    });
  });
});
