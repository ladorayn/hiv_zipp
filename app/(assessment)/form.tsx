import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  Modal,
  ActivityIndicator,
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  FlatList,
} from 'react-native';
import { HeaderTitle } from '@/components/HeaderTitle';
import { GlobalStyles } from '@/constant/styles';
import { StatusBar } from 'expo-status-bar';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Button } from '@/components/Button';
import { router, useLocalSearchParams } from 'expo-router';
import dayjs from 'dayjs';
import FileUploadBox from '@/components/FileUploadBox';
import { Checkup, CreateCheckupRequest } from '@/types/checkup';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/lib/error-handler';
import { checkupApi } from '@/api/checkup';

const typeList = ['Kontrol Rutin', 'Kontrol Bulanan', 'Pemeriksaan Lengkap', 'Pemeriksaan Khusus'];

export default function FormAssessment() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    data: checkupDetail,
    isLoading,
    isFetching,
    isError,
  } = useQuery<Checkup, Error>({
    queryKey: ['checkupDetail', id],
    queryFn: () =>
      checkupApi.getCheckupDetail({
        id,
      }),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    retry: false,
    enabled: !!id,
  });

  const [form, setForm] = useState<CreateCheckupRequest>({
    checkup_date: String(dayjs().toDate()),
    checkup_type: '',
    cd4_count: 0,
    viral_load: 0,
    cd4_remark: 'normal',
    viral_load_remark: 'normal',
    remarks: '',
    image: null,
  });
  const [isPickerVisible, setPickerVisible] = useState(false);
  const [isTypeModalVisible, setIsTypeModalVisible] = useState(false);

  useEffect(() => {
    if (!isLoading && checkupDetail && id) {
      setForm((prev) => ({
        ...prev,
        checkup_date: String(dayjs(checkupDetail.checkup_date).toDate()),
        checkup_type: checkupDetail.checkup_type,
        cd4_count: Number(checkupDetail.cd4_count),
        viral_load: Number(checkupDetail.viral_load),
        cd4_remark: '',
        viral_load_remark: '',
        remarks: checkupDetail.remarks,
        image: null,
      }));
    }
  }, [id]);

  const handleConfirm = (selectedDate: Date) => {
    setForm((prev) => ({
      ...prev,
      checkup_date: String(selectedDate),
    }));
    setPickerVisible(false);
  };

  const handleFileSelected = (file: any) => {
    console.log('File selected:', file);
    setForm((prev) => ({ ...prev, image: file }));
  };

  const createCheckupMutation = useMutation({
    mutationFn: (payload: FormData) => checkupApi.createCheckup(payload),
    onSuccess: () => {
      router.push('/(tabs)/assessment');
    },
    onError: (error) => {
      Alert.alert('Gagal', getErrorMessage(error));
    },
  });

  const updateCheckupMutation = useMutation({
    mutationFn: (payload: FormData) => checkupApi.updateCheckup(id, payload),
    onSuccess: () => {
      router.push('/(tabs)/assessment');
    },
    onError: (error) => {
      Alert.alert('Gagal', getErrorMessage(error));
    },
  });

  const handleSubmit = () => {
    const formData = new FormData();

    formData.append('checkup_date', dayjs(form.checkup_date).format('YYYY-MM-DD'));
    formData.append('checkup_type', String(form.checkup_type));
    formData.append('cd4_count', String(form.cd4_count ?? ''));
    formData.append('cd4_remark', form.cd4_remark ?? '');
    formData.append('viral_load', String(form.viral_load ?? ''));
    formData.append('viral_load_remark', form.viral_load_remark ?? '');
    formData.append('remarks', form.remarks ?? '');

    if (form.image?.uri) {
      formData.append('image', {
        uri: form.image.uri,
        name: form.image.name,
        type: form.image.mimeType,
      } as any);
    }

    if (id) {
      console.log('update this', formData);
      updateCheckupMutation.mutate(formData);
    } else {
      console.log('create this', formData);
      createCheckupMutation.mutate(formData);
    }
  };

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <View style={GlobalStyles.header}>
        <HeaderTitle title={`${id ? 'Edit' : 'Tambah'} Data Pemeriksaan`} />
      </View>

      <View style={GlobalStyles.content}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingVertical: 24 }}>
          {isLoading || isFetching ? (
            <ActivityIndicator size="large" color={Colors.red} />
          ) : isError ? (
            <Text style={{ color: Colors.gray }}>Gagal memuat data pemeriksaan</Text>
          ) : (
            <>
              <View style={[GlobalStyles.flexRow, { gap: 10 }]}>
                <Icon name="calendar" size={18} color={Colors.black} />
                <Text style={GlobalStyles.fontTitle}>Informasi Dasar</Text>
              </View>

              {/* Tanggal Pemeriksaan */}
              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Tanggal Pemeriksaan</Text>

                  {/* Input diganti pakai TouchableOpacity supaya bisa ditekan */}
                  <TouchableOpacity onPress={() => setPickerVisible(true)}>
                    <View pointerEvents="none">
                      <TextInput
                        style={GlobalStyles.textInput}
                        placeholder="Pilih tanggal"
                        value={dayjs(form.checkup_date).format('DD/MM/YYYY')}
                        editable={false}
                      />
                    </View>
                  </TouchableOpacity>
                </View>

                {/* Date Picker */}
                <DateTimePickerModal
                  isVisible={isPickerVisible}
                  mode="date"
                  is24Hour
                  onConfirm={handleConfirm}
                  onCancel={() => setPickerVisible(false)}
                />
              </View>

              {/* Jenis Pemeriksaan */}
              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Jenis Pemeriksaan</Text>

                  <TouchableOpacity
                    style={[GlobalStyles.textInput, { justifyContent: 'center' }]}
                    onPress={() => setIsTypeModalVisible(true)}>
                    <Text style={{ color: form.checkup_type ? Colors.black : Colors.gray }}>
                      {form.checkup_type || 'Pilih jenis pemeriksaan'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[GlobalStyles.flexRow, { gap: 10, marginTop: 20 }]}>
                <Icon name="flask" size={18} color={Colors.black} />
                <Text style={GlobalStyles.fontTitle}>Hasil Pemeriksaan</Text>
              </View>

              {/* CD4 */}
              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>CD4 Count</Text>

                  <View style={[GlobalStyles.flexRow, { gap: 10 }]}>
                    <TextInput
                      keyboardType="numeric"
                      placeholder="Masukan nilai CD4"
                      style={[GlobalStyles.textInput, { width: '70%' }]}
                      value={String(form.cd4_count)}
                      onChangeText={(text) =>
                        setForm((prev) => ({ ...prev, cd4_count: Number(text) }))
                      }
                    />
                    <Text>cells/mm³</Text>
                  </View>
                </View>
              </View>

              {/* <View style={[GlobalStyles.flexRow, GlobalStyles.flexBetween]}>
                <TouchableOpacity
                  style={
                    form.cd4_remark !== 'normal'
                      ? GlobalStyles.normalBtn
                      : GlobalStyles.normalBtnActive
                  }
                  onPress={() => setForm((prev) => ({ ...prev, cd4_remark: 'normal' }))}>
                  <Text
                    style={
                      form.cd4_remark !== 'normal'
                        ? GlobalStyles.normalBtnText
                        : GlobalStyles.normalBtnTextActive
                    }>
                    Normal
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={
                    form.cd4_remark !== 'low' ? GlobalStyles.lowBtn : GlobalStyles.lowBtnActive
                  }
                  onPress={() => setForm((prev) => ({ ...prev, cd4_remark: 'low' }))}>
                  <Text
                    style={
                      form.cd4_remark !== 'low'
                        ? GlobalStyles.lowBtnText
                        : GlobalStyles.lowBtnTextActive
                    }>
                    Rendah
                  </Text>
                </TouchableOpacity>
              </View> */}

              {/* VIRAL */}
              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Viral Load</Text>

                  <View style={[GlobalStyles.flexRow, { gap: 10 }]}>
                    <TextInput
                      placeholder="TND atau nilai numerik"
                      style={[GlobalStyles.textInput, { width: '70%' }]}
                      value={String(form.viral_load)}
                      onChangeText={(text) =>
                        setForm((prev) => ({ ...prev, viral_load: Number(text) }))
                      }
                    />
                    <Text>copies/mL</Text>
                  </View>
                </View>
              </View>

              {/* <View style={[GlobalStyles.flexRow, GlobalStyles.flexBetween]}>
                <TouchableOpacity
                  style={
                    form.viral_load_remark !== 'normal'
                      ? GlobalStyles.normalBtn
                      : GlobalStyles.normalBtnActive
                  }
                  onPress={() => setForm((prev) => ({ ...prev, viral_load_remark: 'normal' }))}>
                  <Text
                    style={
                      form.viral_load_remark !== 'normal'
                        ? GlobalStyles.normalBtnText
                        : GlobalStyles.normalBtnTextActive
                    }>
                    Bagus
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={
                    form.viral_load_remark !== 'low'
                      ? GlobalStyles.lowBtn
                      : GlobalStyles.lowBtnActive
                  }
                  onPress={() => setForm((prev) => ({ ...prev, viral_load_remark: 'low' }))}>
                  <Text
                    style={
                      form.viral_load_remark !== 'low'
                        ? GlobalStyles.lowBtnText
                        : GlobalStyles.lowBtnTextActive
                    }>
                    Rendah
                  </Text>
                </TouchableOpacity>
              </View> */}

              <View style={[GlobalStyles.flexRow, { gap: 10, marginTop: 20 }]}>
                <Icon name="sticky-note" size={18} color={Colors.black} />
                <Text style={GlobalStyles.fontTitle}>Catatan & Dokumentasi</Text>
              </View>

              {/* Catatan */}
              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Catatan (Opsional)</Text>

                  <TextInput
                    placeholder="Tambahkan catatan atau keterangan ..."
                    style={GlobalStyles.textArea}
                    multiline
                    numberOfLines={4}
                    value={String(form.remarks)}
                    onChangeText={(text) => setForm((prev) => ({ ...prev, remarks: text }))}
                  />
                </View>
              </View>

              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Upload Foto/PDF Hasil Lab (Opsional)</Text>

                  <FileUploadBox onFileSelected={handleFileSelected} />
                </View>
              </View>

              <View
                style={[GlobalStyles.flexRow, GlobalStyles.flexBetween, { marginVertical: 20 }]}>
                <Button
                  title="Batal"
                  variant="link"
                  style={{ width: '48%' }}
                  onPress={() => router.back()}
                />
                <Button
                  title={createCheckupMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                  variant="primary"
                  style={{ width: '48%', opacity: createCheckupMutation.isPending ? 0.6 : 1 }}
                  onPress={handleSubmit}
                  disabled={createCheckupMutation.isPending || updateCheckupMutation.isPending}
                />
              </View>

              <Modal
                visible={isTypeModalVisible}
                animationType="slide"
                transparent
                onRequestClose={() => setIsTypeModalVisible(false)}>
                <View style={modalStyles.overlay}>
                  <View style={modalStyles.content}>
                    <View style={modalStyles.handle} />
                    <Text style={modalStyles.title}>Pilih Jenis Pemeriksaan</Text>
                    <FlatList
                      data={typeList}
                      keyExtractor={(item) => item.toString()}
                      renderItem={({ item }) => {
                        return (
                          <TouchableOpacity
                            style={[
                              modalStyles.medicineItem,
                              form.checkup_type === item && modalStyles.medicineItemSelected,
                            ]}
                            onPress={() => setForm((prev) => ({ ...prev, checkup_type: item }))}>
                            <Text style={modalStyles.medicineItemTitle}>{item}</Text>
                          </TouchableOpacity>
                        );
                      }}
                      style={modalStyles.list}
                      keyboardShouldPersistTaps="handled"
                      showsVerticalScrollIndicator={false}
                      ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                    />
                    <TouchableOpacity
                      style={modalStyles.closeButton}
                      onPress={() => setIsTypeModalVisible(false)}>
                      <Text style={modalStyles.closeButtonText}>Tutup</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>
            </>
          )}
        </KeyboardAwareScrollView>
      </View>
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
