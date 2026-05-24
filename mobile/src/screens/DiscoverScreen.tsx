import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Church } from '../types/church';
import ChurchService from '../services/ChurchService';
import FilterModal from '../components/FilterModal';
import { useFilters } from '../context/FilterContext';
import { TabScreenNavigationProp } from '../navigation/types';

const SIZE_LABEL: Record<string, string> = {
  small: 'Small', medium: 'Mid-size', large: 'Large', mega: 'Mega',
};

// ── Section definitions ───────────────────────────────────────────────────────

interface Section {
  id:      string;
  title:   string;
  filter:  (c: Church) => boolean;
}

const SECTIONS: Section[] = [
  {
    id: 'liturgical',
    title: 'Liturgical Churches',
    filter: (c) => {
      const d = c.denomination.toLowerCase();
      return d.includes('catholic') || d.includes('episcopal') ||
             d.includes('anglican') || d.includes('lutheran') || d.includes('orthodox');
    },
  },
  {
    id: 'reformed',
    title: 'Reformed & Presbyterian',
    filter: (c) => {
      const d = c.denomination.toLowerCase();
      return d.includes('presbyterian') || d.includes('reformed') || d.includes('eco');
    },
  },
  {
    id: 'charismatic',
    title: 'Pentecostal & Charismatic',
    filter: (c) => {
      const d = c.denomination.toLowerCase();
      return d.includes('charismatic') || d.includes('assemblies') ||
             d.includes('pentecostal') || d.includes('foursquare');
    },
  },
  {
    id: 'weekly_communion',
    title: 'Weekly Communion',
    filter: (c) => {
      const comm = (c.worship.communion ?? '').toLowerCase();
      return comm.includes('weekly') || comm.includes('every sunday') || comm.includes('every mass');
    },
  },
  {
    id: 'kids',
    title: 'Kids Ministry',
    filter: (c) => !!c.kidsMinistry,
  },
  {
    id: 'college',
    title: 'College Ministry',
    filter: (c) => !!c.collegeMinistry,
  },
  {
    id: 'spanish',
    title: 'Spanish Services',
    filter: (c) => !!c.spanishService,
  },
  {
    id: 'multiethnic',
    title: 'Multiethnic Communities',
    filter: (c) => !!c.multiethnic,
  },
  {
    id: 'mega',
    title: 'Large & Mega Churches',
    filter: (c) => c.size === 'large' || c.size === 'mega',
  },
  {
    id: 'small',
    title: 'Small & Mid-Size',
    filter: (c) => c.size === 'small' || c.size === 'medium',
  },
];

// ── Main screen ───────────────────────────────────────────────────────────────

export default function DiscoverScreen() {
  const navigation = useNavigation<TabScreenNavigationProp>();
  const { sizesFilter, featuresFilter, leaningFilter, activeFilterCount } = useFilters();

  const [allChurches, setAllChurches]     = useState<Church[]>([]);
  const [query, setQuery]                 = useState('');
  const [loading, setLoading]             = useState(true);
  const [filterOpen, setFilterOpen]       = useState(false);

  useEffect(() => {
    ChurchService.getAll().then((data) => {
      setAllChurches(data);
      setLoading(false);
    });
  }, []);

  // Filtered list used during search / active filters
  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allChurches.filter((c) => {
      if (sizesFilter.length > 0 && !sizesFilter.includes(c.size)) return false;
      if (featuresFilter.includes('lgbtq')       && !c.lgbtqAffirming)  return false;
      if (featuresFilter.includes('spanish')     && !c.spanishService)  return false;
      if (featuresFilter.includes('multiethnic') && !c.multiethnic)     return false;
      if (featuresFilter.includes('college')     && !c.collegeMinistry) return false;
      if (featuresFilter.includes('kids')        && !c.kidsMinistry)    return false;
      if (leaningFilter.length > 0 && !leaningFilter.includes(c.politicalLeaning)) return false;
      if (q && !c.name.toLowerCase().includes(q) &&
               !c.denomination.toLowerCase().includes(q) &&
               !(c.denominationShort ?? '').toLowerCase().includes(q) &&
               !c.neighborhood.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allChurches, query, sizesFilter, featuresFilter, leaningFilter]);

  const isSearching = query.trim().length > 0 || activeFilterCount > 0;

  function openProfile(church: Church) {
    navigation.navigate('ChurchProfile', { churchId: church.id });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header + search */}
      <View style={styles.topBar}>
        <Text style={styles.headerTitle}>Discover</Text>
        <TouchableOpacity
          style={[styles.filterBtn, activeFilterCount > 0 && styles.filterBtnActive]}
          onPress={() => setFilterOpen(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="options-outline" size={18} color={activeFilterCount > 0 ? '#04131a' : '#fef1cd'} />
          {activeFilterCount > 0 && <Text style={styles.filterBtnCount}>{activeFilterCount}</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color="#888" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search churches, denominations…"
            placeholderTextColor="#888"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            clearButtonMode="while-editing"
            autoCorrect={false}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingCenter}>
          <ActivityIndicator color="#fef1cd" />
        </View>
      ) : isSearching ? (
        // ── Search results list ──────────────────────────────────────────────
        <>
          <View style={styles.countRow}>
            <Text style={styles.countTxt}>
              {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <FlatList
            data={filteredResults}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ChurchListRow church={item} onPress={() => openProfile(item)} />
            )}
            contentContainerStyle={styles.listPad}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={<EmptyState query={query} />}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
          />
        </>
      ) : (
        // ── Curated browse sections ──────────────────────────────────────────
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.browsePad}>
          {/* All churches count */}
          <Text style={styles.browseIntro}>
            {allChurches.length} churches — browse by tradition or ministry
          </Text>

          {SECTIONS.map((section) => {
            const churches = allChurches.filter(section.filter);
            if (churches.length === 0) return null;
            return (
              <View key={section.id} style={styles.sectionBlock}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <Text style={styles.sectionCount}>{churches.length}</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.cardRow}
                >
                  {churches.map((church) => (
                    <ChurchCard
                      key={church.id}
                      church={church}
                      onPress={() => openProfile(church)}
                    />
                  ))}
                </ScrollView>
              </View>
            );
          })}

          <View style={{ height: 24 }} />
        </ScrollView>
      )}

      <FilterModal visible={filterOpen} onClose={() => setFilterOpen(false)} />
    </SafeAreaView>
  );
}

// ── Church card (horizontal scroll) ──────────────────────────────────────────

function ChurchCard({ church, onPress }: { church: Church; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      {church.heroImageUrl ? (
        <Image source={{ uri: church.heroImageUrl }} style={styles.cardImage} resizeMode="cover" />
      ) : (
        <View style={styles.cardImageFallback}>
          <Text style={styles.cardImageLetter}>{church.name[0]}</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.cardName} numberOfLines={2}>{church.name}</Text>
        <Text style={styles.cardDenom} numberOfLines={1}>
          {church.denominationShort || church.denomination}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardSize}>{SIZE_LABEL[church.size] || church.size}</Text>
          {church.neighborhood ? (
            <Text style={styles.cardNeighborhood} numberOfLines={1}>{church.neighborhood}</Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ── Church list row (search results) ─────────────────────────────────────────

function ChurchListRow({ church, onPress }: { church: Church; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.listRow} onPress={onPress} activeOpacity={0.7}>
      {church.heroImageUrl ? (
        <Image source={{ uri: church.heroImageUrl }} style={styles.listThumb} resizeMode="cover" />
      ) : (
        <View style={styles.listThumbFallback}>
          <Text style={styles.listThumbLetter}>{church.name[0]}</Text>
        </View>
      )}
      <View style={styles.listRowLeft}>
        <Text style={styles.listRowName} numberOfLines={1}>{church.name}</Text>
        <Text style={styles.listRowMeta} numberOfLines={1}>
          {church.denominationShort || church.denomination}
          {church.neighborhood ? ` · ${church.neighborhood}` : ''}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color="rgba(254,241,205,0.3)" />
    </TouchableOpacity>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="search-outline" size={36} color="#555" />
      <Text style={styles.emptyTitle}>No results</Text>
      <Text style={styles.emptyBody}>No churches matching "{query}"</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04131a' },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: { color: '#fef1cd', fontSize: 22, fontWeight: '800' },
  filterBtn: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#0e2530',
    alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 4,
  },
  filterBtnActive: { backgroundColor: '#fef1cd' },
  filterBtnCount: { fontSize: 12, fontWeight: '700', color: '#04131a' },

  searchRow: { paddingHorizontal: 16, paddingBottom: 10 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0e2530', borderRadius: 12,
    paddingHorizontal: 10, height: 42,
  },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, color: '#fef1cd', fontSize: 14 },

  loadingCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Search results
  countRow: { paddingHorizontal: 16, paddingBottom: 6 },
  countTxt: { color: 'rgba(254,241,205,0.5)', fontSize: 12 },
  listPad: { paddingHorizontal: 16, paddingBottom: 24 },
  separator: { height: 1, backgroundColor: 'rgba(254,241,205,0.08)' },
  listRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, gap: 12,
  },
  listThumb: { width: 48, height: 48, borderRadius: 8 },
  listThumbFallback: {
    width: 48, height: 48, borderRadius: 8,
    backgroundColor: '#0e2530', alignItems: 'center', justifyContent: 'center',
  },
  listThumbLetter: { color: 'rgba(254,241,205,0.4)', fontSize: 18, fontWeight: '700' },
  listRowLeft: { flex: 1, gap: 3 },
  listRowName: { color: '#fef1cd', fontSize: 14, fontWeight: '700' },
  listRowMeta: { color: 'rgba(254,241,205,0.5)', fontSize: 12 },

  // Browse sections
  browsePad: { paddingBottom: 16 },
  browseIntro: {
    color: 'rgba(254,241,205,0.35)',
    fontSize: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sectionBlock: { marginBottom: 28 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionTitle: { color: '#fef1cd', fontSize: 15, fontWeight: '700' },
  sectionCount: { color: 'rgba(254,241,205,0.35)', fontSize: 12 },
  cardRow: { paddingHorizontal: 16, gap: 10 },

  // Church cards
  card: {
    width: 160,
    backgroundColor: '#0e2530',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.07)',
  },
  cardImage: { width: 160, height: 90 },
  cardImageFallback: {
    width: 160, height: 90,
    backgroundColor: '#071e28',
    alignItems: 'center', justifyContent: 'center',
  },
  cardImageLetter: { color: 'rgba(254,241,205,0.15)', fontSize: 40, fontWeight: '800' },
  cardBody: { padding: 10, gap: 3 },
  cardName: { color: '#fef1cd', fontSize: 13, fontWeight: '700', lineHeight: 17 },
  cardDenom: { color: 'rgba(254,241,205,0.5)', fontSize: 11 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  cardSize: {
    color: '#e1a604', fontSize: 10, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  cardNeighborhood: { color: 'rgba(254,241,205,0.35)', fontSize: 10, flex: 1 },

  empty: { paddingTop: 80, alignItems: 'center', gap: 10 },
  emptyTitle: { color: '#fef1cd', fontSize: 16, fontWeight: '600' },
  emptyBody: { color: 'rgba(254,241,205,0.5)', fontSize: 13, textAlign: 'center', paddingHorizontal: 40 },
});
