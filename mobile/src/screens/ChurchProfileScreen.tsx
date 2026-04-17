import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { Church } from '../types/church';
import ChurchService from '../services/ChurchService';
import { RootStackParamList } from '../navigation/types';
import DenominationModal from '../components/DenominationModal';

const SCREEN_WIDTH = Dimensions.get('window').width;
type ProfileRoute = RouteProp<RootStackParamList, 'ChurchProfile'>;

const SIZE_LABEL: Record<string, string> = {
  small: 'Small',
  medium: 'Mid-size',
  large: 'Large',
  mega: 'Mega Church',
};

const LEANING_COLOR: Record<string, string> = {
  conservative: '#c0392b',
  moderate:     '#7b61ff',
  progressive:  '#2a9d5c',
};

export default function ChurchProfileScreen() {
  const route = useRoute<ProfileRoute>();
  const [church, setChurch] = useState<Church | null>(null);
  const [loading, setLoading] = useState(true);
  const [denomModal, setDenomModal] = useState<string | null>(null);

  useEffect(() => {
    ChurchService.getById(route.params.churchId).then((data) => {
      setChurch(data);
      setLoading(false);
    });
  }, [route.params.churchId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.notFound}>
          <ActivityIndicator color="#fef1cd" />
        </View>
      </SafeAreaView>
    );
  }

  if (!church) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTxt}>Church not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const validWebsite =
    church.website && !church.website.includes('UNVERIFIED') ? church.website : null;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Hero image ── */}
        {church.heroImageUrl ? (
          <Image
            source={{ uri: church.heroImageUrl }}
            style={styles.hero}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.heroFallback}>
            <Text style={styles.heroFallbackLetter}>{church.name[0]}</Text>
          </View>
        )}

        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.name}>{church.name}</Text>
          {church.tagline ? <Text style={styles.tagline}>{church.tagline}</Text> : null}

          {/* Denomination badge — full-width tappable row */}
          <TouchableOpacity
            style={styles.denomBadge}
            onPress={() => setDenomModal(church.denomination)}
            activeOpacity={0.75}
          >
            <View style={styles.denomBadgeLeft}>
              <Text style={styles.denomBadgeCap}>DENOMINATION</Text>
              <Text style={styles.denomBadgeName}>
                {church.denominationShort || church.denomination}
              </Text>
            </View>
            <View style={styles.denomBadgeRight}>
              <Text style={styles.denomBadgeHint}>History & Beliefs</Text>
              <Ionicons name="chevron-forward" size={14} color="rgba(254,241,205,0.35)" />
            </View>
          </TouchableOpacity>

          {/* Size + leaning pills */}
          <View style={styles.pillRow}>
            <Pill label={SIZE_LABEL[church.size] || church.size} />
            <Pill
              label={church.politicalLeaning.charAt(0).toUpperCase() + church.politicalLeaning.slice(1)}
              color={LEANING_COLOR[church.politicalLeaning]}
            />
          </View>

          <View style={styles.badgeRow}>
            {church.lgbtqAffirming && <Badge label="ONA" color="#2a9d5c" />}
            {church.spanishService && <Badge label="Español" color="#3f88c5" />}
            {church.multiethnic && <Badge label="Multiethnic" color="#7b61ff" />}
            {church.collegeMinistry && <Badge label="College Ministry" color="#555" />}
            {church.kidsMinistry && <Badge label="Kids Ministry" color="#555" />}
          </View>
        </View>

        {/* ── About ── */}
        {(church.mission || church.description) && (
          <Section title="About">
            {church.mission ? (
              <Text style={styles.missionTxt}>"{church.mission}"</Text>
            ) : null}
            {church.description ? (
              <Text style={styles.bodyTxt}>{church.description}</Text>
            ) : null}
          </Section>
        )}

        {/* ── Leadership ── */}
        <Section title="Leadership">
          <View style={styles.pastorRow}>
            {church.leadership.seniorPastor.photoUrl ? (
              <Image
                source={{ uri: church.leadership.seniorPastor.photoUrl }}
                style={styles.pastorPhoto}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.pastorPhotoFallback}>
                <Text style={styles.pastorPhotoInitials}>
                  {church.leadership.seniorPastor.name
                    .split(' ')
                    .filter(Boolean)
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </Text>
              </View>
            )}
            <View style={styles.pastorInfo}>
              <Text style={styles.pastorName}>{church.leadership.seniorPastor.name}</Text>
              <Text style={styles.pastorTitle}>{church.leadership.seniorPastor.title}</Text>
            </View>
          </View>
          {church.leadership.seniorPastor.background ? (
            <Text style={styles.bodyTxt}>{church.leadership.seniorPastor.background}</Text>
          ) : null}
        </Section>

        {/* ── Services ── */}
        <Section title="Services">
          <Row label="Style" value={church.worship.style} />
          <Row label="Times" value={church.worship.serviceTime} />
          {church.worship.communion ? (
            <Row label="Communion" value={church.worship.communion} />
          ) : null}
          {church.worship.extraServices?.map((s, i) => (
            <Row key={i} label={i === 0 ? 'Also' : ''} value={s} />
          ))}
          {church.worship.livestream && (
            <Row label="Livestream" value="Available" />
          )}
        </Section>

        {/* ── Ministries ── */}
        {church.ministries.length > 0 && (
          <Section title="Ministries">
            <View style={styles.chipGrid}>
              {church.ministries.map((m) => (
                <View key={m} style={styles.ministryChip}>
                  <Text style={styles.ministryChipTxt}>{m}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* ── History ── */}
        <Section title="History">
          <Row label="Founded" value={church.history.founded} />
          {church.history.milestones.length > 0 && (
            <View style={styles.milestones}>
              {church.history.milestones.map((m, i) => (
                <View key={i} style={styles.milestone}>
                  <View style={styles.milestoneMarker} />
                  <Text style={styles.milestoneTxt}>{m}</Text>
                </View>
              ))}
            </View>
          )}
        </Section>

        {/* ── Campus ── */}
        <Section title="Campus">
          <Row label="Address" value={church.address} />
          <Row label="Neighborhood" value={church.neighborhood} />
          {church.phone && !church.phone.includes('UNVERIFIED') && (
            <Row label="Phone" value={church.phone} />
          )}
          {church.email && !church.email.includes('UNVERIFIED') && (
            <Row label="Email" value={church.email} />
          )}
        </Section>

        {/* ── Connect ── */}
        <Section title="Connect">
          {validWebsite && (
            <LinkButton
              label="Visit Website"
              icon="globe-outline"
              onPress={() => Linking.openURL(validWebsite)}
            />
          )}
          {church.social.facebook && (
            <LinkButton
              label="Facebook"
              icon="logo-facebook"
              onPress={() => Linking.openURL(church.social.facebook!)}
            />
          )}
          {church.social.instagram && (
            <LinkButton
              label="Instagram"
              icon="logo-instagram"
              onPress={() => Linking.openURL(church.social.instagram!)}
            />
          )}
          {!validWebsite && !church.social.facebook && !church.social.instagram && (
            <Text style={styles.noLinksTxt}>No links available</Text>
          )}
        </Section>

        {/* ── Data provenance ── */}
        {(church.dataConfidence || church.verifiedAt || church.sources?.length) ? (
          <Section title="Data">
            {church.dataConfidence && (
              <Row label="Confidence" value={church.dataConfidence} />
            )}
            {church.verifiedAt && (
              <Row label="Verified" value={new Date(church.verifiedAt).toLocaleDateString()} />
            )}
            {church.lastCrawledAt && (
              <Row label="Last crawled" value={new Date(church.lastCrawledAt).toLocaleDateString()} />
            )}
            {church.sources && church.sources.length > 0 && (
              <View style={styles.sources}>
                {church.sources.map((s, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.sourceRow}
                    onPress={() => Linking.openURL(s.sourceUrl)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.sourceField}>{s.field}</Text>
                    <Text style={styles.sourceUrl} numberOfLines={1}>{s.sourceUrl}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Section>
        ) : null}

        <View style={{ height: 32 }} />
      </ScrollView>

      <DenominationModal
        denomination={denomModal}
        onClose={() => setDenomModal(null)}
      />
    </SafeAreaView>
  );
}

// ── Sub-components ─────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value || value.includes('UNVERIFIED')) return null;
  return (
    <View style={styles.row}>
      {label ? <Text style={styles.rowLabel}>{label}</Text> : null}
      <Text style={[styles.rowValue, !label && styles.rowValueFull]}>{value}</Text>
    </View>
  );
}

function Pill({ label, color, onPress }: { label: string; color?: string; onPress?: () => void }) {
  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.pill, styles.pillTappable, color ? { backgroundColor: color + '22', borderColor: color + '55' } : {}]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.pillTxt, color ? { color } : {}]}>{label}</Text>
        <Text style={styles.pillHint}>ⓘ</Text>
      </TouchableOpacity>
    );
  }
  return (
    <View style={[styles.pill, color ? { backgroundColor: color + '22', borderColor: color + '55' } : {}]}>
      <Text style={[styles.pillTxt, color ? { color } : {}]}>{label}</Text>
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

function LinkButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.linkBtn} onPress={onPress} activeOpacity={0.8}>
      <Ionicons name={icon as any} size={18} color="#fef1cd" style={styles.linkIcon} />
      <Text style={styles.linkBtnTxt}>{label}</Text>
      <Ionicons name="chevron-forward" size={14} color="rgba(254,241,205,0.4)" />
    </TouchableOpacity>
  );
}

// ── Styles ────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04131a' },
  scroll: { paddingHorizontal: 20 },

  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundTxt: { color: '#fef1cd', fontSize: 15 },

  // Hero image
  hero: { width: SCREEN_WIDTH, height: 220 },
  heroFallback: {
    width: SCREEN_WIDTH,
    height: 220,
    backgroundColor: '#0e2530',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFallbackLetter: { color: 'rgba(254,241,205,0.15)', fontSize: 96, fontWeight: '800' },

  // Pastor photo
  pastorRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pastorPhoto: { width: 64, height: 64, borderRadius: 32 },
  pastorPhotoFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#0e2530',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pastorPhotoInitials: { color: '#fef1cd', fontSize: 20, fontWeight: '700' },
  pastorInfo: { flex: 1, gap: 2 },
  pastorName: { color: '#fef1cd', fontSize: 15, fontWeight: '700' },
  pastorTitle: { color: 'rgba(254,241,205,0.5)', fontSize: 12 },

  // Header
  header: { paddingTop: 20, paddingBottom: 8, gap: 10 },
  name: { color: '#fef1cd', fontSize: 24, fontWeight: '800', lineHeight: 30 },
  tagline: { color: 'rgba(254,241,205,0.6)', fontSize: 14, fontStyle: 'italic' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.25)',
    backgroundColor: 'rgba(254,241,205,0.08)',
  },
  pillTxt: { color: 'rgba(254,241,205,0.8)', fontSize: 12, fontWeight: '600' },
  pillTappable: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pillHint: { color: 'rgba(254,241,205,0.35)', fontSize: 11 },

  // Denomination badge
  denomBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(254,241,205,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  denomBadgeLeft: { flex: 1, gap: 3 },
  denomBadgeCap: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  denomBadgeName: { color: '#fef1cd', fontSize: 15, fontWeight: '700' },
  denomBadgeRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  denomBadgeHint: { color: 'rgba(254,241,205,0.35)', fontSize: 11 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12 },
  badgeTxt: { color: '#fff', fontSize: 12, fontWeight: '600' },

  // Sections
  section: {
    marginTop: 28,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.08)',
    gap: 10,
  },
  sectionTitle: {
    color: '#fef1cd',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    opacity: 0.5,
    marginBottom: 2,
  },

  // Rows
  row: { flexDirection: 'row', gap: 8 },
  rowLabel: { width: 100, fontSize: 13, color: 'rgba(254,241,205,0.5)', fontWeight: '500' },
  rowValue: { flex: 1, fontSize: 13, color: '#fef1cd', lineHeight: 18 },
  rowValueFull: { width: '100%' },

  // Body text
  missionTxt: {
    color: 'rgba(254,241,205,0.75)',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 22,
    borderLeftWidth: 2,
    borderLeftColor: '#e1a604',
    paddingLeft: 12,
  },
  bodyTxt: { color: 'rgba(254,241,205,0.65)', fontSize: 13, lineHeight: 20 },

  // Ministries
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ministryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.2)',
    backgroundColor: 'rgba(254,241,205,0.05)',
  },
  ministryChipTxt: { color: 'rgba(254,241,205,0.7)', fontSize: 12 },

  // History milestones
  milestones: { gap: 8, marginTop: 4 },
  milestone: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  milestoneMarker: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#e1a604',
    marginTop: 6,
  },
  milestoneTxt: { flex: 1, fontSize: 12, color: 'rgba(254,241,205,0.6)', lineHeight: 18 },

  // Connect
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.06)',
  },
  linkIcon: { marginRight: 12 },
  linkBtnTxt: { flex: 1, color: '#fef1cd', fontSize: 14, fontWeight: '500' },
  noLinksTxt: { color: 'rgba(254,241,205,0.4)', fontSize: 13 },

  // Data provenance
  sources: { gap: 8, marginTop: 4 },
  sourceRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.06)',
  },
  sourceField: { color: 'rgba(254,241,205,0.6)', fontSize: 11, marginBottom: 2 },
  sourceUrl: { color: '#3f88c5', fontSize: 12 },
});
