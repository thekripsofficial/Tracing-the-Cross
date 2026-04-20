import React, { useState, useRef } from 'react';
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

export default function MapScreen() {
  const navigation = useNavigation<TabScreenNavigationProp>();
  const { filtered, total, loading, activeFilterCount } = useFilters();

  const [selected, setSelected] = useState<Church | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const mapRef = useRef<MapView>(null);

  function selectChurch(church: Church) {
    setSelected(church);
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
      >
        {filtered.map((church) => (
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

      {/* Read button — top left */}
      <TouchableOpacity
        style={styles.readBtn}
        onPress={() => navigation.navigate('ConfessionsList')}
        activeOpacity={0.8}
      >
        <Ionicons name="book-outline" size={20} color="#fef1cd" />
        <Text style={styles.readBtnText}>Read</Text>
      </TouchableOpacity>

      {/* Hamburger / filter button */}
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

      {/* Church teaser — tap to see full profile */}
      {selected ? (
        <View style={styles.teaser}>
          <View style={styles.teaserLeft}>
            <Text style={styles.teaserName} numberOfLines={1}>{selected.name}</Text>
            <Text style={styles.teaserSub} numberOfLines={1}>
              {selected.denominationShort || selected.denomination} · {selected.neighborhood} · {SIZE_LABEL[selected.size]}
            </Text>
            <View style={styles.badgeRow}>
              {selected.lgbtqAffirming && <Dot color="#2a9d5c" label="ONA" />}
              {selected.spanishService && <Dot color="#3f88c5" label="ES" />}
              {selected.multiethnic && <Dot color="#7b61ff" label="Multi" />}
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
          {loading ? (
            <ActivityIndicator size="small" color="rgba(254,241,205,0.6)" />
          ) : (
            <Text style={styles.hintTxt}>
              {activeFilterCount > 0
                ? `${filtered.length} of ${total} churches (filtered) — tap a pin`
                : `${total} churches in Orange County — tap a pin`}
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
  // Source image is 1024×1536 (2:3 ratio)
  const width = selected ? 46 : 36;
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

  pin: { backgroundColor: '#04131a', alignItems: 'center', justifyContent: 'center' },
  crossV: { position: 'absolute', width: 3, height: '60%', backgroundColor: '#fef1cd', borderRadius: 2 },
  crossH: { position: 'absolute', width: '55%', height: 3, backgroundColor: '#fef1cd', borderRadius: 2, top: '30%' },

  readBtn: {
    position: 'absolute',
    top: 56,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#04131a',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
  },
  readBtnText: {
    color: '#fef1cd',
    fontSize: 13,
    fontWeight: '600',
  },
});
