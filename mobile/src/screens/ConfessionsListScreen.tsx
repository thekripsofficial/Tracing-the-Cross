import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { ALL_CONFESSIONS } from '../data/confessions/index';

type Props = NativeStackScreenProps<RootStackParamList, 'ConfessionsList'>;

// Group confessions by tradition for the list
const TRADITION_ORDER = [
  'Ecumenical',
  'Lutheran',
  'Reformed',
  'Reformed Baptist',
  'Anglican',
  'Baptist / Southern Baptist',
  'Pentecostal / Assemblies of God',
  'Evangelical',
  'Non-Denominational Evangelical',
  'Calvary Chapel / Non-Denominational',
];

function groupByTradition() {
  const map = new Map<string, typeof ALL_CONFESSIONS>();
  for (const doc of ALL_CONFESSIONS) {
    const existing = map.get(doc.tradition) ?? [];
    existing.push(doc);
    map.set(doc.tradition, existing);
  }
  // Sort groups by TRADITION_ORDER, then alphabetically for any not in the list
  const sorted: Array<{ tradition: string; docs: typeof ALL_CONFESSIONS }> = [];
  for (const t of TRADITION_ORDER) {
    if (map.has(t)) {
      sorted.push({ tradition: t, docs: map.get(t)! });
      map.delete(t);
    }
  }
  for (const [tradition, docs] of map) {
    sorted.push({ tradition, docs });
  }
  return sorted;
}

const GROUPS = groupByTradition();

export default function ConfessionsListScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={22} color="#fef1cd" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Creeds & Confessions</Text>
          <Text style={styles.headerSub}>{ALL_CONFESSIONS.length} documents</Text>
        </View>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.intro}>
          The historic confessions of the Christian faith — from the ancient creeds to the
          Reformation standards. Tap any document to read it.
        </Text>

        {GROUPS.map(({ tradition, docs }) => (
          <View key={tradition} style={styles.group}>
            <Text style={styles.groupLabel}>{tradition}</Text>
            {docs.map((doc) => (
              <TouchableOpacity
                key={doc.id}
                style={styles.card}
                onPress={() => navigation.navigate('ConfessionReader', { confessionId: doc.id })}
                activeOpacity={0.75}
              >
                <View style={styles.cardLeft}>
                  <Text style={styles.cardTitle}>{doc.title}</Text>
                  <Text style={styles.cardYear}>{doc.year}</Text>
                </View>
                <View style={styles.cardRight}>
                  <Text style={styles.cardSections}>
                    {doc.sections.length} {doc.sections.length === 1 ? 'section' : 'sections'}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color="rgba(254,241,205,0.3)" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04131a' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.08)',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 60,
  },
  backText: { color: '#fef1cd', fontSize: 14, fontWeight: '500' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { color: '#fef1cd', fontSize: 16, fontWeight: '700' },
  headerSub: { color: 'rgba(254,241,205,0.4)', fontSize: 11, marginTop: 1 },

  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 18 },

  intro: {
    color: 'rgba(254,241,205,0.55)',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 24,
  },

  group: { marginBottom: 28 },
  groupLabel: {
    color: 'rgba(254,241,205,0.35)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(254,241,205,0.04)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.07)',
    marginBottom: 6,
  },
  cardLeft: { flex: 1 },
  cardTitle: { color: '#fef1cd', fontSize: 14, fontWeight: '600', lineHeight: 20 },
  cardYear: { color: 'rgba(254,241,205,0.4)', fontSize: 11, marginTop: 2 },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardSections: { color: 'rgba(254,241,205,0.3)', fontSize: 11 },
});
