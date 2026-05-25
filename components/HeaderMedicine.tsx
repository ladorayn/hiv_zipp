import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/constant/colors';
import { Icon } from './Icons';
import { router } from 'expo-router';
import { MedicineLogStatistics } from '@/types/medicine';
import {
  formatMedicineAdherenceRate,
  summarizeMedicineStats,
} from '@/lib/medicine-stats';

type HeaderMedicineProps = {
  weeklyStats?: MedicineLogStatistics;
  monthlyStats?: MedicineLogStatistics;
  streakDays?: number;
  isLoading?: boolean;
};

export function HeaderMedicine({ weeklyStats, monthlyStats, streakDays = 0, isLoading }: HeaderMedicineProps) {
  const weeklySummary = summarizeMedicineStats(weeklyStats);
  const monthlySummary = summarizeMedicineStats(monthlyStats);
  const weeklyRate = formatMedicineAdherenceRate(weeklyStats);
  const monthlyRate = formatMedicineAdherenceRate(monthlyStats);

  return (
    <View style={styles.container}>
      <View style={styles.rowBetween}>
        <View>
          <Text style={styles.greeting}>Pengingat Obat</Text>
        </View>

        <View style={[styles.rowBetween, { gap: 12 }]}>
          <TouchableOpacity
            onPress={() => router.push('/(medicine)/form')}
            style={[styles.notifButton, { borderRadius: '50%' }]}
            accessibilityRole="button"
            accessibilityLabel="Tambah pengingat obat">
            <Icon name="plus" color={Colors.white} size={22} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.rowFlex}>
        <View style={styles.progressSection}>
          {isLoading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Text style={styles.progressLabel}>{weeklyRate}</Text>
          )}
          <Text style={styles.progressValue}>Minggu Ini</Text>
          <Text style={styles.progressMeta}>{weeklySummary}</Text>
        </View>
        <View style={styles.progressSection}>
          {isLoading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Text style={styles.progressLabel}>{monthlyRate}</Text>
          )}
          <Text style={styles.progressValue}>Bulan Ini</Text>
          <Text style={styles.progressMeta}>{monthlySummary}</Text>
        </View>
        <View style={styles.progressSection}>
          {isLoading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Text style={styles.progressLabel}>{streakDays}</Text>
          )}
          <Text style={styles.progressValue}>Hari Berturut</Text>
          <Text style={styles.progressMeta}>
            {streakDays > 0 ? 'Semua jadwal tuntas' : 'Mulai lagi hari ini'}
          </Text>
        </View>
      </View>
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
    fontSize: 26,
    color: Colors.white,
    fontWeight: '800',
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
    width: '30%',
    minHeight: 150,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  progressLabel: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  progressValue: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  progressMeta: {
    color: Colors.white,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },
});
