import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Region } from 'react-native-maps';
import { useNavigation } from '@react-navigation/native';

import { Church } from '../types/church';
import { useFilters } from '../context/FilterContext';
import FilterModal from '../components/FilterModal';
import { TabScreenNavigationProp } from '../navigation/types';
import { fetchNearbyChurches, Bounds } from '../services/api';
import CHURCHES from '../data/churches';

const OC_REGION: Region = {
  latitude: 33.7175,
  longitude: -117.8311,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5,
};

const SIZE_LABEL: Record<string, string> = {
  small: 'Small',
  medium: 'Mid-size',
  large: 'Large',
  mega: 'Mega',
};

/** Compute fetch limit from latitudeDelta — fewer pins when zoomed out. */
function limitForDelta(delta: number): number {
  if (delta > 2.0)  return 30;
  if (delta > 0.8)  return 75;
  if (delta > 0.25) return 150;
  return 300;
}

function regionToBounds(region: Region): Bounds {
  const halfLat = region.latitudeDelta / 2;
  const halfLng = region.longitudeDelta / 2;
  return {
    minLat: region.latitude - halfLat,
    maxLat: region.latitude + halfLat,
    minLng: region.longitude - halfLng,
    maxLng: region.longitude + halfLng,
  };
}

function churchInBounds(church: Church, bounds: Bounds): boolean {
  return (
    church.lat >= bounds.minLat &&
    church.lat <= bounds.maxLat &&
    church.lng >= bounds.minLng &&
    church.lng <= bounds.maxLng
  );
}

export default function MapScreen() {
  const navigation = useNavigation<TabScreenNavigationProp>();
  const { sizesFilter, featuresFilter, leaningFilter, activeFilterCount } = useFilters();

  const [selected, setSelected]         = useState<Church | null>(null);
  const [filterOpen, setFilterOpen]     = useState(false);
  const [fetching, setFetching]         = useState(false);
  const [searchPending, setSearchPending] = useState(false);
  const [visibleChurches, setVisibleChurches] = useState<Church[]>([]);

  const regionRef = useRef<Region>(OC_REGION);
  const mapRef    = useRef<MapView>(null);
  // Prevents onRegionChangeComplete from clearing selection after a programmatic animateToRegion
  const skipNextRegionChange = useRef(false);

  // Apply client-side filters to a church list
  const applyFilters = useCallback((churches: Church[]): Church[] => {
    return churches.filter((c) => {
      if (sizesFilter.length > 0 && !sizesFilter.includes(c.size)) return false;
      if (featuresFilter.includes('lgbtq')      && !c.lgbtqAffirming)   return false;
      if (featuresFilter.includes('spanish')    && !c.spanishService)   return false;
      if (featuresFilter.includes('multiethnic') && !c.multiethnic)     return false;
      if (featuresFilter.includes('college')    && !c.collegeMinistry)  return false;
      if (featuresFilter.includes('kids')       && !c.kidsMinistry)     return false;
      if (leaningFilter.length > 0 && !leaningFilter.includes(c.politicalLeaning)) return false;
      return true;
    });
  }, [sizesFilter, featuresFilter, leaningFilter]);

  const searchArea = useCallback(async (region: Region) => {
    setFetching(true);
    setSearchPending(false);
    const bounds = regionToBounds(region);
    const limit  = limitForDelta(region.latitudeDelta);

    // Static churches within bounds
    const staticInBounds = applyFilters(CHURCHES.filter((c) => churchInBounds(c, bounds)));

    // DB churches from server
    const dbRaw = await fetchNearbyChurches(bounds, limit);
    const dbFiltered = applyFilters(dbRaw as Church[]);

    // Merge — dedupe by id
    const seen = new Set<string>();
    const merged: Church[] = [];
    for (const c of [...staticInBounds, ...dbFiltered]) {
      if (!seen.has(c.id)) { seen.add(c.id); merged.push(c); }
    }

    setVisibleChurches(merged);
    setFetching(false);
  }, [applyFilters]);

  // Initial load for OC region
  useEffect(() => {
    searchArea(OC_REGION);
  }, []);

  // Re-search when filters change
  useEffect(() => {
    searchArea(regionRef.current);
  }, [sizesFilter, featuresFilter, leaningFilter]);

  function onRegionChangeComplete(region: Region) {
    regionRef.current = region;
    if (skipNextRegionChange.current) {
      skipNextRegionChange.current = false;
      return;
    }
    setSearchPending(true);
    setSelected(null);
  }

  function selectChurch(church: Church) {
    setSelected(church);
    skipNextRegionChange.current = true;
    mapRef.current?.animateToRegion(
      { latitude: church.lat, longitude: church.lng, latitudeDelta: 0.04, longitudeDelta: 0.04 },
      400
    );
  }

  function openProfile(church: Church) {
    navigation.navigate('ChurchProfile', { churchId: church.id });
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={OC_REGION}
        showsUserLocation
        onRegionChangeComplete={onRegionChangeComplete}
      >
        {visibleChurches.map((church) => (
          <Marker
            key={church.id}
            coordinate={{ latitude: church.lat, longitude: church.lng }}
            onPress={() => selectChurch(church)}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <CrossPin selected={selected?.id === church.id} />
          </Marker>
        ))}
      </MapView>

      {/* Filter button — top right */}
      <TouchableOpacity
        style={styles.hamburgerBtn}
        onPress={() => setFilterOpen(true)}
        activeOpacity={0.8}
      >
        <View style={styles.hamburgerLine} />
        <View style={styles.hamburgerLine} />
        <View style={styles.hamburgerLine} />
        {activeFilterCount > 0 && (
          <View style={styles.filterBadge}>
            <Text style={styles.filterBadgeTxt}>{activeFilterCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* "Search this area" button */}
      {searchPending && !fetching && (
        <TouchableOpacity
          style={styles.searchAreaBtn}
          onPress={() => searchArea(regionRef.current)}
          activeOpacity={0.85}
        >
          <Ionicons name="search-outline" size={14} color="#04131a" />
          <Text style={styles.searchAreaTxt}>Search this area</Text>
        </TouchableOpacity>
      )}

      {/* Loading indicator */}
      {fetching && (
        <View style={styles.searchAreaBtn}>
          <ActivityIndicator size="small" color="#04131a" />
          <Text style={styles.searchAreaTxt}>Loading…</Text>
        </View>
      )}

      {/* Church teaser card */}
      {selected ? (
        <View style={styles.teaser}>
          <View style={styles.teaserLeft}>
            <Text style={styles.teaserName} numberOfLines={1}>{selected.name}</Text>
            <Text style={styles.teaserSub} numberOfLines={1}>
              {selected.denominationShort || selected.denomination}
              {selected.neighborhood ? ` · ${selected.neighborhood}` : ''}
              {` · ${SIZE_LABEL[selected.size] || selected.size}`}
            </Text>
            <View style={styles.badgeRow}>
              {selected.lgbtqAffirming && <Dot color="#2a9d5c" label="ONA" />}
              {selected.spanishService  && <Dot color="#3f88c5" label="ES" />}
              {selected.multiethnic     && <Dot color="#7b61ff" label="Multi" />}
            </View>
          </View>
          <View style={styles.teaserRight}>
            <TouchableOpacity
              style={styles.profileBtn}
              onPress={() => openProfile(selected)}
              activeOpacity={0.8}
            >
              <Text style={styles.profileBtnTxt}>View Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSelected(null)} hitSlop={8} style={styles.dismissBtn}>
              <Text style={styles.dismissTxt}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.hintBar}>
          {fetching ? (
            <ActivityIndicator size="small" color="rgba(254,241,205,0.6)" />
          ) : (
            <Text style={styles.hintTxt}>
              {visibleChurches.length} church{visibleChurches.length !== 1 ? 'es' : ''} in view
              {activeFilterCount > 0 ? ' · filtered' : ''}
              {' — tap a pin'}
            </Text>
          )}
        </View>
      )}

      <FilterModal visible={filterOpen} onClose={() => setFilterOpen(false)} />
    </View>
  );
}

const CHURCH_PIN = require('../../assets/churchPinBlack.png');

function CrossPin({ selected }: { selected: boolean }) {
  const width  = selected ? 46 : 36;
  const height = width * 1.5;
  return (
    <Image
      source={CHURCH_PIN}
      style={{ width, height, opacity: selected ? 1 : 0.9 }}
      resizeMode="contain"
    />
  );
}

function Dot({ color, label }: { color: string; label: string }) {
  return (
    <View style={[styles.dot, { backgroundColor: color }]}>
      <Text style={styles.dotTxt}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  hamburgerBtn: {
    position: 'absolute',
    top: 56,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#04131a',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
  },
  hamburgerLine: { width: 20, height: 2, backgroundColor: '#fef1cd', borderRadius: 1 },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#e1a604',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeTxt: { color: '#04131a', fontSize: 10, fontWeight: '700' },

  searchAreaBtn: {
    position: 'absolute',
    top: 56,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fef1cd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
  },
  searchAreaTxt: { color: '#04131a', fontSize: 13, fontWeight: '700' },

  teaser: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef1cd',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 10,
    gap: 12,
  },
  teaserLeft: { flex: 1, gap: 3 },
  teaserName: { fontSize: 16, fontWeight: '700', color: '#04131a' },
  teaserSub: { fontSize: 12, color: '#555' },
  badgeRow: { flexDirection: 'row', gap: 5, marginTop: 2 },
  dot: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10 },
  dotTxt: { color: '#fff', fontSize: 10, fontWeight: '600' },

  teaserRight: { alignItems: 'flex-end', gap: 8 },
  profileBtn: {
    backgroundColor: '#04131a',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  profileBtnTxt: { color: '#fef1cd', fontSize: 13, fontWeight: '600' },
  dismissBtn: { padding: 2 },
  dismissTxt: { color: '#04131a', fontSize: 16 },

  hintBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#04131a',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  hintTxt: { color: '#fef1cd', textAlign: 'center', fontSize: 13 },

});

