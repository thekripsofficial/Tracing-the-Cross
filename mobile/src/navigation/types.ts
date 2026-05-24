import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompositeNavigationProp } from '@react-navigation/native';

export type RootStackParamList = {
  MainTabs: undefined;
  ChurchProfile:   { churchId: string };
  Denomination:    { denominationId: string };
  ConfessionReader: { confessionId: string };
};

export type TabParamList = {
  Map:      undefined;
  Discover: undefined;
  Read:     undefined;
  Ask:      undefined;
  Profile:  undefined;
};

export type TabScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;
