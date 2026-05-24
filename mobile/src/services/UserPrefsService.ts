import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  savedChurches: '@ttc/saved_churches',
  homeChurch:    '@ttc/home_church',
};

const UserPrefsService = {
  async getSavedChurchIds(): Promise<string[]> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.savedChurches);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  async saveChurch(id: string): Promise<void> {
    const ids = await this.getSavedChurchIds();
    if (!ids.includes(id)) {
      await AsyncStorage.setItem(KEYS.savedChurches, JSON.stringify([...ids, id]));
    }
  },

  async unsaveChurch(id: string): Promise<void> {
    const ids = await this.getSavedChurchIds();
    await AsyncStorage.setItem(KEYS.savedChurches, JSON.stringify(ids.filter((i) => i !== id)));
  },

  async isChurchSaved(id: string): Promise<boolean> {
    const ids = await this.getSavedChurchIds();
    return ids.includes(id);
  },

  async getHomeChurchId(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(KEYS.homeChurch);
    } catch {
      return null;
    }
  },

  async setHomeChurch(id: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.homeChurch, id);
  },

  async clearHomeChurch(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.homeChurch);
  },

  async isHomeChurch(id: string): Promise<boolean> {
    const homeId = await this.getHomeChurchId();
    return homeId === id;
  },
};

export default UserPrefsService;
