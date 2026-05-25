import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Modal, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { HeaderContent } from '@/components/HeaderContent';
import { GlobalStyles, HomeStyles } from '@/constant/styles';
import { IconInfo } from '@/components/IconInfo';
import { Colors } from '@/constant/colors';
import Badge from '@/components/Badge';
import { RelativePathString, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Icon } from '@/components/Icons';
import { Button } from '@/components/Button';
import { useAuth } from '@/hooks/use-auth';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import { medicineApi } from '@/api/medicine';
import type { MedicineLog, MedicineReminder } from '@/types/medicine';

type ReminderStatus = MedicineLog['status'] | 'pending';

type ReminderOccurrence = {
  key: string;
  reminderId: number;
  time: string;
  medicineName: string;
  status: ReminderStatus;
};

function normalizeTime(time: string): string {
  if (!time) {
    return time;
  }

  const segments = time.split(':');
  if (segments.length < 2) {
    return time;
  }

  const [hour, minute] = segments;
  return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
}

export default function Home() {
  const [openComingSoon, setOpenComingSoon] = useState(false);
  const { user } = useAuth();
  const today = dayjs().format('YYYY-MM-DD');

  const {
    data: reminders = [],
    isLoading: isRemindersLoading,
    isError: isRemindersError,
    refetch,
  } = useQuery<MedicineReminder[], Error>({
    queryKey: ['home-medicine-reminders', today],
    queryFn: () => medicineApi.getReminders({ date: today, with_logs: true }),
    staleTime: 60 * 1000,
  });

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const occurrences = useMemo<ReminderOccurrence[]>(() => {
    if (!reminders.length) {
      return [];
    }

    return reminders
      .flatMap((reminder) => {
        if (!reminder.reminder_times?.length) {
          return [];
        }

        const medicineName = reminder.medicine?.name ?? reminder.notes ?? 'Pengingat Obat';

        return reminder.reminder_times.map((time, idx) => {
          const normalized = normalizeTime(time);
          const log =
            reminder.logs?.find(
              (entry) =>
                entry.scheduled_date === today && normalizeTime(entry.scheduled_time) === normalized
            ) ?? null;

          return {
            key: `${reminder.id}-${normalized}-${idx}`,
            reminderId: reminder.id,
            time: normalized,
            medicineName,
            status: log?.status ?? 'pending',
          } satisfies ReminderOccurrence;
        });
      })
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [reminders, today]);

  const nextOccurrence = useMemo<ReminderOccurrence | undefined>(() => {
    if (!occurrences.length) {
      return undefined;
    }

    const now = dayjs();
    const firstUpcoming = occurrences.find((occurrence) => {
      const occurrenceDateTime = dayjs(`${today}T${occurrence.time}`);
      return occurrenceDateTime.isSame(now) || occurrenceDateTime.isAfter(now);
    });

    return firstUpcoming ?? occurrences[occurrences.length - 1];
  }, [occurrences, today]);

  const takenCount = useMemo(
    () => occurrences.filter((occurrence) => occurrence.status === 'taken').length,
    [occurrences]
  );
  const skippedCount = useMemo(
    () => occurrences.filter((occurrence) => occurrence.status === 'skipped').length,
    [occurrences]
  );

  const menus = [
    {
      path: '/healthcare',
      name: 'Lokasi Faskes',
      icon: 'map-pin',
    },
    {
      path: '/(tabs)/medicine',
      name: 'Pengingat Obat',
      icon: 'medkit',
    },
    {
      path: '/(tabs)/assessment',
      name: 'Data Kesehatan',
      icon: 'bar-chart',
    },
    {
      path: '',
      name: 'Jadwal Kontrol',
      icon: 'calendar',
    },
    {
      path: '',
      name: 'Edukasi',
      icon: 'address-book',
    },
    {
      path: '',
      name: 'Jurnal',
      icon: 'edit',
    },
  ];

  const handleDirectPage = (url: RelativePathString) => {
    router.push(url);
  };
  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />

      <View style={GlobalStyles.header}>
        <HeaderContent name={user?.name ?? 'Pengguna'} />
      </View>
      <View style={GlobalStyles.content}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.red]} />
          }>
          <TouchableOpacity
            style={[HomeStyles.info, { marginTop: 24 }]}
            onPress={() => router.push('/(tabs)/medicine')}
            accessibilityRole="button"
            accessibilityLabel="Buka halaman pengingat obat">
            <View style={HomeStyles.infoText}>
              <View style={[GlobalStyles.flexRow, { gap: 25, marginBottom: 10 }]}>
                <Text style={{ fontSize: 30 }}>💊</Text>
                <View>
                  <Text style={[GlobalStyles.fontBold, { color: Colors.white, fontSize: 18 }]}>
                    Pengingat Obat
                  </Text>
                  <Text style={HomeStyles.infoTextDesc}>
                    {isRemindersLoading
                      ? 'Memuat pengingat...'
                      : isRemindersError
                        ? 'Gagal memuat pengingat'
                        : (nextOccurrence?.medicineName ?? 'Belum ada pengingat aktif')}
                  </Text>
                </View>
              </View>
              <View style={[GlobalStyles.flexRow]}>
                <Badge
                  variant="default"
                  label={
                    isRemindersLoading
                      ? 'Memuat...'
                      : isRemindersError
                        ? 'Tidak tersedia'
                        : (nextOccurrence?.time ?? 'Tidak ada jadwal')
                  }
                />
                <Badge
                  variant="success"
                  label={
                    isRemindersLoading
                      ? 'Memuat...'
                      : isRemindersError
                        ? 'Tidak tersedia'
                        : `${takenCount}x Sudah Minum`
                  }
                />
                <Badge
                  variant="warning"
                  label={
                    isRemindersLoading
                      ? 'Memuat...'
                      : isRemindersError
                        ? 'Tidak tersedia'
                        : `${skippedCount}x Skip`
                  }
                />
              </View>
            </View>
          </TouchableOpacity>

          {/* MENU */}
          <Text style={GlobalStyles.fontTitle}>Menu Utama</Text>
          <View style={[HomeStyles.menuList, { marginBottom: 24 }]}>
            {menus.map((item, key) => (
              <TouchableOpacity
                style={HomeStyles.menuCard}
                key={key}
                onPress={() =>
                  item.path === ''
                    ? setOpenComingSoon(true)
                    : handleDirectPage(item.path as RelativePathString)
                }>
                <IconInfo icon={item.icon} backgroundColor={Colors.red} />
                {item.path === '' && <Text style={HomeStyles.menuComingSoon}>COMING SOON</Text>}
                <Text style={HomeStyles.menuTitle}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </KeyboardAwareScrollView>
      </View>
      <Modal
        animationType="slide"
        transparent={true}
        visible={openComingSoon}
        onRequestClose={() => setOpenComingSoon(false)}>
        <View style={GlobalStyles.modalOverlay}>
          <View style={GlobalStyles.modalContent}>
            <Icon name="info" color={Colors.red} size={80} />
            <Text style={[GlobalStyles.modalTitle, { marginTop: 20 }]}>Oops!</Text>
            <Text style={GlobalStyles.modalText}>Layanan ini akan segera tiba!</Text>

            <View style={[GlobalStyles.flexRow, GlobalStyles.flexCenter, { marginTop: 20 }]}>
              <Button
                title="Tutup"
                style={{ width: '45%' }}
                variant="link"
                onPress={() => setOpenComingSoon(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
