import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking,
  Dimensions,
  Image,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { Church } from '../types/church';
import CHURCHES from '../data/churches';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const OC_REGION: Region = {
  latitude: 33.7175,
  longitude: -117.8311,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5,
};

const MARKER_ICON = require('../../Assets/marker-icon.png');

const SIZE_LABEL: Record<string, string> = {
  small: 'Small',
  medium: 'Mid-size',
  large: 'Large',
  mega: 'Mega Church',
};

export default function MapScreen() {
  const [selected, setSelected] = useState<Church | null>(null);
  const mapRef = useRef<MapView>(null);

  function selectChurch(church: Church) {
    setSelected(church);
    mapRef.current?.animateToRegion(
      { latitude: church.lat, longitude: church.lng, latitudeDelta: 0.04, longitudeDelta: 0.04 },
      400
    );
  }

  const validWebsite = selected?.website && !selected.website.includes('UNVERIFIED')
    ? selected.website
    : null;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={OC_REGION}
        showsUserLocation
      >
        {CHURCHES.map((church) => (
          <Marker
            key={church.id}
            coordinate={{ latitude: church.lat, longitude: church.lng }}
            onPress={() => selectChurch(church)}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <Image
              source={MARKER_ICON}
              style={{ width: 36, height: 36, opacity: selected?.id === church.id ? 1 : 0.85 }}
              resizeMode="contain"
            />
          </Marker>
        ))}
      </MapView>

      {selected ? (
        <View style={styles.panel}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => setSelected(null)}>
            <Text style={styles.closeTxt}>✕</Text>
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.churchName}>{selected.name}</Text>
            {selected.tagline ? <Text style={styles.tagline}>{selected.tagline}</Text> : null}

            <View style={styles.badgeRow}>
              {selected.lgbtqAffirming && <Badge label="ONA" color="#2a9d5c" />}
              {selected.spanishService && <Badge label="Español" color="#3f88c5" />}
              {selected.multiethnic && <Badge label="Multiethnic" color="#7b61ff" />}
              {selected.size === 'mega' && <Badge label="Mega Church" color="#e1a604" />}
            </View>

            <InfoRow label="Denomination" value={selected.denominationShort || selected.denomination} />
            <InfoRow label="Neighborhood" value={selected.neighborhood} />
            <InfoRow label="Pastor" value={selected.leadership?.seniorPastor?.name} />
            <InfoRow label="Style" value={selected.worship?.style} />
            <InfoRow label="Services" value={selected.worship?.serviceTime} />
            <InfoRow label="Size" value={SIZE_LABEL[selected.size] || selected.size} />

            {selected.description ? (
              <Text style={styles.description}>{selected.description}</Text>
            ) : null}

            {validWebsite ? (
              <TouchableOpacity
                style={styles.websiteBtn}
                onPress={() => Linking.openURL(validWebsite)}
              >
                <Text style={styles.websiteTxt}>Visit Website →</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        </View>
      ) : (
        <View style={styles.hintBar}>
          <Text style={styles.hintTxt}>{CHURCHES.length} churches in Orange County — tap a pin</Text>
        </View>
      )}
    </View>
  );
}

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.badgeTxt}>{label}</Text>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value || value.includes('UNVERIFIED')) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: SCREEN_HEIGHT * 0.55,
    backgroundColor: '#fef1cd',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
  },
  closeBtn: { position: 'absolute', top: 12, right: 16, zIndex: 10, padding: 4 },
  closeTxt: { fontSize: 18, color: '#04131a' },

  churchName: { fontSize: 18, fontWeight: '700', color: '#04131a', marginBottom: 2, paddingRight: 28 },
  tagline: { fontSize: 13, color: '#666', fontStyle: 'italic', marginBottom: 10 },

  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  badgeTxt: { color: '#fff', fontSize: 11, fontWeight: '600' },

  infoRow: { flexDirection: 'row', marginBottom: 5 },
  infoLabel: { width: 100, fontSize: 13, fontWeight: '600', color: '#04131a' },
  infoValue: { flex: 1, fontSize: 13, color: '#444' },

  description: { fontSize: 12, color: '#555', lineHeight: 18, marginTop: 10, marginBottom: 12 },

  websiteBtn: {
    backgroundColor: '#04131a',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  websiteTxt: { color: '#fef1cd', fontWeight: '600', fontSize: 14 },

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
