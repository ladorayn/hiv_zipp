import { SafeAreaView } from 'react-native-safe-area-context';
import { Alert, ActivityIndicator, RefreshControl, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { HeaderMedicine } from '@/components/HeaderMedicine';
import { GlobalStyles } from '@/constant/styles';
import { StatusBar } from 'expo-status-bar';
import { ComponentProps, useCallback, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import DayCarousel from '@/components/DayCarousel';
import MedicineCard from '@/components/CardMedicine';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import { medicineApi } from '@/api/medicine';
import {
  MedicineLog,
  MedicineLogRequest,
  MedicineReminder,
  MedicineLogStatistics,
} from '@/types/medicine';
import { getErrorMessage } from '@/lib/error-handler';

type ReminderOccurrence = {
  key: string;
  reminderId: number;
  logId?: number;
  time: string;
  medicineName: string;
  dose?: string;
  status: 'pending' | 'taken' | 'skipped';
  scheduledDate: string;
};

type SectionKey = 'morning' | 'afternoon' | 'evening';

type IconName = ComponentProps<typeof Icon>['name'];

const SECTION_META: Record<SectionKey, { label: string; icon: IconName }> = {
  morning: { label: 'Pagi', icon: 'sun-o' },
  afternoon: { label: 'Siang', icon: 'clock-o' },
  evening: { label: 'Malam', icon: 'moon-o' },
};

const WEEKLY_STATS_DAYS = 7;
const MONTHLY_STATS_DAYS = 30;
const STREAK_LOOKBACK_DAYS = 30;

dayjs.extend(isSameOrAfter);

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

function inferSection(time: string): SectionKey {
  const hour = Number.parseInt(time.split(':')[0] ?? '0', 10);
  if (hour < 12) {
    return 'morning';
  }
  if (hour < 18) {
    return 'afternoon';
  }
  return 'evening';
}

export default function Medicine() {
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [mutatingKey, setMutatingKey] = useState<string | null>(null);
  const [mutatingAction, setMutatingAction] = useState<'taken' | 'skipped' | 'pending' | null>(
    null
  );
  const [deletingReminderKey, setDeletingReminderKey] = useState<string | null>(null);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const selectedDate = useMemo(() => currentDate.format('YYYY-MM-DD'), [currentDate]);
  const queryKey = useMemo(() => ['medicine-reminders', selectedDate] as const, [selectedDate]);

  const weeklyStatsQuery = useQuery<MedicineLogStatistics, Error>({
    queryKey: ['medicine-stats', 'weekly', WEEKLY_STATS_DAYS],
    queryFn: () => medicineApi.getStatistics(WEEKLY_STATS_DAYS),
    staleTime: 5 * 60 * 1000,
  });

  const monthlyStatsQuery = useQuery<MedicineLogStatistics, Error>({
    queryKey: ['medicine-stats', 'monthly', MONTHLY_STATS_DAYS],
    queryFn: () => medicineApi.getStatistics(MONTHLY_STATS_DAYS),
    staleTime: 5 * 60 * 1000,
  });

  const logsHistoryQuery = useQuery<MedicineLog[], Error>({
    queryKey: ['medicine-logs', 'history', STREAK_LOOKBACK_DAYS],
    queryFn: () =>
      medicineApi.getLogs({
        from_date: dayjs()
          .subtract(STREAK_LOOKBACK_DAYS - 1, 'day')
          .format('YYYY-MM-DD'),
        to_date: dayjs().format('YYYY-MM-DD'),
      }),
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: reminders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<MedicineReminder[], Error>({
    queryKey,
    queryFn: () => medicineApi.getReminders({ date: selectedDate, with_logs: true }),
    staleTime: 60 * 1000,
  });

  const occurrences = useMemo<ReminderOccurrence[]>(() => {
    if (!reminders.length) {
      return [];
    }

    const mapped = reminders.flatMap((reminder) => {
      if (!reminder.reminder_times?.length) {
        return [];
      }

      const medicineName = reminder.medicine?.name ?? reminder.notes ?? 'Pengingat Obat';
      const dose = reminder.medicine?.dosage ?? undefined;

      return reminder.reminder_times.map((time, idx) => {
        const normalized = normalizeTime(time);
        const relatedLogs = reminder.logs ?? [];
        const log = relatedLogs.find(
          (entry) =>
            entry.scheduled_date === selectedDate &&
            normalizeTime(entry.scheduled_time) === normalized
        );

        return {
          key: `${reminder.id}-${normalized}-${idx}`,
          reminderId: reminder.id,
          logId: log?.id,
          time: normalized,
          medicineName,
          dose,
          status: log?.status ?? 'pending',
          scheduledDate: selectedDate,
        } satisfies ReminderOccurrence;
      });
    });

    return mapped.sort((a, b) => a.time.localeCompare(b.time));
  }, [reminders, selectedDate]);

  const sections = useMemo(() => {
    const base: Record<
      SectionKey,
      { key: SectionKey; label: string; icon: IconName; items: ReminderOccurrence[] }
    > = {
      morning: { ...SECTION_META.morning, key: 'morning', items: [] },
      afternoon: { ...SECTION_META.afternoon, key: 'afternoon', items: [] },
      evening: { ...SECTION_META.evening, key: 'evening', items: [] },
    };

    occurrences.forEach((occurrence) => {
      const sectionKey = inferSection(occurrence.time);
      base[sectionKey].items.push(occurrence);
    });

    return Object.values(base).filter((section) => section.items.length > 0);
  }, [occurrences]);

  const streakDays = useMemo(() => {
    const logs = logsHistoryQuery.data ?? [];
    if (!logs.length) {
      return 0;
    }

    const logsByDate = logs.reduce<Record<string, MedicineLog[]>>((acc, log) => {
      if (!log.scheduled_date) {
        return acc;
      }
      if (!acc[log.scheduled_date]) {
        acc[log.scheduled_date] = [];
      }
      acc[log.scheduled_date].push(log);
      return acc;
    }, {});

    let streak = 0;
    let pointer = dayjs().startOf('day');
    const earliest = dayjs()
      .subtract(STREAK_LOOKBACK_DAYS - 1, 'day')
      .startOf('day');

    while (pointer.isSameOrAfter(earliest)) {
      const dateKey = pointer.format('YYYY-MM-DD');
      const dayLogs = logsByDate[dateKey];

      if (!dayLogs || dayLogs.length === 0) {
        break;
      }

      const hasNonTaken = dayLogs.some((log) => log.status !== 'taken');
      if (hasNonTaken) {
        break;
      }

      streak += 1;
      pointer = pointer.subtract(1, 'day');
    }

    return streak;
  }, [logsHistoryQuery.data]);

  const statsLoading =
    weeklyStatsQuery.isLoading || monthlyStatsQuery.isLoading || logsHistoryQuery.isLoading;

  const logMutation = useMutation<
    MedicineLog,
    unknown,
    MedicineLogRequest,
    { previousData?: MedicineReminder[]; cacheKey: QueryKey; mutationKey: string }
  >({
    mutationFn: medicineApi.logReminder,
    onMutate: async (variables) => {
      const cacheKey: QueryKey = ['medicine-reminders', variables.scheduled_date];
      const previousData = queryClient.getQueryData<MedicineReminder[]>(cacheKey);
      await queryClient.cancelQueries({ queryKey: cacheKey });

      queryClient.setQueryData<MedicineReminder[]>(cacheKey, (oldData = []) =>
        oldData.map((reminder) => {
          if (reminder.id !== variables.medicine_reminder_id) {
            return reminder;
          }

          const logs = reminder.logs ? [...reminder.logs] : [];
          const normalizedTime = normalizeTime(variables.scheduled_time);
          const existingIndex = logs.findIndex(
            (log) =>
              log.scheduled_date === variables.scheduled_date &&
              normalizeTime(log.scheduled_time) === normalizedTime
          );

          const optimisticLog: MedicineLog = {
            id: existingIndex >= 0 ? logs[existingIndex].id : Date.now() * -1,
            medicine_reminder_id: reminder.id,
            scheduled_date: variables.scheduled_date,
            scheduled_time: normalizedTime,
            status: variables.status,
            taken_at: logs[existingIndex]?.taken_at,
            notes: logs[existingIndex]?.notes,
            created_at: logs[existingIndex]?.created_at,
            updated_at: logs[existingIndex]?.updated_at,
          };

          if (existingIndex >= 0) {
            logs[existingIndex] = { ...logs[existingIndex], ...optimisticLog };
          } else {
            logs.push(optimisticLog);
          }

          return { ...reminder, logs };
        })
      );

      const mutationKey = `${variables.medicine_reminder_id}-${normalizeTime(variables.scheduled_time)}`;
      setMutatingKey(mutationKey);
      setMutatingAction(variables.status);

      return { previousData, cacheKey, mutationKey };
    },
    onError: (mutationError, _variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(context.cacheKey, context.previousData);
      }

      setMutatingKey(null);
      setMutatingAction(null);
      Alert.alert('Gagal', getErrorMessage(mutationError));
    },
    onSuccess: (data, _variables, context) => {
      const cacheKey: QueryKey = context?.cacheKey ?? ['medicine-reminders', data.scheduled_date];
      queryClient.setQueryData<MedicineReminder[]>(cacheKey, (oldData = []) =>
        oldData.map((reminder) => {
          if (reminder.id !== data.medicine_reminder_id) {
            return reminder;
          }

          const logs = reminder.logs ? [...reminder.logs] : [];
          const normalizedTime = normalizeTime(data.scheduled_time);
          const existingIndex = logs.findIndex(
            (log) =>
              log.scheduled_date === data.scheduled_date &&
              normalizeTime(log.scheduled_time) === normalizedTime
          );

          const hydratedLog: MedicineLog = {
            ...data,
            scheduled_time: normalizedTime,
          };

          if (existingIndex >= 0) {
            logs[existingIndex] = { ...logs[existingIndex], ...hydratedLog };
          } else {
            logs.push(hydratedLog);
          }

          return { ...reminder, logs };
        })
      );
    },
    onSettled: (_data, _error, _variables, context) => {
      if (context?.cacheKey) {
        queryClient.invalidateQueries({ queryKey: context.cacheKey });
      }
      queryClient.invalidateQueries({ queryKey: ['medicine-stats'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['medicine-logs'], exact: false });
      setMutatingKey(null);
      setMutatingAction(null);
    },
  });

  const deleteLogMutation = useMutation<
    void,
    unknown,
    ReminderOccurrence,
    { previousData?: MedicineReminder[]; cacheKey: QueryKey; mutationKey: string }
  >({
    mutationFn: async (occurrence) => {
      if (!occurrence.logId) {
        return;
      }
      await medicineApi.deleteLog(occurrence.logId);
    },
    onMutate: async (occurrence) => {
      if (!occurrence.logId) {
        return undefined;
      }

      const cacheKey: QueryKey = ['medicine-reminders', occurrence.scheduledDate];
      const previousData = queryClient.getQueryData<MedicineReminder[]>(cacheKey);
      await queryClient.cancelQueries({ queryKey: cacheKey });

      const normalizedTime = normalizeTime(occurrence.time);
      const mutationKey = `${occurrence.reminderId}-${normalizedTime}`;
      setMutatingKey(mutationKey);
      setMutatingAction('pending');

      queryClient.setQueryData<MedicineReminder[]>(cacheKey, (oldData = []) =>
        oldData.map((reminder) => {
          if (reminder.id !== occurrence.reminderId) {
            return reminder;
          }

          const filteredLogs = reminder.logs
            ? reminder.logs.filter(
                (log) =>
                  log.id !== occurrence.logId &&
                  !(
                    log.scheduled_date === occurrence.scheduledDate &&
                    normalizeTime(log.scheduled_time) === normalizedTime
                  )
              )
            : reminder.logs;

          return {
            ...reminder,
            logs: filteredLogs,
          };
        })
      );

      return { previousData, cacheKey, mutationKey };
    },
    onError: (error, _variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(context.cacheKey, context.previousData);
      }
      setMutatingKey(null);
      setMutatingAction(null);
      Alert.alert('Gagal', getErrorMessage(error));
    },
    onSettled: (_data, _error, context) => {
      if (context?.cacheKey) {
        queryClient.invalidateQueries({ queryKey: context.cacheKey });
      }
      queryClient.invalidateQueries({ queryKey: ['medicine-reminders'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['medicine-stats'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['medicine-logs'], exact: false });
      setMutatingKey(null);
      setMutatingAction(null);
    },
  });

  const deleteReminderMutation = useMutation<
    void,
    unknown,
    { reminderId: number; reminderTime: string },
    { snapshots: { queryKey: QueryKey; data?: MedicineReminder[] }[] }
  >({
    mutationFn: ({ reminderId, reminderTime }) =>
      medicineApi.deleteReminder(reminderId, normalizeTime(reminderTime)),
    onMutate: async ({ reminderId, reminderTime }) => {
      await queryClient.cancelQueries({ queryKey: ['medicine-reminders'], exact: false });
      await queryClient.cancelQueries({ queryKey: ['medicine-logs'], exact: false });

      const normalizedTime = normalizeTime(reminderTime);
      const mutationKey = `${reminderId}-${normalizedTime}`;
      setDeletingReminderKey(mutationKey);

      const targets = queryClient.getQueryCache().findAll({
        queryKey: ['medicine-reminders'],
        exact: false,
      });

      const snapshots = targets.map((query) => {
        const queryKey = query.queryKey;
        const previous = queryClient.getQueryData<MedicineReminder[]>(queryKey);

        if (!previous) {
          return { queryKey, data: previous };
        }

        const updated = previous
          .map((reminder) => {
            if (reminder.id !== reminderId) {
              return reminder;
            }

            const filteredTimes = reminder.reminder_times.filter(
              (time) => normalizeTime(time) !== normalizedTime
            );

            if (filteredTimes.length === 0) {
              return null;
            }

            const filteredLogs = reminder.logs
              ? reminder.logs.filter((log) => normalizeTime(log.scheduled_time) !== normalizedTime)
              : reminder.logs;

            return {
              ...reminder,
              reminder_times: filteredTimes,
              logs: filteredLogs,
            };
          })
          .filter((reminder): reminder is MedicineReminder => reminder !== null);

        queryClient.setQueryData<MedicineReminder[]>(queryKey, updated);
        return { queryKey, data: previous };
      });

      return { snapshots };
    },
    onError: (error, _variables, context) => {
      context?.snapshots.forEach(({ queryKey, data }) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });

      setDeletingReminderKey(null);
      Alert.alert('Gagal', getErrorMessage(error));
    },
    onSuccess: () => {
      // Silently succeed
    },
    onSettled: () => {
      setDeletingReminderKey(null);
      queryClient.invalidateQueries({ queryKey: ['medicine-reminders'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['medicine-stats'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['medicine-logs'], exact: false });
    },
  });

  const handleStatusChange = useCallback(
    (occurrence: ReminderOccurrence, status: 'taken' | 'skipped' | 'pending') => {
      if (status === 'pending') {
        if (occurrence.logId) {
          deleteLogMutation.mutate(occurrence);
        } else {
          queryClient.invalidateQueries({ queryKey });
          queryClient.invalidateQueries({ queryKey: ['medicine-stats'], exact: false });
          queryClient.invalidateQueries({ queryKey: ['medicine-logs'], exact: false });
        }
        return;
      }

      logMutation.mutate({
        medicine_reminder_id: occurrence.reminderId,
        scheduled_date: occurrence.scheduledDate,
        scheduled_time: occurrence.time,
        status,
      });
    },
    [deleteLogMutation, logMutation, queryClient, queryKey]
  );

  const handleDeleteReminder = useCallback(
    (reminderId: number, reminderTime: string, medicineName: string) => {
      const displayTime = normalizeTime(reminderTime);
      Alert.alert(
        'Hapus Pengingat',
        `Yakin ingin menghapus pengingat ${medicineName} pada pukul ${displayTime}?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Hapus',
            style: 'destructive',
            onPress: () =>
              deleteReminderMutation.mutate({
                reminderId,
                reminderTime: displayTime,
              }),
          },
        ]
      );
    },
    [deleteReminderMutation]
  );

  const handleRefresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await Promise.all([
        refetch(),
        weeklyStatsQuery.refetch(),
        monthlyStatsQuery.refetch(),
        logsHistoryQuery.refetch(),
      ]);
    } finally {
      setIsManualRefreshing(false);
    }
  }, [refetch, weeklyStatsQuery, monthlyStatsQuery, logsHistoryQuery]);

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <View style={GlobalStyles.header}>
        <HeaderMedicine
          weeklyStats={weeklyStatsQuery.data}
          monthlyStats={monthlyStatsQuery.data}
          streakDays={streakDays}
          isLoading={statsLoading}
        />
      </View>

      <View style={GlobalStyles.content}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingVertical: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={isManualRefreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.red}
            />
          }>
          <DayCarousel currentDate={currentDate} setCurrentDate={setCurrentDate} />

          {isLoading ? (
            <View style={{ marginTop: 40 }}>
              <ActivityIndicator size="large" color={Colors.red} />
            </View>
          ) : isError ? (
            <View style={{ marginTop: 40, alignItems: 'center', paddingHorizontal: 20 }}>
              <Icon name="exclamation-triangle" size={48} color={Colors.red} />
              <Text style={{ marginTop: 16, color: Colors.red, textAlign: 'center', fontSize: 14 }}>
                {getErrorMessage(error)}
              </Text>
            </View>
          ) : sections.length === 0 ? (
            <View style={{ marginTop: 60, alignItems: 'center', paddingHorizontal: 40 }}>
              <Icon name="calendar-o" size={64} color={Colors.gray} />
              <Text
                style={{
                  marginTop: 20,
                  color: Colors.black,
                  fontSize: 16,
                  fontWeight: '600',
                  textAlign: 'center',
                }}>
                Belum Ada Jadwal
              </Text>
              <Text
                style={{
                  marginTop: 8,
                  color: Colors.gray,
                  fontSize: 14,
                  textAlign: 'center',
                  lineHeight: 20,
                }}>
                Tidak ada pengingat obat untuk tanggal ini. Tambahkan jadwal baru untuk mulai
                memantau konsumsi obat Anda.
              </Text>
            </View>
          ) : (
            sections.map((section) => (
              <View key={section.key}>
                <View style={[GlobalStyles.flexRow, { gap: 10, marginTop: 20 }]}>
                  <Icon name={section.icon} size={18} color={Colors.black} />
                  <Text style={GlobalStyles.fontTitle}>{section.label}</Text>
                </View>
                {section.items.map((item) => (
                  <MedicineCard
                    key={item.key}
                    name={item.medicineName}
                    dose={item.dose ?? 'Dosis belum tersedia'}
                    time={item.time}
                    status={item.status}
                    markAsTaken={() => handleStatusChange(item, 'taken')}
                    markAsSkip={() => handleStatusChange(item, 'skipped')}
                    markCancel={() => handleStatusChange(item, 'pending')}
                    isProcessing={mutatingKey === `${item.reminderId}-${item.time}`}
                    onDelete={() =>
                      handleDeleteReminder(item.reminderId, item.time, item.medicineName)
                    }
                    isDeleting={
                      deletingReminderKey === `${item.reminderId}-${item.time}` &&
                      deleteReminderMutation.isPending
                    }
                    isTakingAction={
                      mutatingKey === `${item.reminderId}-${item.time}` &&
                      mutatingAction === 'taken'
                    }
                    isSkippingAction={
                      mutatingKey === `${item.reminderId}-${item.time}` &&
                      mutatingAction === 'skipped'
                    }
                    isCancelingAction={
                      mutatingKey === `${item.reminderId}-${item.time}` &&
                      mutatingAction === 'pending'
                    }
                  />
                ))}
              </View>
            ))
          )}
        </KeyboardAwareScrollView>
      </View>
    </SafeAreaView>
  );
}
