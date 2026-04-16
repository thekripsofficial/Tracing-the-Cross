import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Church } from '../types/church';
import { useFilters } from '../context/FilterContext';
import ChurchService from '../services/ChurchService';
import FilterModal from '../components/FilterModal';
import { TabScreenNavigationProp } from '../navigation/types';

const SIZE_LABEL: Record<string, string> = {
  small: 'Small',
  medium: 'Mid-size',
  large: 'Large',
  mega: 'Mega',
};

export default function ListScreen() {
  const navigation = useNavigation<TabScreenNavigationProp>();
  const { sizesFilter, featuresFilter, leaningFilter, activeFilterCount, loading: filtersLoading } = useFilters();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Church[]>([]);
  const [searchLoading, setSearchLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  // Re-run through ChurchService whenever query or filters change.
  // Phase 3: this becomes a debounced API call.
  useEffect(() => {
    let cancelled = false;
    setSearchLoading(true);

    ChurchService.search(query, {
      sizes: sizesFilter,
      features: featuresFilter,
      leaning: leaningFilter,
    }).then((data) => {
      if (!cancelled) {
        setResults(data);
        setSearchLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [query, sizesFilter, featuresFilter, leaningFilter]);

  const loading = filtersLoading || searchLoading;

  function openProfile(church: Church) {
    navigation.navigate('ChurchProfile', { churchId: church.id });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color="#888" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search churches…"
            placeholderTextColor="#888"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            clearButtonMode="while-editing"
            autoCorrect={false}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, activeFilterCount > 0 && styles.filterBtnActive]}
          onPress={() => setFilterOpen(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="options-outline" size={18} color={activeFilterCount > 0 ? '#04131a' : '#fef1cd'} />
          {activeFilterCount > 0 && (
            <Text style={styles.filterBtnCount}>{activeFilterCount}</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Count row */}
      <View style={styles.countRow}>
        {loading ? (
          <ActivityIndicator size="small" color="rgba(254,241,205,0.5)" />
        ) : (
          <Text style={styles.countTxt}>
            {results.length} church{results.length !== 1 ? 'es' : ''}
            {activeFilterCount > 0 ? ' · filtered' : ''}
            {query.trim() ? ' · matching search' : ''}
          </Text>
        )}
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChurchRow church={item} onPress={() => openProfile(item)} />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={<EmptyState query={query} />}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      />

      <FilterModal visible={filterOpen} onClose={() => setFilterOpen(false)} />
    </SafeAreaView>
  );
}

function ChurchRow({ church, onPress }: { church: Church; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.rowMain}>
        {/* Thumbnail */}
        {church.heroImageUrl ? (
          <Image source={{ uri: church.heroImageUrl }} style={styles.thumbnail} resizeMode="cover" />
        ) : (
          <View style={styles.thumbnailFallback}>
            <Text style={styles.thumbnailLetter}>{church.name[0]}</Text>
          </View>
        )}
        <View style={styles.rowLeft}>
          <Text style={styles.rowName} numberOfLines={1}>{church.name}</Text>
          <Text style={styles.rowMeta} numberOfLines={1}>
            {church.denominationShort || church.denomination} · {church.neighborhood}
          </Text>
          {/* Feature badges */}
          <View style={styles.badgeRow}>
            {church.lgbtqAffirming && <MiniTag label="ONA" color="#2a9d5c" />}
            {church.spanishService && <MiniTag label="Español" color="#3f88c5" />}
            {church.multiethnic && <MiniTag label="Multiethnic" color="#7b61ff" />}
            {church.collegeMinistry && <MiniTag label="College" color="#555" />}
            {church.kidsMinistry && <MiniTag label="Kids" color="#555" />}
          </View>
        </View>

        <View style={styles.rowRight}>
          <Text style={styles.sizeLabel}>{SIZE_LABEL[church.size] || church.size}</Text>
          <Ionicons name="chevron-forward" size={16} color="#bbb" style={styles.chevron} />
        </View>
      </View>

      {church.tagline ? (
        <Text style={styles.tagline} numberOfLines={1}>{church.tagline}</Text>
      ) : null}
    </TouchableOpacity>
  );
}

function MiniTag({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.miniTag, { backgroundColor: color }]}>
      <Text style={styles.miniTagTxt}>{label}</Text>
    </View>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="search-outline" size={36} color="#555" />
      <Text style={styles.emptyTitle}>
        {query.trim() ? 'No results' : 'No churches match your filters'}
      </Text>
      <Text style={styles.emptyBody}>
        {query.trim()
          ? `No churches matching "${query}"`
          : 'Try removing some filters to see more results.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04131a' },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0e2530',
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 42,
  },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, color: '#fef1cd', fontSize: 14 },
  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#0e2530',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  filterBtnActive: { backgroundColor: '#fef1cd' },
  filterBtnCount: { fontSize: 12, fontWeight: '700', color: '#04131a' },

  countRow: {
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  countTxt: { color: 'rgba(254,241,205,0.5)', fontSize: 12 },

  list: { paddingHorizontal: 16, paddingBottom: 24 },
  separator: { height: 1, backgroundColor: 'rgba(254,241,205,0.08)' },

  thumbnail: { width: 54, height: 54, borderRadius: 10 },
  thumbnailFallback: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: '#0e2530',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailLetter: { color: 'rgba(254,241,205,0.4)', fontSize: 22, fontWeight: '700' },

  row: {
    paddingVertical: 14,
  },
  rowMain: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  rowLeft: { flex: 1, gap: 3 },
  rowName: { color: '#fef1cd', fontSize: 15, fontWeight: '700' },
  rowMeta: { color: 'rgba(254,241,205,0.55)', fontSize: 12 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  miniTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  miniTagTxt: { color: '#fff', fontSize: 10, fontWeight: '600' },

  rowRight: { alignItems: 'flex-end', gap: 4, paddingTop: 2 },
  sizeLabel: { color: 'rgba(254,241,205,0.45)', fontSize: 11, fontWeight: '600' },
  chevron: { marginTop: 2 },

  tagline: {
    color: 'rgba(254,241,205,0.35)',
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
  },

  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { color: '#fef1cd', fontSize: 16, fontWeight: '600' },
  emptyBody: { color: 'rgba(254,241,205,0.5)', fontSize: 13, textAlign: 'center', paddingHorizontal: 40 },
});
