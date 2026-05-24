import React from 'react';
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { findDenomination, DenominationData } from '../data/denominations';
import { RootStackParamList } from '../navigation/types';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface Props {
  denomination: string | null; // pass church.denomination; null = closed
  onClose: () => void;
}

export default function DenominationModal({ denomination, onClose }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const data: DenominationData | null = denomination
    ? findDenomination(denomination)
    : null;

  const visible = !!denomination;

  const openConfession = (documentId: string) => {
    onClose();
    setTimeout(() => navigation.navigate('ConfessionReader', { confessionId: documentId }), 300);
  };

  const openFullProfile = () => {
    if (!data) return;
    onClose();
    setTimeout(() => navigation.navigate('Denomination', { denominationId: data.id }), 300);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.sheet} edges={['bottom']}>

          {/* Drag handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title} numberOfLines={2}>
                {data?.name ?? denomination}
              </Text>
              {data && (
                <View style={[styles.traditionBadge, { backgroundColor: data.traditionColor + '33', borderColor: data.traditionColor + '66' }]}>
                  <Text style={[styles.traditionTxt, { color: data.traditionColor === '#2a2a2a' ? '#fef1cd' : data.traditionColor }]}>
                    {data.tradition}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={12}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          {data ? (
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Overview */}
              <Section title="Overview">
                <Text style={styles.body}>{data.overview}</Text>
              </Section>

              {/* Origins */}
              <Section title="Origins & History">
                <InfoRow label="Founded" value={data.founded} />
                <InfoRow
                  label={data.founders.length === 1 ? 'Founder' : 'Founders'}
                  value={data.founders.join('\n')}
                />

                {data.schism && (
                  <View style={styles.schismBox}>
                    <Text style={styles.schismLabel}>SPLIT FROM</Text>
                    <Text style={styles.schismFrom}>{data.schism.from}</Text>
                    <Text style={styles.schismYear}>{data.schism.year}</Text>
                    <Text style={styles.schismReason}>{data.schism.reason}</Text>
                  </View>
                )}

                {data.notableSchisms && data.notableSchisms.length > 0 && (
                  <View style={styles.notableSchisms}>
                    <Text style={styles.notableSchismsLabel}>NOTABLE SPLITS FROM THIS BODY</Text>
                    {data.notableSchisms.map((s, i) => (
                      <View key={i} style={styles.schismItem}>
                        <View style={styles.bullet} />
                        <Text style={styles.schismItemTxt}>{s}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </Section>

              {/* Confessions */}
              {data.confessions.length > 0 && (
                <Section title="Creeds & Confessions">
                  {data.confessions.map((c, i) => (
                    c.documentId ? (
                      <TouchableOpacity
                        key={i}
                        style={[styles.confessionCard, styles.confessionCardTappable]}
                        onPress={() => openConfession(c.documentId!)}
                        activeOpacity={0.75}
                      >
                        <View style={styles.confessionHeader}>
                          <Text style={styles.confessionName}>{c.name}</Text>
                          <View style={styles.confessionHeaderRight}>
                            <Text style={styles.confessionYear}>{c.year}</Text>
                            <Ionicons name="chevron-forward" size={14} color="rgba(254,241,205,0.3)" />
                          </View>
                        </View>
                        <Text style={styles.confessionDesc}>{c.description}</Text>
                        <View style={styles.readBadge}>
                          <Ionicons name="book-outline" size={11} color="#e1a604" />
                          <Text style={styles.readBadgeText}>Read document</Text>
                        </View>
                      </TouchableOpacity>
                    ) : (
                      <View key={i} style={styles.confessionCard}>
                        <View style={styles.confessionHeader}>
                          <Text style={styles.confessionName}>{c.name}</Text>
                          <Text style={styles.confessionYear}>{c.year}</Text>
                        </View>
                        <Text style={styles.confessionDesc}>{c.description}</Text>
                      </View>
                    )
                  ))}
                </Section>
              )}

              {/* Core Tenets */}
              {data.coreTenets.length > 0 && (
                <Section title="Core Tenets & Beliefs">
                  {data.coreTenets.map((d, i) => (
                    <View key={i} style={styles.distinctiveRow}>
                      <View style={styles.bullet} />
                      <Text style={styles.distinctiveTxt}>{d}</Text>
                    </View>
                  ))}
                </Section>
              )}

              {/* See full profile */}
              <TouchableOpacity style={styles.fullProfileBtn} onPress={openFullProfile} activeOpacity={0.8}>
                <Text style={styles.fullProfileTxt}>See full denomination profile</Text>
                <Ionicons name="arrow-forward" size={14} color="#04131a" />
              </TouchableOpacity>

              <View style={{ height: 24 }} />
            </ScrollView>
          ) : (
            // No data for this denomination yet
            <View style={styles.noData}>
              <Text style={styles.noDataTitle}>{denomination}</Text>
              <Text style={styles.noDataBody}>
                Detailed history for this denomination isn't available yet.
              </Text>
            </View>
          )}

        </SafeAreaView>
      </View>
    </Modal>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#04131a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: SCREEN_HEIGHT * 0.90,
  },

  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(254,241,205,0.25)',
    marginTop: 10,
    marginBottom: 4,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.12)',
    gap: 12,
  },
  headerText: { flex: 1, gap: 8 },
  title: { color: '#fef1cd', fontSize: 20, fontWeight: '800', lineHeight: 26 },
  traditionBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  traditionTxt: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  closeBtn: { padding: 4, marginTop: 2 },
  closeTxt: { color: 'rgba(254,241,205,0.6)', fontSize: 18 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },

  section: {
    paddingTop: 22,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.07)',
    gap: 10,
  },
  sectionTitle: {
    color: '#fef1cd',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    opacity: 0.5,
    marginBottom: 2,
  },

  body: {
    color: 'rgba(254,241,205,0.75)',
    fontSize: 14,
    lineHeight: 22,
  },

  infoRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  infoLabel: { width: 80, color: 'rgba(254,241,205,0.45)', fontSize: 12, fontWeight: '600', paddingTop: 1 },
  infoValue: { flex: 1, color: '#fef1cd', fontSize: 13, lineHeight: 20 },

  schismBox: {
    borderLeftWidth: 3,
    borderLeftColor: '#e1a604',
    paddingLeft: 12,
    gap: 4,
    marginTop: 4,
  },
  schismLabel: {
    color: '#e1a604',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  schismFrom: { color: '#fef1cd', fontSize: 14, fontWeight: '700' },
  schismYear: { color: 'rgba(254,241,205,0.5)', fontSize: 12 },
  schismReason: { color: 'rgba(254,241,205,0.65)', fontSize: 13, lineHeight: 20, marginTop: 2 },

  notableSchisms: { gap: 6, marginTop: 4 },
  notableSchismsLabel: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  schismItem: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  schismItemTxt: { flex: 1, color: 'rgba(254,241,205,0.6)', fontSize: 12, lineHeight: 18 },

  confessionCard: {
    backgroundColor: 'rgba(254,241,205,0.04)',
    borderRadius: 12,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.1)',
  },
  confessionCardTappable: {
    borderColor: 'rgba(225,166,4,0.25)',
  },
  confessionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  confessionHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  confessionName: { flex: 1, color: '#fef1cd', fontSize: 13, fontWeight: '700', lineHeight: 18 },
  confessionYear: { color: 'rgba(254,241,205,0.4)', fontSize: 11, paddingTop: 2 },
  confessionDesc: { color: 'rgba(254,241,205,0.6)', fontSize: 12, lineHeight: 18 },
  readBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  readBadgeText: { color: '#e1a604', fontSize: 11, fontWeight: '600' },

  distinctiveRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  distinctiveTxt: { flex: 1, color: 'rgba(254,241,205,0.75)', fontSize: 13, lineHeight: 20 },

  bullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#e1a604',
    marginTop: 7,
    flexShrink: 0,
  },

  fullProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fef1cd',
    borderRadius: 12,
    paddingVertical: 13,
    marginTop: 8,
  },
  fullProfileTxt: { color: '#04131a', fontSize: 14, fontWeight: '700' },

  noData: { padding: 32, alignItems: 'center', gap: 10 },
  noDataTitle: { color: '#fef1cd', fontSize: 16, fontWeight: '700' },
  noDataBody: { color: 'rgba(254,241,205,0.5)', fontSize: 13, textAlign: 'center' },
});
