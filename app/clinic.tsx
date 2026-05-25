import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { GlobalStyles } from '@/constant/styles';
import { Text, View, ActivityIndicator, TouchableOpacity, Alert, Linking } from 'react-native';
import { HeaderClinic } from '@/components/HeaderClinic';
import { useLocalSearchParams } from 'expo-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Clinic } from '@/types/clinic';
import { clinicApi } from '@/api/clinic';
import { Colors } from '@/constant/colors';
import { useEffect, useState } from 'react';
import { getCurrentLocation } from '@/lib/location';
import { Icon } from '@/components/Icons';
import { IconInfo } from '@/components/IconInfo';
import { FacilitiesList } from '@/components/FacilitiesList';
import { Button } from '@/components/Button';

export default function HealthcareDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [errorMsgLocation, setErrorMsgLocation] = useState<string | null>(null);

  const handleGetLocation = async () => {
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);
    } catch (error: any) {
      setErrorMsgLocation(error.message);
    }
  };

  useEffect(() => {
    handleGetLocation();
  }, []);

  const {
    data: clinicDetail,
    isLoading,
    isFetching,
    isError,
  } = useQuery<Clinic, Error>({
    queryKey: ['clinic', id, location?.latitude],
    queryFn: () =>
      clinicApi.getClinicDetails({
        id,
        latitude: location?.latitude,
        longitude: location?.longitude,
      }),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    retry: false,
    enabled: !!id,
  });

  const handleCallPress = async () => {
    if (!clinicDetail?.phone) {
      Alert.alert('Nomor telepon tidak tersedia');
      return;
    }

    const telURL = `tel:${clinicDetail?.phone}`;
    Linking.openURL(telURL);
  };

  const handleDirectionPress = async () => {
    if (!clinicDetail?.gmaps_url) {
      Alert.alert('URL lokasi tidak tersedia');
      return;
    }

    const url = clinicDetail?.gmaps_url.trim();
    await Linking.openURL(url);
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '-';
    const date = new Date(iso);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />

      <View style={GlobalStyles.header}>
        <HeaderClinic />
      </View>

      <View style={GlobalStyles.content}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingVertical: 24 }}>
          {isLoading || isFetching ? (
            <ActivityIndicator size="large" color={Colors.red} />
          ) : isError ? (
            <Text style={{ color: Colors.gray }}>Gagal memuat data klinik</Text>
          ) : (
            <>
              <Text style={[GlobalStyles.fontTitle, { marginVertical: 6 }]}>
                {clinicDetail?.name}
              </Text>
              <View style={[GlobalStyles.flexRow, GlobalStyles.flexBetween]}>
                <View style={[GlobalStyles.flexRow, { gap: 5 }]}>
                  <Icon name="map-marker" color={Colors.red} size={25} />
                  <Text style={[GlobalStyles.fontBold, { color: Colors.red, fontSize: 16 }]}>
                    {clinicDetail?.distance} dari lokasi Anda
                  </Text>
                </View>
                <TouchableOpacity
                  style={{
                    backgroundColor: Colors.greenLight,
                    paddingHorizontal: 15,
                    paddingVertical: 5,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: Colors.greenDark,
                  }}
                  onPress={() => handleDirectionPress()}>
                  <Text style={[GlobalStyles.fontBold, { color: Colors.greenDark }]}>Buka</Text>
                </TouchableOpacity>
              </View>

              <View style={{ marginVertical: 20 }}>
                <View style={[GlobalStyles.flexRow, { gap: 16, marginVertical: 6 }]}>
                  <IconInfo
                    icon="map-pin"
                    backgroundColor={Colors.redOpacity}
                    iconColor={Colors.red}
                  />
                  <View style={{ width: '80%' }}>
                    <Text style={{ fontSize: 10, color: Colors.gray, marginBottom: 6 }}>
                      Alamat
                    </Text>
                    <Text>{clinicDetail?.address}</Text>
                  </View>
                </View>
                <View style={[GlobalStyles.flexRow, { gap: 16, marginVertical: 6 }]}>
                  <IconInfo
                    icon="phone"
                    backgroundColor={Colors.redOpacity}
                    iconColor={Colors.red}
                  />
                  <View style={{ width: '80%' }}>
                    <Text style={{ fontSize: 10, color: Colors.gray, marginBottom: 6 }}>
                      Telepon
                    </Text>
                    <Text>{clinicDetail?.phone}</Text>
                  </View>
                </View>

                <View style={[GlobalStyles.flexRow, { gap: 16, marginVertical: 6 }]}>
                  <IconInfo
                    icon="map-signs"
                    backgroundColor={Colors.redOpacity}
                    iconColor={Colors.red}
                  />
                  <View style={{ width: '80%' }}>
                    <Text style={{ fontSize: 10, color: Colors.gray, marginBottom: 6 }}>Jarak</Text>
                    <Text>{clinicDetail?.distance}</Text>
                  </View>
                </View>

                <View style={[GlobalStyles.flexRow, { gap: 16, marginVertical: 6 }]}>
                  <IconInfo
                    icon="clock-o"
                    backgroundColor={Colors.redOpacity}
                    iconColor={Colors.red}
                  />
                  <View style={{ width: '80%' }}>
                    <Text style={{ fontSize: 10, color: Colors.gray, marginBottom: 6 }}>
                      Jam Operasional
                    </Text>
                    <Text>
                      {formatTime(clinicDetail?.opening_time)} -{' '}
                      {formatTime(clinicDetail?.closing_time)}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={[GlobalStyles.fontSubTitle, { marginTop: 14, marginBottom: 8 }]}>
                Lokasi di Peta
              </Text>
              <View
                style={[
                  GlobalStyles.flexCenter,
                  { backgroundColor: Colors.redOpacity, padding: 16, borderRadius: 16 },
                ]}>
                <View
                  style={[GlobalStyles.flexCenter, GlobalStyles.flexRow, { marginVertical: 20 }]}>
                  <Icon name="map" color={Colors.red} size={25} />
                </View>
                <TouchableOpacity
                  style={{
                    backgroundColor: Colors.white,
                    paddingHorizontal: 15,
                    paddingVertical: 6,
                    borderRadius: 16,
                  }}
                  onPress={() => handleDirectionPress()}>
                  <Text
                    style={[GlobalStyles.fontSubTitle, { color: Colors.red, textAlign: 'center' }]}>
                    Tap untuk buka di Map
                  </Text>
                </TouchableOpacity>
              </View>
              <View
                style={[GlobalStyles.flexRow, GlobalStyles.flexBetween, { marginVertical: 20 }]}>
                <Button
                  title="Navigasi"
                  icon="send"
                  variant="primary"
                  style={{ width: '48%' }}
                  onPress={() => handleDirectionPress()}
                />
                <Button
                  variant="link"
                  title="Telepon"
                  icon="phone"
                  style={{ width: '48%' }}
                  onPress={() => handleCallPress()}
                />
              </View>

              <Text style={[GlobalStyles.fontSubTitle, { marginTop: 14, marginBottom: 8 }]}>
                Layanan Tersedia
              </Text>
              <FacilitiesList facilities={clinicDetail?.facilities} />

              <Text style={[GlobalStyles.fontSubTitle, { marginTop: 14, marginBottom: 8 }]}>
                Jadwal Poliklinik VST
              </Text>
              {clinicDetail?.work_schedules.map((item, i) => (
                <View
                  key={i}
                  style={[
                    GlobalStyles.flexRow,
                    GlobalStyles.flexBetween,
                    {
                      paddingVertical: 10,
                      borderBottomWidth: 1,
                      borderBottomColor: Colors.grayLight,
                    },
                  ]}>
                  <Text>{item.day_name}</Text>
                  <Text style={GlobalStyles.fontBold}>
                    {item.open_minutes && item.close_minutes
                      ? `${item.open_minutes?.slice(0, 5)} - ${item.close_minutes?.slice(0, 5)}`
                      : 'Tutup'}
                  </Text>
                </View>
              ))}
            </>
          )}
        </KeyboardAwareScrollView>
      </View>
    </SafeAreaView>
  );
}
