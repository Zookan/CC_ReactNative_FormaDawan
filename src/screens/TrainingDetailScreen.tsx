import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { QuoteForm } from '../components/QuoteForm';
import { fetchTrainingDetail } from '../services/api';
import { TrainingDetail } from '../types/training';
import { RootStackParamList } from '../navigation/types';
import { stripHtml } from '../utils/stripHtml';

type Props = NativeStackScreenProps<RootStackParamList, 'TrainingDetail'>;

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function DetailSection({ title, content }: { title: string; content: string }) {
  if (!content) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionContent}>{stripHtml(content)}</Text>
    </View>
  );
}

export function TrainingDetailScreen({ route }: Props) {
  const { slug } = route.params;
  const [training, setTraining] = useState<TrainingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchTrainingDetail(slug);
      setTraining(data);
    } catch {
      setError('Erreur lors du chargement du détail.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (error || !training) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? 'Formation introuvable.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{training.title}</Text>
      <Text style={styles.meta}>
        {training.duration} jour(s) · Réf. {training.reference}
      </Text>

      <View style={styles.priceBox}>
        <Text style={styles.priceLabel}>Tarif individuel</Text>
        <Text style={styles.priceValue}>{training.customPrice} €</Text>
        <Text style={styles.priceSub}>
          Tarif standard : {training.standardPrice} €
        </Text>
      </View>

      <DetailSection title="Description" content={training.description} />
      <DetailSection title="Objectifs" content={training.objectives} />
      <DetailSection title="Prérequis" content={training.prerequisites} />
      <DetailSection title="Public" content={training.audience} />
      <DetailSection title="Programme" content={training.plan} />

      {training.sessions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prochaines sessions</Text>
          {training.sessions.map((session) => (
            <View key={session.slug} style={styles.sessionCard}>
              <Text style={styles.sessionDates}>
                {formatDate(session.beginAt)} → {formatDate(session.finishAt)}
              </Text>
              <Text style={styles.sessionLocation}>
                {session.location === 'distance-france'
                  ? 'À distance (France)'
                  : session.location}
              </Text>
            </View>
          ))}
        </View>
      )}

      {training.satisfactionRate && (
        <Text style={styles.satisfaction}>
          Taux de satisfaction : {parseFloat(training.satisfactionRate).toFixed(1)} / 5
        </Text>
      )}

      <QuoteForm
        title={training.title}
        slug={training.slug}
        customPrice={training.customPrice}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f3f4f6',
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: 8,
  },
  meta: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  priceBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  priceLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  priceValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2563eb',
    marginVertical: 4,
  },
  priceSub: {
    fontSize: 13,
    color: '#9ca3af',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  sessionCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  sessionDates: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  sessionLocation: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  satisfaction: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
    padding: 24,
  },
});
