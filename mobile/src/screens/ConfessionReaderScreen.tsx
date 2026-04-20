import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { findConfession, ConfessionDocument } from '../data/confessions/index';
import { findDenominationsForConfession, DenominationData } from '../data/denominations';

type Props = NativeStackScreenProps<RootStackParamList, 'ConfessionReader'>;

type ReaderView = 'toc' | 'section';

export default function ConfessionReaderScreen({ route, navigation }: Props) {
  const { confessionId } = route.params;
  const doc: ConfessionDocument | undefined = findConfession(confessionId);

  const [currentView, setCurrentView] = useState<ReaderView>('toc');
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  if (!doc) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Document not found.</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const openSource = () => {
    if (doc.sourceUrl) Linking.openURL(doc.sourceUrl);
  };

  const openSection = (index: number) => {
    setSelectedSectionIndex(index);
    setCurrentView('section');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const goToToc = () => {
    setCurrentView('toc');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const goToPrevSection = () => {
    if (selectedSectionIndex > 0) {
      setSelectedSectionIndex(selectedSectionIndex - 1);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  };

  const goToNextSection = () => {
    if (selectedSectionIndex < doc.sections.length - 1) {
      setSelectedSectionIndex(selectedSectionIndex + 1);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  };

  const section = doc.sections[selectedSectionIndex];
  const isFirst = selectedSectionIndex === 0;
  const isLast = selectedSectionIndex === doc.sections.length - 1;
  const usedBy: DenominationData[] = findDenominationsForConfession(doc.id);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={currentView === 'toc' ? () => navigation.goBack() : goToToc}
          style={styles.headerBack}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={currentView === 'toc' ? 'arrow-back' : 'list'}
            size={22}
            color="#fef1cd"
          />
          <Text style={styles.headerBackText}>
            {currentView === 'toc' ? 'Back' : 'Contents'}
          </Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {doc.shortTitle}
          </Text>
          <Text style={styles.headerYear}>{doc.year} · {doc.tradition}</Text>
        </View>

        <TouchableOpacity
          onPress={openSource}
          style={styles.headerSource}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="open-outline" size={20} color="rgba(254,241,205,0.5)" />
        </TouchableOpacity>
      </View>

      {currentView === 'toc' ? (
        /* ── Table of Contents ── */
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.tocContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary card */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryText}>{doc.summary}</Text>
            {doc.sourceUrl && (
              <TouchableOpacity onPress={openSource} style={styles.sourceRow}>
                <Ionicons name="link-outline" size={14} color="rgba(254,241,205,0.4)" />
                <Text style={styles.sourceLabel}>Full text →</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.tocHeading}>
            {doc.sections.length} {doc.sections.length === 1 ? 'Section' : 'Sections'}
          </Text>

          {doc.sections.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={styles.tocItem}
              onPress={() => openSection(i)}
              activeOpacity={0.7}
            >
              <View style={styles.tocItemLeft}>
                <Text style={styles.tocRef}>{s.ref}</Text>
                <Text style={styles.tocTitle} numberOfLines={2}>{s.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="rgba(254,241,205,0.3)" />
            </TouchableOpacity>
          ))}

          {/* Used by denominations */}
          {usedBy.length > 0 && (
            <View style={styles.usedBySection}>
              <Text style={styles.usedByHeading}>Used by</Text>
              {usedBy.map((d) => (
                <View key={d.id} style={styles.usedByRow}>
                  <View style={[styles.usedByDot, { backgroundColor: d.traditionColor }]} />
                  <View style={styles.usedByText}>
                    <Text style={styles.usedByName}>{d.name}</Text>
                    <Text style={styles.usedByTradition}>{d.tradition}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={{ height: 32 }} />
        </ScrollView>
      ) : (
        /* ── Section Reader ── */
        <>
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={styles.sectionContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionRef}>{section.ref}</Text>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.divider} />
            <Text style={styles.sectionBody}>{section.summary}</Text>

            {doc.sourceUrl && (
              <TouchableOpacity onPress={openSource} style={styles.sourceCardRow}>
                <Ionicons name="library-outline" size={15} color="rgba(254,241,205,0.4)" />
                <Text style={styles.sourceCardText}>Read original text at source →</Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          {/* Prev / Next nav */}
          <View style={styles.sectionNav}>
            <TouchableOpacity
              style={[styles.navBtn, isFirst && styles.navBtnDisabled]}
              onPress={goToPrevSection}
              disabled={isFirst}
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={isFirst ? 'rgba(254,241,205,0.2)' : '#fef1cd'}
              />
              <Text style={[styles.navBtnText, isFirst && styles.navBtnTextDisabled]}>
                Previous
              </Text>
            </TouchableOpacity>

            <Text style={styles.navCounter}>
              {selectedSectionIndex + 1} / {doc.sections.length}
            </Text>

            <TouchableOpacity
              style={[styles.navBtn, isLast && styles.navBtnDisabled]}
              onPress={goToNextSection}
              disabled={isLast}
            >
              <Text style={[styles.navBtnText, isLast && styles.navBtnTextDisabled]}>
                Next
              </Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={isLast ? 'rgba(254,241,205,0.2)' : '#fef1cd'}
              />
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#04131a',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  errorText: {
    color: 'rgba(254,241,205,0.6)',
    fontSize: 16,
    marginBottom: 16,
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(254,241,205,0.1)',
  },
  backBtnText: {
    color: '#fef1cd',
    fontSize: 14,
    fontWeight: '600',
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.08)',
  },
  headerBack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 70,
  },
  headerBackText: {
    color: '#fef1cd',
    fontSize: 14,
    fontWeight: '500',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    color: '#fef1cd',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerYear: {
    color: 'rgba(254,241,205,0.45)',
    fontSize: 11,
    marginTop: 1,
  },
  headerSource: {
    minWidth: 30,
    alignItems: 'flex-end',
  },

  /* Scroll */
  scroll: {
    flex: 1,
  },

  /* TOC */
  tocContent: {
    padding: 20,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: 'rgba(254,241,205,0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.08)',
  },
  summaryText: {
    color: 'rgba(254,241,205,0.75)',
    fontSize: 14,
    lineHeight: 22,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
  },
  sourceLabel: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 12,
  },
  tocHeading: {
    color: 'rgba(254,241,205,0.35)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  tocItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.06)',
  },
  tocItemLeft: {
    flex: 1,
    marginRight: 8,
  },
  tocRef: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  tocTitle: {
    color: '#fef1cd',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },

  /* Section reader */
  sectionContent: {
    padding: 24,
    paddingBottom: 16,
  },
  sectionRef: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  sectionTitle: {
    color: '#fef1cd',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(254,241,205,0.1)',
    marginBottom: 20,
  },
  sectionBody: {
    color: 'rgba(254,241,205,0.85)',
    fontSize: 15,
    lineHeight: 26,
  },
  sourceCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 28,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(254,241,205,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.08)',
  },
  sourceCardText: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 13,
  },

  /* Prev/Next nav */
  sectionNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(254,241,205,0.08)',
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  navBtnText: {
    color: '#fef1cd',
    fontSize: 14,
    fontWeight: '600',
  },
  navBtnTextDisabled: {
    color: 'rgba(254,241,205,0.3)',
  },
  navCounter: {
    color: 'rgba(254,241,205,0.35)',
    fontSize: 13,
  },

  /* Used by */
  usedBySection: {
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(254,241,205,0.08)',
  },
  usedByHeading: {
    color: 'rgba(254,241,205,0.35)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  usedByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.05)',
  },
  usedByDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  usedByText: { flex: 1 },
  usedByName: {
    color: '#fef1cd',
    fontSize: 13,
    fontWeight: '600',
  },
  usedByTradition: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 11,
    marginTop: 1,
  },
});
