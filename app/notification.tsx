import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { TextInput, View } from 'react-native';
import { HeaderTitle } from '@/components/HeaderTitle';
import { GlobalStyles } from '@/constant/styles';
import NotificationCard from '@/components/CardNotification';
import { useAuth } from '@/hooks/use-auth';

const notifications = [
  {
    id: 1,
    title: 'Jadwal Minum Obat Tenofovir + Lamivudine',
    isRead: false,
    time: '5 menit yang lalu',
  },
  {
    id: 2,
    title: 'Jadwal Minum Obat Tenofovir + Lamivudine',
    isRead: true,
    time: 'Kemarin',
  },
  {
    id: 3,
    title: 'Jadwal Minum Obat Tenofovir + Lamivudine',
    isRead: false,
    time: 'Kemarin',
  },
];

export default function Notification() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');

  const filteredNotifications = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return notifications;
    }

    return notifications.filter((item) => item.title.toLowerCase().includes(trimmed));
  }, [query]);

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />

      <View style={GlobalStyles.header}>
        <HeaderTitle
          title="Notifikasi"
          desc={user?.name ? `Untuk ${user.name}` : 'Pesan terbaru Anda'}
        />
      </View>

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingVertical: 24 }}>
        <View style={GlobalStyles.content}>
          <TextInput
            placeholder="Cari notifikasi"
            style={GlobalStyles.textInput}
            value={query}
            onChangeText={setQuery}
          />

          {filteredNotifications.map((notif) => (
            <NotificationCard
              key={notif.id}
              title={notif.title}
              time={notif.time}
              isRead={notif.isRead}
              onCallPress={() => {}}
            />
          ))}
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
