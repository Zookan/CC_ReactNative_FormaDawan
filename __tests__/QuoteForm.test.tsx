import { fireEvent, render, screen } from '@testing-library/react-native';
import { QuoteForm } from '../src/components/QuoteForm';
import { sendQuote } from '../src/services/api';

jest.mock('../src/services/api', () => ({
  fetchTrainings: jest.fn(),
  fetchTrainingDetail: jest.fn(),
  sendQuote: jest.fn(),
}));

const mockedSendQuote = sendQuote as jest.MockedFunction<typeof sendQuote>;

async function renderForm() {
  return render(
    <QuoteForm title="React Native" slug="react-native" customPrice={2000} />,
  );
}

describe('QuoteForm', () => {
  beforeEach(() => {
    mockedSendQuote.mockReset();
  });

  it('exige un nom et un e-mail', async () => {
    await renderForm();

    await fireEvent.press(screen.getByText('Envoyer le devis'));

    expect(
      await screen.findByText('Nom et e-mail sont requis.'),
    ).toBeOnTheScreen();
    expect(mockedSendQuote).not.toHaveBeenCalled();
  });

  it('refuse une adresse e-mail invalide', async () => {
    await renderForm();

    await fireEvent.changeText(screen.getByPlaceholderText('Nom'), 'Ada');
    await fireEvent.changeText(
      screen.getByPlaceholderText('E-mail'),
      'pas-un-email',
    );
    await fireEvent.press(screen.getByText('Envoyer le devis'));

    expect(
      await screen.findByText('Adresse e-mail invalide.'),
    ).toBeOnTheScreen();
    expect(mockedSendQuote).not.toHaveBeenCalled();
  });

  it('envoie le devis et affiche un succès', async () => {
    mockedSendQuote.mockResolvedValue(undefined);

    await renderForm();

    await fireEvent.changeText(
      screen.getByPlaceholderText('Nom'),
      ' Ada Lovelace ',
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('E-mail'),
      ' ada@example.com ',
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Message (optionnel)'),
      ' Je veux un devis ',
    );
    await fireEvent.press(screen.getByText('Envoyer le devis'));

    expect(await screen.findByText('Devis envoyé.')).toBeOnTheScreen();
    expect(mockedSendQuote).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'Je veux un devis',
      trainingTitle: 'React Native',
      trainingSlug: 'react-native',
      customPrice: 2000,
    });
  });

  it('affiche une erreur si l’envoi échoue', async () => {
    mockedSendQuote.mockRejectedValue(new Error('smtp'));

    await renderForm();

    await fireEvent.changeText(screen.getByPlaceholderText('Nom'), 'Ada');
    await fireEvent.changeText(
      screen.getByPlaceholderText('E-mail'),
      'ada@example.com',
    );
    await fireEvent.press(screen.getByText('Envoyer le devis'));

    expect(
      await screen.findByText(
        'Envoi impossible. Vérifiez que le proxy et MailHog sont lancés.',
      ),
    ).toBeOnTheScreen();
  });
});
