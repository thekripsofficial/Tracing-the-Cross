import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompositeNavigationProp } from '@react-navigation/native';

export type RootStackParamList = {
  MainTabs: undefined;
  ChurchProfile: { churchId: string };
  ConfessionsList: undefined;
  ConfessionReader: { confessionId: string };
};

export type TabParamList = {
  Map: undefined;
  List: undefined;
};

// Full nav type for screens inside a tab — lets them push to the root stack
export type TabScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;
