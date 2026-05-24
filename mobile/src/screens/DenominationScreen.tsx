import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { findDenomination } from '../data/denominations';
import { RootStackParamList } from '../navigation/types';
import CHURCHES from '../data/churches';

type Route = RouteProp<RootStackParamList, 'Denomination'>;
type Nav   = NativeStackNavigationProp<RootStackParamList>;

export default function DenominationScreen() {
  const route      = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const data       = findDenomination(route.params.denominationId);

  if (!data) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.center}>
          <Text style={styles.notFound}>Denomination not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Churches that belong to this denomination
  const relatedChurches = CHURCHES.filter((c) =>
    data.aliases.some(
      (a) =>
        c.denomination.toLowerCase().includes(a.toLowerCase()) ||
        (c.denominationShort ?? '').toLowerCase().includes(a.toLowerCase())
    )
  );

  const traditionColor = data.traditionColor === '#2a2a2a' ? '#fef1cd' : data.traditionColor;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero band ── */}
        <View style={[styles.heroBand, { backgroundColor: data.traditionColor + '33', borderBottomColor: data.traditionColor + '55' }]}>
          <View style={[styles.traditionPill, { backgroundColor: data.traditionColor + '44', borderColor: data.traditionColor + '88' }]}>
            <Text style={[styles.traditionPillTxt, { color: traditionColor }]}>{data.tradition}</Text>
          </View>
          <Text style={styles.heroName}>{data.name}</Text>
          {data.membership && (
            <Text style={styles.heroMembership}>{data.membership}</Text>
          )}
          <View style={styles.heroMeta}>
            <View style={styles.heroMetaItem}>
              <Ionicons name="calendar-outline" size={13} color="rgba(254,241,205,0.45)" />
              <Text style={styles.heroMetaTxt}>Founded {data.founded}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>

          {/* ── Overview ── */}
          <Section title="Overview">
            <Text style={styles.bodyTxt}>{data.overview}</Text>
          </Section>

          {/* ── Origins & Schisms ── */}
          <Section title="Origins & History">
            <Row label={data.founders.length === 1 ? 'Founder' : 'Founders'} value={data.founders.join('\n')} />

            {data.schism && (
              <View style={styles.schismBox}>
                <Text style={styles.schismCap}>SPLIT FROM</Text>
                <Text style={styles.schismFrom}>{data.schism.from}</Text>
                <Text style={styles.schismYear}>{data.schism.year}</Text>
                <Text style={styles.schismReason}>{data.schism.reason}</Text>
              </View>
            )}

            {data.notableSchisms && data.notableSchisms.length > 0 && (
              <View style={styles.splitList}>
                <Text style={styles.splitListCap}>NOTABLE SPLITS FROM THIS BODY</Text>
                {data.notableSchisms.map((s, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <View style={styles.bullet} />
                    <Text style={styles.bulletTxt}>{s}</Text>
                  </View>
                ))}
              </View>
            )}
          </Section>

          {/* ── Core Tenets ── */}
          {data.coreTenets.length > 0 && (
            <Section title="Core Tenets & Beliefs">
              {data.coreTenets.map((tenet, i) => (
                <View key={i} style={styles.bulletRow}>
                  <View style={[styles.bullet, { backgroundColor: traditionColor }]} />
                  <Text style={styles.bulletTxt}>{tenet}</Text>
                </View>
              ))}
            </Section>
          )}

          {/* ── Creeds & Confessions ── */}
          {data.confessions.length > 0 && (
            <Section title="Creeds & Confessions">
              {data.confessions.map((c, i) => (
                c.documentId ? (
                  <TouchableOpacity
                    key={i}
                    style={[styles.confessionCard, styles.confessionCardLink]}
                    onPress={() => navigation.navigate('ConfessionReader', { confessionId: c.documentId! })}
                    activeOpacity={0.75}
                  >
                    <View style={styles.confessionTop}>
                      <Text style={styles.confessionName}>{c.name}</Text>
                      <View style={styles.confessionRight}>
                        <Text style={styles.confessionYear}>{c.year}</Text>
                        <Ionicons name="chevron-forward" size={14} color="rgba(254,241,205,0.3)" />
                      </View>
                    </View>
                    <Text style={styles.confessionDesc}>{c.description}</Text>
                    <View style={styles.readBadge}>
                      <Ionicons name="book-outline" size={11} color="#e1a604" />
                      <Text style={styles.readBadgeTxt}>Read full document</Text>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <View key={i} style={styles.confessionCard}>
                    <View style={styles.confessionTop}>
                      <Text style={styles.confessionName}>{c.name}</Text>
                      <Text style={styles.confessionYear}>{c.year}</Text>
                    </View>
                    <Text style={styles.confessionDesc}>{c.description}</Text>
                  </View>
                )
              ))}
            </Section>
          )}

          {/* ── Related churches in the dataset ── */}
          {relatedChurches.length > 0 && (
            <Section title={`${data.shortName} Churches in Orange County`}>
              {relatedChurches.map((church) => (
                <TouchableOpacity
                  key={church.id}
                  style={styles.churchRow}
                  onPress={() => navigation.navigate('ChurchProfile', { churchId: church.id })}
                  activeOpacity={0.75}
                >
                  <View style={styles.churchRowLeft}>
                    <Text style={styles.churchName}>{church.name}</Text>
                    <Text style={styles.churchNeighborhood}>{church.neighborhood}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={14} color="rgba(254,241,205,0.25)" />
                </TouchableOpacity>
              ))}
            </Section>
          )}

        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04131a' },
  center:    { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound:  { color: '#fef1cd', fontSize: 15 },

  heroBand: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomWidth: 1,
    gap: 8,
  },
  traditionPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  traditionPillTxt: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  heroName:         { color: '#fef1cd', fontSize: 24, fontWeight: '800', lineHeight: 30 },
  heroMembership:   { color: 'rgba(254,241,205,0.5)', fontSize: 13 },
  heroMeta:         { flexDirection: 'row', gap: 16, marginTop: 2 },
  heroMetaItem:     { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heroMetaTxt:      { color: 'rgba(254,241,205,0.45)', fontSize: 12 },

  body: { paddingHorizontal: 20 },

  section: {
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.08)',
    gap: 10,
  },
  sectionTitle: {
    color: '#fef1cd',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    opacity: 0.5,
    marginBottom: 4,
  },

  bodyTxt:  { color: 'rgba(254,241,205,0.72)', fontSize: 14, lineHeight: 22 },

  row:      { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  rowLabel: { width: 72, color: 'rgba(254,241,205,0.45)', fontSize: 12, fontWeight: '600', paddingTop: 1 },
  rowValue: { flex: 1, color: '#fef1cd', fontSize: 13, lineHeight: 20 },

  schismBox: {
    borderLeftWidth: 3,
    borderLeftColor: '#e1a604',
    paddingLeft: 12,
    gap: 4,
    marginTop: 4,
  },
  schismCap:    { color: '#e1a604', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  schismFrom:   { color: '#fef1cd', fontSize: 14, fontWeight: '700' },
  schismYear:   { color: 'rgba(254,241,205,0.5)', fontSize: 12 },
  schismReason: { color: 'rgba(254,241,205,0.65)', fontSize: 13, lineHeight: 20, marginTop: 2 },

  splitList:    { gap: 6, marginTop: 4 },
  splitListCap: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 9, fontWeight: '700',
    letterSpacing: 1.1, textTransform: 'uppercase', marginBottom: 2,
  },

  bulletRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bullet:    { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#e1a604', marginTop: 7, flexShrink: 0 },
  bulletTxt: { flex: 1, color: 'rgba(254,241,205,0.72)', fontSize: 13, lineHeight: 20 },

  confessionCard: {
    backgroundColor: 'rgba(254,241,205,0.04)',
    borderRadius: 12,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.09)',
  },
  confessionCardLink: { borderColor: 'rgba(225,166,4,0.25)' },
  confessionTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  confessionRight:{ flexDirection: 'row', alignItems: 'center', gap: 4 },
  confessionName: { flex: 1, color: '#fef1cd', fontSize: 13, fontWeight: '700', lineHeight: 18 },
  confessionYear: { color: 'rgba(254,241,205,0.4)', fontSize: 11, paddingTop: 2 },
  confessionDesc: { color: 'rgba(254,241,205,0.6)', fontSize: 12, lineHeight: 18 },
  readBadge:      { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  readBadgeTxt:   { color: '#e1a604', fontSize: 11, fontWeight: '600' },

  churchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.06)',
    gap: 10,
  },
  churchRowLeft:    { flex: 1 },
  churchName:       { color: '#fef1cd', fontSize: 14, fontWeight: '600' },
  churchNeighborhood: { color: 'rgba(254,241,205,0.45)', fontSize: 12, marginTop: 2 },
});
