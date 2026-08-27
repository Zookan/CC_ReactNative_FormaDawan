import { Platform } from 'react-native';
import {
  fetchTrainingDetail,
  fetchTrainings,
  sendQuote,
} from '../src/services/api';

const originalFetch = global.fetch;

function mockFetch(ok: boolean, body: unknown = {}) {
  global.fetch = jest.fn().mockResolvedValue({
    ok,
    json: jest.fn().mockResolvedValue(body),
  });
}

describe('api', () => {
  afterEach(() => {
    global.fetch = originalFetch;
    jest.resetModules();
    Platform.OS = 'ios';
  });

  describe('fetchTrainings', () => {
    it('retourne le catalogue quand la réponse est ok', async () => {
      const payload = [{ title: 'React Native', slug: 'react-native' }];
      mockFetch(true, payload);

      await expect(fetchTrainings()).resolves.toEqual(payload);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://dawan.org/public/training/',
      );
    });

    it('lève une erreur quand le catalogue est indisponible', async () => {
      mockFetch(false);

      await expect(fetchTrainings()).rejects.toThrow(
        'Impossible de charger le catalogue des formations.',
      );
    });

    it('utilise le proxy local sur le web', async () => {
      jest.resetModules();
      const RN = require('react-native');
      RN.Platform.OS = 'web';
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue([]),
      });

      const { fetchTrainings: fetchOnWeb } = require('../src/services/api');
      await fetchOnWeb();

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/public/training/',
      );
    });
  });

  describe('fetchTrainingDetail', () => {
    it('retourne le détail d’une formation', async () => {
      const payload = { title: 'React Native', slug: 'react-native' };
      mockFetch(true, payload);

      await expect(fetchTrainingDetail('react-native')).resolves.toEqual(
        payload,
      );
      expect(global.fetch).toHaveBeenCalledWith(
        'https://dawan.org/public/training/show/react-native',
      );
    });

    it('lève une erreur quand le détail est indisponible', async () => {
      mockFetch(false);

      await expect(fetchTrainingDetail('inconnu')).rejects.toThrow(
        'Impossible de charger le détail de la formation.',
      );
    });
  });

  describe('sendQuote', () => {
    it('envoie le devis en POST JSON', async () => {
      mockFetch(true);

      const payload = {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        message: 'Je veux un devis',
        trainingTitle: 'React Native',
        trainingSlug: 'react-native',
        customPrice: 2000,
      };

      await expect(sendQuote(payload)).resolves.toBeUndefined();
      expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    });

    it('lève une erreur si l’envoi échoue', async () => {
      mockFetch(false);

      await expect(
        sendQuote({
          name: 'Ada',
          email: 'ada@example.com',
          message: '',
          trainingTitle: 'React Native',
          trainingSlug: 'react-native',
          customPrice: 2000,
        }),
      ).rejects.toThrow("Impossible d'envoyer le devis.");
    });
  });
});
