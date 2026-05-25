import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/hooks/use-auth';
import { Colors } from '@/constant/colors';

export default function Index() {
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

  return <Redirect href={isAuthenticated ? '/(tabs)' : '/onboarding'} />;
}
