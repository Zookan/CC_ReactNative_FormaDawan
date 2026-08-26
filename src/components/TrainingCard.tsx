import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TrainingSummary } from '../types/training';
import { stripHtml } from '../utils/stripHtml';

interface TrainingCardProps {
  training: TrainingSummary;
  onPress: () => void;
}

export function TrainingCard({ training, onPress }: TrainingCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <Text style={styles.title}>{training.title}</Text>
      <Text style={styles.meta}>{training.duration} jour(s)</Text>
      <Text style={styles.description} numberOfLines={3}>
        {stripHtml(training.description)}
      </Text>
      <Text style={styles.price}>À partir de {training.customPrice} €</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.85,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: 4,
  },
  meta: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 8,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
});
