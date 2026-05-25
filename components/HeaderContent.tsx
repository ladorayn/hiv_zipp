import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '@/constant/colors';
import { Icon } from './Icons';
import { router } from 'expo-router';
import { IconInfo } from './IconInfo';
import { useQuery } from '@tanstack/react-query';
import { medicineApi } from '@/api/medicine';
import type { MedicineLogStatistics } from '@/types/medicine';
import { formatMedicineAdherenceRate, summarizeMedicineStats } from '@/lib/medicine-stats';

type HeaderContentProps = {
  name: string;
};

const WEEKLY_STATS_DAYS = 7;

export function HeaderContent({ name }: HeaderContentProps) {
  const {
    data: weeklyStats,
    isLoading,
    isError,
  } = useQuery<MedicineLogStatistics, Error>({
    queryKey: ['medicine-stats', 'weekly', WEEKLY_STATS_DAYS],
    queryFn: () => medicineApi.getStatistics(WEEKLY_STATS_DAYS),
    staleTime: 5 * 60 * 1000,
  });

  const progressLabel = useMemo(() => {
    if (isLoading) {
      return '...';
    }

    if (isError) {
      return '--%';
    }

    return formatMedicineAdherenceRate(weeklyStats);
  }, [isError, isLoading, weeklyStats]);

  const progressSubtitle = isError ? 'Gagal memuat data' : 'Kepatuhan minggu ini';
  const progressSummary = useMemo(
    () => (isError ? 'Tap untuk coba lagi' : summarizeMedicineStats(weeklyStats)),
    [isError, weeklyStats]
  );

  return (
    <View style={styles.container}>
      {/* Greeting + Online status */}
      <View style={styles.rowBetween}>
        <View>
          <Text style={styles.name}>Halo, {name} 👋</Text>
          <Text style={styles.greeting}>Semoga hari Anda menyenangkan</Text>
        </View>

        <View style={[styles.rowBetween, { gap: 12 }]}>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            style={[styles.notifButton, { borderRadius: '50%' }]}>
            <Icon name="gear" color={Colors.white} size={22} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/notification')}
            style={[styles.notifButton, { borderRadius: '50%' }]}>
            <Icon name="bell" color={Colors.white} size={22} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Progress */}
      <TouchableOpacity
        style={styles.progressSection}
        onPress={() => router.push('/(tabs)/medicine')}
        accessibilityRole="button"
        accessibilityLabel="Lihat statistik pengingat obat">
        <View style={styles.rowFlex}>
          <IconInfo icon="check-circle" size={62} backgroundColor={Colors.red} />

          <View>
            <Text style={styles.progressLabel}>{progressLabel}</Text>
            <Text style={styles.progressValue}>{progressSubtitle}</Text>
            <Text style={styles.progressMeta}>{progressSummary}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 30,
  },
  rowFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    color: Colors.white,
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.white,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.red,
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    color: Colors.white,
  },
  notifButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    width: 50,
    height: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  progressLabel: {
    color: Colors.white,
    fontSize: 32,
    fontWeight: '800',
  },
  progressValue: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  progressMeta: {
    color: Colors.white,
    fontSize: 12,
    marginTop: 6,
  },
  progressBar: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 6,
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.white,
    borderRadius: 6,
  },
});
