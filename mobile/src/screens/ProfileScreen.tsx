import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { TabScreenNavigationProp } from '../navigation/types';
import UserPrefsService from '../services/UserPrefsService';
import ChurchService from '../services/ChurchService';

export default function ProfileScreen() {
  const navigation = useNavigation<TabScreenNavigationProp>();
  const [savedCount, setSavedCount]     = useState(0);
  const [homeChurchName, setHomeChurchName] = useState<string | null>(null);
  const [homeChurchId, setHomeChurchId]     = useState<string | null>(null);

  // Reload prefs every time this tab comes into focus
  useFocusEffect(
    useCallback(() => {
      UserPrefsService.getSavedChurchIds().then((ids) => setSavedCount(ids.length));
      UserPrefsService.getHomeChurchId().then(async (id) => {
        setHomeChurchId(id);
        if (id) {
          const church = await ChurchService.getById(id);
          setHomeChurchName(church?.name ?? null);
        } else {
          setHomeChurchName(null);
        }
      });
    }, [])
  );

  function goToMap() {
    navigation.navigate('Map');
  }

  function openHomeChurch() {
    if (homeChurchId) {
      navigation.navigate('ChurchProfile', { churchId: homeChurchId });
    } else {
      goToMap();
    }
  }

  function clearHomeChurch() {
    Alert.alert(
      'Clear Home Church',
      `Remove ${homeChurchName} as your home church?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await UserPrefsService.clearHomeChurch();
            setHomeChurchName(null);
            setHomeChurchId(null);
          },
        },
      ]
    );
  }

  function openSavedChurches() {
    if (savedCount === 0) {
      Alert.alert('No Saved Churches', 'Tap the bookmark icon on any church profile to save it.');
      return;
    }
    // For now navigate to Discover where they can search — full saved list coming soon
    Alert.alert(
      'Saved Churches',
      `You have ${savedCount} saved church${savedCount !== 1 ? 'es' : ''}. Open church profiles and tap the bookmark to unsave. A dedicated saved list is coming soon.`
    );
  }

  function comingSoon(label: string) {
    Alert.alert(label, 'This feature is coming soon.');
  }

  const MENU_ITEMS = [
    {
      icon: 'bookmark-outline' as const,
      label: 'Saved Churches',
      sub: savedCount > 0 ? `${savedCount} saved` : 'None saved',
      onPress: openSavedChurches,
    },
    {
      icon: 'book-outline' as const,
      label: 'Saved Documents',
      sub: 'Coming soon',
      onPress: () => comingSoon('Saved Documents'),
    },
    {
      icon: 'chatbubble-outline' as const,
      label: 'Chat History',
      sub: 'Coming soon',
      onPress: () => comingSoon('Chat History'),
    },
    {
      icon: 'shield-outline' as const,
      label: 'Privacy',
      sub: '',
      onPress: () => comingSoon('Privacy'),
    },
    {
      icon: 'flag-outline' as const,
      label: 'Submit a Correction',
      sub: '',
      onPress: () => comingSoon('Submit a Correction'),
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="rgba(254,241,205,0.3)" />
          </View>
          <Text style={styles.guestLabel}>Guest</Text>
          <TouchableOpacity
            style={styles.signInBtn}
            activeOpacity={0.8}
            onPress={() => comingSoon('Sign In')}
          >
            <Text style={styles.signInTxt}>Sign in to sync across devices</Text>
          </TouchableOpacity>
        </View>

        {/* Home church card */}
        <TouchableOpacity
          style={styles.homeChurchCard}
          activeOpacity={0.85}
          onPress={openHomeChurch}
        >
          <View style={styles.homeChurchLeft}>
            <Ionicons name="home-outline" size={20} color="#e1a604" />
            <View style={styles.homeChurchText}>
              <Text style={styles.homeChurchLabel}>HOME CHURCH</Text>
              <Text style={styles.homeChurchValue} numberOfLines={1}>
                {homeChurchName ?? 'Not set'}
              </Text>
            </View>
          </View>
          {homeChurchName ? (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={clearHomeChurch}
              hitSlop={12}
              activeOpacity={0.7}
            >
              <Ionicons name="close-circle-outline" size={20} color="rgba(254,241,205,0.4)" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.setBtn} onPress={goToMap} activeOpacity={0.8}>
              <Text style={styles.setBtnTxt}>Set</Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        {/* Menu */}
        <View style={styles.menuSection}>
          {MENU_ITEMS.map((item, idx) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.menuRow, idx === MENU_ITEMS.length - 1 && styles.menuRowLast]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <Ionicons name={item.icon} size={20} color="rgba(254,241,205,0.6)" style={styles.menuIcon} />
              <View style={styles.menuCenter}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                {item.sub ? <Text style={styles.menuSub}>{item.sub}</Text> : null}
              </View>
              <Ionicons name="chevron-forward" size={16} color="rgba(254,241,205,0.25)" />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.version}>Tracing the Cross · v0.1</Text>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04131a' },
  scroll: { paddingHorizontal: 20 },

  header: { paddingTop: 8, paddingBottom: 16 },
  headerTitle: { color: '#fef1cd', fontSize: 22, fontWeight: '800' },

  avatarSection: { alignItems: 'center', gap: 8, marginBottom: 24 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0e2530',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestLabel: { color: 'rgba(254,241,205,0.5)', fontSize: 15, fontWeight: '600' },
  signInBtn: {
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.25)',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    marginTop: 4,
  },
  signInTxt: { color: 'rgba(254,241,205,0.7)', fontSize: 13 },

  homeChurchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(225,166,4,0.08)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(225,166,4,0.25)',
    padding: 16,
    marginBottom: 24,
  },
  homeChurchLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, marginRight: 8 },
  homeChurchText: { flex: 1, gap: 2 },
  homeChurchLabel: {
    color: 'rgba(254,241,205,0.4)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  homeChurchValue: { color: '#fef1cd', fontSize: 15, fontWeight: '600' },
  setBtn: {
    backgroundColor: '#e1a604',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  setBtnTxt: { color: '#04131a', fontSize: 13, fontWeight: '700' },
  clearBtn: { padding: 2 },

  menuSection: {
    backgroundColor: 'rgba(254,241,205,0.03)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.07)',
    overflow: 'hidden',
    marginBottom: 24,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.06)',
  },
  menuRowLast: { borderBottomWidth: 0 },
  menuIcon: { marginRight: 14 },
  menuCenter: { flex: 1, gap: 2 },
  menuLabel: { color: '#fef1cd', fontSize: 14, fontWeight: '500' },
  menuSub: { color: 'rgba(254,241,205,0.4)', fontSize: 11 },

  version: { color: 'rgba(254,241,205,0.2)', fontSize: 11, textAlign: 'center' },
});
