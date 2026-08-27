import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import App from '../App';
import { fetchTrainings } from '../src/services/api';
import { mockTrainings } from './fixtures';

jest.mock('../src/services/api', () => ({
  fetchTrainings: jest.fn(),
  fetchTrainingDetail: jest.fn(),
  sendQuote: jest.fn(),
}));

const mockedFetchTrainings = fetchTrainings as jest.MockedFunction<
  typeof fetchTrainings
>;

const initialMetrics = {
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
  frame: { x: 0, y: 0, width: 390, height: 844 },
};

describe('App', () => {
  it('monte la navigation et affiche le catalogue', async () => {
    mockedFetchTrainings.mockResolvedValue(mockTrainings);

    await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <App />
      </SafeAreaProvider>,
    );

    expect(
      await screen.findByText('Catalogue des formations Dawan'),
    ).toBeOnTheScreen();
    expect(screen.getByText('React Native')).toBeOnTheScreen();
  });
});
