import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFilters } from '../context/FilterContext';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const SIZE_LABEL: Record<string, string> = {
  small: 'Small',
  medium: 'Mid-size',
  large: 'Large',
  mega: 'Mega Church',
};

function toggle(arr: string[], val: string): string[] {
  return arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val];
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function FilterModal({ visible, onClose }: Props) {
  const {
    sizesFilter, setSizesFilter,
    featuresFilter, setFeaturesFilter,
    leaningFilter, setLeaningFilter,
    activeFilterCount,
    filtered,
    clearFilters,
  } = useFilters();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.sheet} edges={['bottom']}>
          <View style={styles.header}>
            <Text style={styles.title}>Filter Churches</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
            <FilterSection label="Size">
              {(['small', 'medium', 'large', 'mega'] as const).map((s) => (
                <Chip
                  key={s}
                  label={SIZE_LABEL[s]}
                  active={sizesFilter.includes(s)}
                  onPress={() => setSizesFilter(toggle(sizesFilter, s))}
                />
              ))}
            </FilterSection>

            <FilterSection label="Features">
              {[
                { key: 'lgbtq', label: 'ONA / LGBTQ+ Affirming' },
                { key: 'spanish', label: 'Spanish Services' },
                { key: 'multiethnic', label: 'Multiethnic' },
                { key: 'college', label: 'College Ministry' },
                { key: 'kids', label: 'Kids Ministry' },
              ].map(({ key, label }) => (
                <Chip
                  key={key}
                  label={label}
                  active={featuresFilter.includes(key)}
                  onPress={() => setFeaturesFilter(toggle(featuresFilter, key))}
                />
              ))}
            </FilterSection>

            <FilterSection label="Leaning">
              {(['conservative', 'moderate', 'progressive'] as const).map((l) => (
                <Chip
                  key={l}
                  label={l.charAt(0).toUpperCase() + l.slice(1)}
                  active={leaningFilter.includes(l)}
                  onPress={() => setLeaningFilter(toggle(leaningFilter, l))}
                />
              ))}
            </FilterSection>
          </ScrollView>

          <View style={styles.footer}>
            {activeFilterCount > 0 && (
              <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
                <Text style={styles.clearBtnTxt}>Clear All</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.applyBtn} onPress={onClose}>
              <Text style={styles.applyBtnTxt}>
                Show {filtered.length} church{filtered.length !== 1 ? 'es' : ''}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function FilterSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <View style={styles.chipRow}>{children}</View>
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#04131a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.82,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.15)',
  },
  title: { color: '#fef1cd', fontSize: 17, fontWeight: '700' },
  closeBtn: { padding: 4 },
  closeTxt: { color: '#fef1cd', fontSize: 18 },

  scroll: { paddingHorizontal: 20 },
  section: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.1)',
  },
  sectionLabel: {
    color: '#fef1cd',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
    opacity: 0.6,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.4)',
  },
  chipActive: { backgroundColor: '#fef1cd', borderColor: '#fef1cd' },
  chipTxt: { color: '#fef1cd', fontSize: 13, fontWeight: '500' },
  chipTxtActive: { color: '#04131a', fontWeight: '600' },

  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  clearBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.4)',
    alignItems: 'center',
  },
  clearBtnTxt: { color: '#fef1cd', fontWeight: '600', fontSize: 14 },
  applyBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#fef1cd',
    alignItems: 'center',
  },
  applyBtnTxt: { color: '#04131a', fontWeight: '700', fontSize: 14 },
});
