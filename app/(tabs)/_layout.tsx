import { Tabs, Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Colors } from '@/constant/colors';
import { TabItem } from '../../components/TabItem';
import { useAuth } from '@/hooks/use-auth';

export default function TabLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: Colors.white,
        }}>
        <ActivityIndicator size="large" color={Colors.red} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 80,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabItem icon="home" label="Home" focused={focused} />,
        }}
      />

      <Tabs.Screen
        name="medicine"
        options={{
          tabBarIcon: ({ focused }) => <TabItem icon="medkit" label="Obat" focused={focused} />,
        }}
      />

      <Tabs.Screen
        name="assessment"
        options={{
          tabBarIcon: ({ focused }) => <TabItem icon="bar-chart" label="Data" focused={focused} />,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem icon="user-circle" label="Profile" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
