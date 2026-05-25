import { SafeAreaView } from 'react-native-safe-area-context';
import { View, TextInput, FlatList, ActivityIndicator, Text } from 'react-native';
import { HeaderTitle } from '@/components/HeaderTitle';
import { GlobalStyles } from '@/constant/styles';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import FacilityCard from '@/components/CardHealthcare';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { clinicApi } from '@/api/clinic';
import { Clinic } from '@/types/clinic';
import { Colors } from '@/constant/colors';
import { Icon } from '@/components/Icons';
import { getErrorMessage } from '@/lib/error-handler';
import { getCurrentLocation } from '@/lib/location';
import { router } from 'expo-router';

export default function Healthcare() {
  const [param, setParam] = useState('');
  const [perPage, setPerPage] = useState(10);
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
    data: clinics = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useQuery<Clinic[], Error>({
    queryKey: ['clinics', param, perPage, location?.latitude],
    queryFn: () =>
      clinicApi.getClinics({
        search: param,
        per_page: perPage,
        latitude: location?.latitude,
        longitude: location?.longitude,
      }),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    enabled: param !== '' || perPage > 0,
    retry: false,
  });

  const handleLoadMore = () => {
    if (!isFetching) {
      setPerPage((prev) => prev + 10);
    }
  };

  const handleDetail = (clinicId: number) => {
    router.push({
      pathname: '/clinic',
      params: { id: clinicId.toString() },
    });
  };

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <View style={GlobalStyles.header}>
        <HeaderTitle title="Faskes VCT Terdekat" desc="Temukan poliklinik VCT di sekitar Anda" />
      </View>

      <View style={[GlobalStyles.content, { flex: 1 }]}>
        <TextInput
          placeholder="Cari faskes"
          style={[GlobalStyles.textInput, { marginTop: 24 }]}
          value={param}
          onChangeText={(text) => {
            setParam(text);
            setPerPage(10);
          }}
        />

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
        ) : (
          <FlatList
            data={clinics}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <FacilityCard
                key={item.id}
                name={item.name}
                distance={item.distance}
                address={item.address}
                phone={item.phone}
                gmaps_url={item.gmaps_url}
                opening_time={item.opening_time}
                closing_time={item.closing_time}
                onClick={() => handleDetail(item.id)}
              />
            )}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              clinics.length === 0 ? (
                <View style={{ marginTop: 40, alignItems: 'center' }}>
                  <Icon name="database" size={48} color={Colors.gray} />
                  <Text
                    style={{
                      marginTop: 12,
                      color: Colors.gray,
                      fontSize: 14,
                      textAlign: 'center',
                    }}>
                    Data tidak tersedia
                  </Text>
                </View>
              ) : null
            }
            ListFooterComponent={
              isFetching && clinics.length > 0 ? (
                <ActivityIndicator size="large" color={Colors.red} />
              ) : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
