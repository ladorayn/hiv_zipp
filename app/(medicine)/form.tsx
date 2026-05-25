import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { HeaderTitle } from '@/components/HeaderTitle';
import { GlobalStyles } from '@/constant/styles';
import { StatusBar } from 'expo-status-bar';
import { CardInfo } from '@/components/CardInfo';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Button } from '@/components/Button';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { medicineApi } from '@/api/medicine';
import { Medicine, CreateMedicineReminderRequest } from '@/types/medicine';
import { getErrorMessage } from '@/lib/error-handler';

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const DAY_TO_API_MAP: Record<string, string> = {
  Sen: 'monday',
  Sel: 'tuesday',
  Rab: 'wednesday',
  Kam: 'thursday',
  Jum: 'friday',
  Sab: 'saturday',
  Min: 'sunday',
};

export default function AddMedicine() {
  const [form, setForm] = useState<{
    medicine_name: string;
    doses: string;
    reminders: string[];
    frequency: 'daily' | 'custom';
    days: string[];
    notes: string;
  }>({
    medicine_name: '',
    doses: '',
    reminders: ['08:00'],
    frequency: 'daily',
    days: [],
    notes: '',
  });

  const [activeReminderIndex, setActiveReminderIndex] = useState<number | null>(null);
  const [isPickerVisible, setPickerVisible] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [isMedicineModalVisible, setMedicineModalVisible] = useState(false);
  const [medicineSearch, setMedicineSearch] = useState('');

  const queryClient = useQueryClient();

  const trimmedMedicineSearch = medicineSearch.trim();

  const { data: medicineOptions = [], isFetching: isSearching } = useQuery({
    queryKey: ['medicines', trimmedMedicineSearch],
    queryFn: () =>
      medicineApi.getMedicines(
        trimmedMedicineSearch.length > 0 ? { search: trimmedMedicineSearch } : undefined
      ),
    enabled: isMedicineModalVisible,
    staleTime: 5 * 60 * 1000,
  });

  const createReminderMutation = useMutation({
    mutationFn: (payload: CreateMedicineReminderRequest) => medicineApi.createReminder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicine-reminders'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['medicine-stats'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['medicine-logs'], exact: false });
      // Alert.alert('Berhasil', 'Pengingat obat berhasil dibuat', [
      //   {
      //     text: 'OK',
      //     onPress: () => router.back(),
      //   },
      // ]);
      router.back();
    },
    onError: (error) => {
      Alert.alert('Gagal', getErrorMessage(error));
    },
  });

  const addReminder = () => {
    setForm((prev) => ({
      ...prev,
      reminders: [...prev.reminders, ''], // tambahkan slot kosong
    }));
  };

  const removeReminder = (index: number) => {
    setForm((prev) => {
      const nextReminders = prev.reminders.filter((_, idx) => idx !== index);
      return {
        ...prev,
        reminders: nextReminders.length > 0 ? nextReminders : [''],
      };
    });
  };

  const showPicker = (index: number) => {
    setActiveReminderIndex(index);
    setPickerVisible(true);
  };

  const hidePicker = () => {
    setPickerVisible(false);
    setActiveReminderIndex(null);
  };

  const handleConfirm = (selectedTime: Date) => {
    if (activeReminderIndex !== null) {
      const formatted = `${String(selectedTime.getHours()).padStart(2, '0')}:${String(
        selectedTime.getMinutes()
      ).padStart(2, '0')}`;

      const updatedReminders = [...form.reminders];
      updatedReminders[activeReminderIndex] = formatted;

      setForm((prev) => ({
        ...prev,
        reminders: updatedReminders,
      }));
    }

    hidePicker();
  };

  const handleCloseMedicinePicker = () => {
    setMedicineModalVisible(false);
    setMedicineSearch('');
  };

  const handleSelectMedicine = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setForm((prev) => ({
      ...prev,
      medicine_name: medicine.name,
      doses: medicine.dosage ?? prev.doses,
    }));
    handleCloseMedicinePicker();
  };

  const toggleDay = (day: string) => {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day],
    }));
  };

  const handleOpenMedicinePicker = () => {
    setMedicineSearch((selectedMedicine?.name || form.medicine_name || '').trim());
    setMedicineModalVisible(true);
  };

  const handleSubmit = () => {
    if (!selectedMedicine) {
      Alert.alert('Validasi', 'Silakan pilih obat dari daftar yang tersedia.');
      return;
    }

    const reminderTimes = Array.from(
      new Set(form.reminders.filter((time) => time.trim().length > 0))
    );

    if (reminderTimes.length === 0) {
      Alert.alert('Validasi', 'Tambahkan setidaknya satu jadwal pengingat.');
      return;
    }

    if (form.frequency === 'custom' && form.days.length === 0) {
      Alert.alert('Validasi', 'Pilih hari untuk pengingat khusus.');
      return;
    }

    const customDays =
      form.frequency === 'custom'
        ? form.days
            .map((day) => DAY_TO_API_MAP[day])
            .filter((day): day is string => typeof day === 'string')
        : undefined;

    const notesParts: string[] = [];
    const trimmedNotes = form.notes.trim();
    const trimmedDose = form.doses.trim();

    if (trimmedNotes) {
      notesParts.push(trimmedNotes);
    }

    if (trimmedDose && (!selectedMedicine.dosage || selectedMedicine.dosage !== trimmedDose)) {
      notesParts.push(`Dosis: ${trimmedDose}`);
    }

    const payload: CreateMedicineReminderRequest = {
      medicine_id: selectedMedicine.id,
      reminder_times: reminderTimes,
      frequency: form.frequency,
      custom_days: customDays,
      notes: notesParts.length ? notesParts.join(' | ') : undefined,
      is_active: true,
    };

    createReminderMutation.mutate(payload);
  };

  const displayMedicineName = selectedMedicine?.name || form.medicine_name;

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <View style={GlobalStyles.header}>
        <HeaderTitle title="Tambah Pengingat Obat" />
      </View>

      <View style={GlobalStyles.content}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingVertical: 24 }}>
          <CardInfo
            variant="primary"
            content="Atur pengingat untuk memastikan Anda tidak melewatkan jadwal minum obat"
            icon="lightbulb-o"
          />

          {/* Nama Obat */}
          <View style={GlobalStyles.formControl}>
            <View style={GlobalStyles.formField}>
              <Text style={GlobalStyles.formLabel}>Nama Obat</Text>

              <TouchableOpacity
                style={[GlobalStyles.textInput, { justifyContent: 'center' }]}
                onPress={handleOpenMedicinePicker}>
                <Text style={{ color: displayMedicineName ? Colors.black : Colors.gray }}>
                  {displayMedicineName || 'Pilih obat dari daftar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Dosis */}
          <View style={GlobalStyles.formControl}>
            <View style={GlobalStyles.formField}>
              <Text style={GlobalStyles.formLabel}>Dosis</Text>

              <TextInput
                placeholder="Contoh: 1 tablet, 300mg"
                style={GlobalStyles.textInput}
                value={form.doses}
                onChangeText={(text) => setForm((prev) => ({ ...prev, doses: text }))}
              />
            </View>
          </View>

          {/* Waktu Pengingat */}
          <View style={{ marginVertical: 10 }}>
            <Text style={GlobalStyles.formLabel}>Waktu Pengingat</Text>

            {form.reminders.map((reminder, index) => (
              <View
                key={`reminder-${index}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <TouchableOpacity
                  style={[GlobalStyles.timeForm, { flex: 1 }]}
                  onPress={() => showPicker(index)}>
                  <Text style={{ flex: 1 }}>Pengingat {index + 1}</Text>
                  <View style={[GlobalStyles.flexRow, GlobalStyles.flexCenter, { gap: 10 }]}>
                    <Text>{reminder || '--:--'}</Text>
                    <Icon name="clock-o" size={20} color={Colors.black} />
                  </View>
                </TouchableOpacity>
                {form.reminders.length > 1 && (
                  <TouchableOpacity
                    onPress={() => removeReminder(index)}
                    style={{
                      width: 48,
                      height: 72,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: Colors.grayLight,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus pengingat ${index + 1}`}>
                    <Icon name="trash" size={16} color={Colors.red} />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            {/* Tombol tambah waktu */}
            <TouchableOpacity
              onPress={addReminder}
              style={{
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: '#ccc',
                padding: 12,
                borderRadius: 8,
                marginTop: 10,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              }}>
              <Icon name="plus" size={16} color="#888" />
              <Text style={{ color: '#888' }}>Tambah Waktu</Text>
            </TouchableOpacity>
          </View>

          {/* Time Picker Modal */}
          <DateTimePickerModal
            isVisible={isPickerVisible}
            mode="time"
            is24Hour
            onConfirm={handleConfirm}
            onCancel={hidePicker}
          />

          {/* Frekuensi */}
          <View style={{ marginTop: 20 }}>
            <Text style={GlobalStyles.formLabel}>Frekuensi</Text>

            <View style={{ flexDirection: 'row', gap: 12, marginTop: 6, marginBottom: 8 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  borderWidth: 1.5,
                  borderColor: form.frequency === 'daily' ? Colors.red : Colors.gray,
                  backgroundColor: form.frequency === 'daily' ? Colors.redOpacity : Colors.white,
                  padding: 16,
                  borderRadius: 10,
                  alignItems: 'center',
                }}
                onPress={() => setForm((prev) => ({ ...prev, frequency: 'daily', days: [] }))}>
                <Icon name="calendar" size={24} color={Colors.black} />
                <Text style={{ marginTop: 6, fontWeight: '600', color: Colors.black }}>
                  Setiap Hari
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  borderWidth: 1.5,
                  borderColor: form.frequency === 'custom' ? Colors.red : Colors.gray,
                  backgroundColor: form.frequency === 'custom' ? Colors.redOpacity : Colors.white,
                  padding: 16,
                  borderRadius: 10,
                  alignItems: 'center',
                }}
                onPress={() => setForm((prev) => ({ ...prev, frequency: 'custom' }))}>
                <Icon name="calendar-o" size={24} color={Colors.black} />
                <Text style={{ marginTop: 6, fontWeight: '600', color: Colors.black }}>
                  Hari Tertentu
                </Text>
              </TouchableOpacity>
            </View>

            {form.frequency === 'custom' && (
              <View>
                <Text style={GlobalStyles.formLabel}>Pilih Hari</Text>
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    gap: 8,
                    marginTop: 6,
                    marginBottom: 8,
                  }}>
                  {DAYS.map((day) => (
                    <TouchableOpacity
                      key={day}
                      onPress={() => toggleDay(day)}
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 28,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: form.days.includes(day) ? Colors.red : '#eee',
                      }}>
                      <Text
                        style={{
                          color: form.days.includes(day) ? '#fff' : '#333',
                          fontWeight: '600',
                        }}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Catatan */}
          <View style={GlobalStyles.formControl}>
            <View style={GlobalStyles.formField}>
              <Text style={GlobalStyles.formLabel}>Catatan (Opsional)</Text>

              <TextInput
                placeholder="Contoh: Minum setelah makan, hindari susu"
                style={GlobalStyles.textArea}
                multiline
                numberOfLines={4}
                value={form.notes}
                onChangeText={(text) => setForm((prev) => ({ ...prev, notes: text }))}
              />
            </View>
          </View>
          <View style={[GlobalStyles.flexRow, GlobalStyles.flexBetween, { marginVertical: 20 }]}>
            <Button
              title="Batal"
              variant="link"
              style={{ width: '48%' }}
              onPress={() => router.back()}
            />
            <Button
              title={createReminderMutation.isPending ? 'Menyimpan...' : 'Simpan'}
              variant="primary"
              style={{ width: '48%', opacity: createReminderMutation.isPending ? 0.6 : 1 }}
              onPress={handleSubmit}
              disabled={createReminderMutation.isPending}
            />
          </View>
        </KeyboardAwareScrollView>
      </View>

      <Modal
        visible={isMedicineModalVisible}
        animationType="slide"
        transparent
        onRequestClose={handleCloseMedicinePicker}>
        <View style={modalStyles.overlay}>
          <View style={modalStyles.content}>
            <View style={modalStyles.handle} />
            <Text style={modalStyles.title}>Pilih Obat</Text>
            <TextInput
              placeholder="Cari nama obat..."
              value={medicineSearch}
              onChangeText={setMedicineSearch}
              style={modalStyles.searchInput}
              placeholderTextColor={Colors.gray}
            />
            {isSearching ? (
              <ActivityIndicator color={Colors.red} style={modalStyles.loadingIndicator} />
            ) : (
              <FlatList
                data={medicineOptions}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => {
                  const isSelected = selectedMedicine?.id === item.id;
                  return (
                    <TouchableOpacity
                      style={[
                        modalStyles.medicineItem,
                        isSelected && modalStyles.medicineItemSelected,
                      ]}
                      onPress={() => handleSelectMedicine(item)}>
                      <Text style={modalStyles.medicineItemTitle}>{item.name}</Text>
                      {item.dosage ? (
                        <Text style={modalStyles.medicineItemSubtitle}>{item.dosage}</Text>
                      ) : null}
                    </TouchableOpacity>
                  );
                }}
                style={modalStyles.list}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                ListEmptyComponent={() => (
                  <Text style={modalStyles.emptyText}>
                    {trimmedMedicineSearch.length > 0
                      ? 'Tidak ada obat ditemukan.'
                      : 'Belum ada data obat.'}
                  </Text>
                )}
              />
            )}
            <TouchableOpacity style={modalStyles.closeButton} onPress={handleCloseMedicinePicker}>
              <Text style={modalStyles.closeButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.grayLight,
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.black,
    textAlign: 'center',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.grayLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 16,
  },
  list: {
    marginTop: 12,
  },
  medicineItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.grayLight,
  },
  medicineItemSelected: {
    backgroundColor: Colors.redOpacity,
    borderColor: Colors.red,
  },
  medicineItemTitle: {
    fontWeight: '600',
    color: Colors.black,
  },
  medicineItemSubtitle: {
    color: Colors.gray,
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.gray,
    marginTop: 20,
  },
  loadingIndicator: {
    marginTop: 20,
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: Colors.grayLight,
    borderRadius: 10,
    paddingVertical: 12,
  },
  closeButtonText: {
    textAlign: 'center',
    fontWeight: '600',
    color: Colors.black,
  },
});
