import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, View, Text, FlatList, Alert } from 'react-native';
import { GlobalStyles } from '@/constant/styles';
import { StatusBar } from 'expo-status-bar';
import { HeaderAssessment } from '@/components/HeaderAssessment';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import MilestoneCheckup from '@/components/MilestoneCheckup';
import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Checkup } from '@/types/checkup';
import { checkupApi } from '@/api/checkup';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import { getErrorMessage } from '@/lib/error-handler';

export default function Assessment() {
  const [perPage, setPerPage] = useState(10);
  const queryClient = useQueryClient();

  const {
    data: checkup = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<Checkup[], Error>({
    queryKey: ['checkup', perPage],
    queryFn: () =>
      checkupApi.getCheckup({
        per_page: perPage,
      }),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });

  const handleLoadMore = () => {
    if (!isFetching) {
      setPerPage((prev) => prev + 10);
    }
  };

  const deleteCheckupMutation = useMutation({
    mutationFn: (id: number) => checkupApi.deleteLog(id),
    onSuccess: () => {
      refetch();
    },
    onError: (error) => {
      Alert.alert('Gagal', getErrorMessage(error));
    },
  });

  const handleDelete = (id: number) => {
    deleteCheckupMutation.mutate(id);
  };

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <View style={GlobalStyles.header}>
        <HeaderAssessment />
      </View>
      <View style={GlobalStyles.content}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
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
              data={checkup}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <MilestoneCheckup
                  key={item.id}
                  id={item.id}
                  date={item.checkup_date}
                  title={item.checkup_type}
                  photo={item.image}
                  cd_load={String(item.cd4_count)}
                  // cd_status={item.cd4_remark}
                  viral_load={String(item.viral_load)}
                  // viral_status={item.viral_load_remark}
                  onDelete={() => handleDelete(item.id)}
                  isDeleting={deleteCheckupMutation.isPending}
                />
              )}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={
                checkup.length === 0 ? (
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
            />
          )}
        </KeyboardAwareScrollView>
      </View>
    </SafeAreaView>
  );
}
