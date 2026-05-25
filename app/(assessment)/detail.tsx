import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  Image,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Alert,
} from 'react-native';
import { HeaderTitle } from '@/components/HeaderTitle';
import { GlobalStyles } from '@/constant/styles';
import { StatusBar } from 'expo-status-bar';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import CardAssessment from '@/components/CardInfoAssessment';
import { Button } from '@/components/Button';
import { router, useLocalSearchParams, usePathname } from 'expo-router';
import Badge from '@/components/Badge';
import { useState } from 'react';
import { Checkup } from '@/types/checkup';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { checkupApi } from '@/api/checkup';

export default function DetailAssessment() {
  const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://hivcheck.test-codenesia.com';
  const pathname = usePathname();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [visible, setVisible] = useState(false);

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

  const handleShare = async () => {
    const appBaseUrl = 'myapp://';
    const shareUrl = `${appBaseUrl}${pathname}`;
    try {
      const result = await Share.share({
        message: `Cek riwayat data kesehatan 💊 : ${shareUrl} \n CD4 Count : ${checkupDetail?.cd4_count} \n Viral Count : ${checkupDetail?.viral_load}`,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log('Shared with activity type:', result.activityType);
        } else {
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('Share dismissed');
      }
    } catch (error: any) {
      Alert.alert('Gagal berbagi', error.message);
    }
  };

  const handleEdit = () => {
    router.push({
      pathname: '/(assessment)/form',
      params: { id: id },
    });
  };

  console.log('detail', checkupDetail);

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <View style={GlobalStyles.header}>
        <HeaderTitle title="Detail Pemeriksaan" />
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
              <View
                style={{
                  borderColor: Colors.gray,
                  borderWidth: 1,
                  padding: 14,
                  borderRadius: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}>
                <Text style={{ color: Colors.gray }}>{checkupDetail?.checkup_date}</Text>
                <Text style={[GlobalStyles.fontTitle, { marginVertical: 6 }]}>
                  {checkupDetail?.checkup_type}
                </Text>
                <Badge variant="success" label="Selesai" />
              </View>
              <View style={[GlobalStyles.flexRow, { gap: 10, marginTop: 20 }]}>
                <Icon name="flask" size={18} color={Colors.black} />
                <Text style={GlobalStyles.fontTitle}>Hasil Pemeriksaan</Text>
              </View>
              <CardAssessment
                title="CD4 COUNT"
                value={String(checkupDetail?.cd4_count)}
                unit="cells/mm³"
                statusLabel={String(checkupDetail?.cd4_remark)}
              />
              <CardAssessment
                title="VIRAL LOAD"
                value={String(checkupDetail?.viral_load)}
                unit={checkupDetail?.viral_load ? 'copies/mL' : ''}
                statusLabel={checkupDetail?.viral_load_remark ?? ''}
              />

              <View style={[GlobalStyles.flexRow, { gap: 10, marginTop: 20 }]}>
                <Icon name="comment" size={18} color={Colors.black} />
                <Text style={GlobalStyles.fontTitle}>Catatan Dokter</Text>
              </View>
              <View style={{ backgroundColor: '#EEE', padding: 14, borderRadius: 12 }}>
                <Text>{checkupDetail?.remarks ?? '-'}</Text>
              </View>

              <View style={[GlobalStyles.flexRow, { gap: 10, marginTop: 20 }]}>
                <Icon name="camera" size={18} color={Colors.black} />
                <Text style={GlobalStyles.fontTitle}>Dokumentasi</Text>
              </View>
              {checkupDetail?.image ? (
                <TouchableOpacity
                  style={{ backgroundColor: '#EEE', padding: 14, borderRadius: 12 }}
                  onPress={() => setVisible(true)}>
                  <Image
                    src={`${API_BASE_URL}${checkupDetail?.image_url}`}
                    style={{
                      height: 200,
                      resizeMode: 'contain',
                    }}
                  />
                </TouchableOpacity>
              ) : (
                <Text style={{ textAlign: 'center', color: Colors.red }}>
                  Tidak ada dokumentasi
                </Text>
              )}
              <View
                style={[GlobalStyles.flexRow, GlobalStyles.flexBetween, { marginVertical: 20 }]}>
                <Button
                  title="Bagikan"
                  variant="link"
                  style={{ width: '48%' }}
                  onPress={() => handleShare()}
                />
                <Button
                  title="Edit Data"
                  variant="primary"
                  style={{ width: '48%' }}
                  onPress={() => handleEdit()}
                />
              </View>
              <Modal
                animationType="slide"
                transparent={true}
                visible={visible}
                onRequestClose={() => setVisible(false)}>
                <View style={GlobalStyles.modalOverlay}>
                  <View style={[GlobalStyles.modalContent, { width: 400 }]}>
                    <Image
                      src={`${API_BASE_URL}${checkupDetail?.image_url}`}
                      style={{
                        width: 350,
                        height: 600,
                        resizeMode: 'contain',
                      }}
                    />
                    <View
                      style={[GlobalStyles.flexRow, GlobalStyles.flexCenter, { marginTop: 20 }]}>
                      <Button
                        title="Tutup"
                        style={{ width: '45%' }}
                        variant="link"
                        onPress={() => setVisible(false)}
                      />
                    </View>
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
