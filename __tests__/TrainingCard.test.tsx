import { fireEvent, render, screen } from '@testing-library/react-native';
import { TrainingCard } from '../src/components/TrainingCard';
import { mockTrainings } from './fixtures';

describe('TrainingCard', () => {
  it('affiche le titre, la durée, la description nettoyée et le tarif', async () => {
    await render(
      <TrainingCard training={mockTrainings[0]} onPress={jest.fn()} />,
    );

    expect(screen.getByText('React Native')).toBeOnTheScreen();
    expect(screen.getByText('5 jour(s)')).toBeOnTheScreen();
    expect(screen.getByText('Formation React Native')).toBeOnTheScreen();
    expect(screen.getByText('À partir de 2000 €')).toBeOnTheScreen();
  });

  it('appelle onPress au tap sur la carte', async () => {
    const onPress = jest.fn();
    await render(<TrainingCard training={mockTrainings[0]} onPress={onPress} />);

    await fireEvent.press(screen.getByText('React Native'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
