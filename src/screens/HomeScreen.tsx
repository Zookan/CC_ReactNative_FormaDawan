import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TrainingCard } from '../components/TrainingCard';
import { fetchTrainings } from '../services/api';
import { TrainingSummary } from '../types/training';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;
type SortOrder = 'asc' | 'desc';

export function HomeScreen({ navigation }: Props) {
  const [trainings, setTrainings] = useState<TrainingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const loadTrainings = useCallback(async (isRefresh = false) => {
    try {
      setError(null);
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await fetchTrainings();
      setTrainings(data);
    } catch {
      setError('Erreur lors du chargement des formations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTrainings();
  }, [loadTrainings]);

  const visibleTrainings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = query
      ? trainings.filter((training) => training.title.toLowerCase().includes(query))
      : trainings;

    return [...filtered].sort((a, b) =>
      sortOrder === 'asc'
        ? a.customPrice - b.customPrice
        : b.customPrice - a.customPrice,
    );
  }, [trainings, searchQuery, sortOrder]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Chargement du catalogue...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={visibleTrainings}
      keyExtractor={(item) => item.slug}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => loadTrainings(true)} />
      }
      ListHeaderComponent={
        <View>
          <Text style={styles.header}>Catalogue des formations Dawan</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher par nom..."
            placeholderTextColor="#9ca3af"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
          <View style={styles.sortRow}>
            <Text style={styles.sortLabel}>Trier par prix</Text>
            <View style={styles.sortButtons}>
              <Pressable
                style={[styles.sortButton, sortOrder === 'asc' && styles.sortButtonActive]}
                onPress={() => setSortOrder('asc')}
              >
                <Text
                  style={[
                    styles.sortButtonText,
                    sortOrder === 'asc' && styles.sortButtonTextActive,
                  ]}
                >
                  Croissant
                </Text>
              </Pressable>
              <Pressable
                style={[styles.sortButton, sortOrder === 'desc' && styles.sortButtonActive]}
                onPress={() => setSortOrder('desc')}
              >
                <Text
                  style={[
                    styles.sortButtonText,
                    sortOrder === 'desc' && styles.sortButtonTextActive,
                  ]}
                >
                  Décroissant
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.emptyText}>Aucune formation ne correspond à votre recherche.</Text>
      }
      renderItem={({ item }) => (
        <TrainingCard
          training={item}
          onPress={() =>
            navigation.navigate('TrainingDetail', {
              slug: item.slug,
              title: item.title,
            })
          }
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
    backgroundColor: '#f3f4f6',
    flexGrow: 1,
  },
  header: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    marginBottom: 12,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  sortLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
  },
  sortButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  sortButtonTextActive: {
    color: '#fff',
  },
  emptyText: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 24,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f3f4f6',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
  },
});
