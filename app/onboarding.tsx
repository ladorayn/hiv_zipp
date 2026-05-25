import React, { useRef, useState } from 'react';
import { View, Text, Image, Dimensions, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { IconInfo } from '@/components/IconInfo';
import { Colors } from '@/constant/colors';
import { Icon } from '@/components/Icons';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Pengingat Minum Obat',
    description:
      'Jangan lewatkan jadwal minum obat ARV Anda. Kami akan mengingatkan Anda tepat waktu setiap hari.',
    icon: 'medkit',
    bgColor: '#FFFFFF',
  },
  {
    id: '2',
    title: 'Temukan Faskes Terdekat',
    description: 'Cari lokasi Poliklinik VCT terdekat dari lokasi Anda dengan mudah dan cepat.',
    icon: 'map-marker',
    bgColor: '#FFFFFF',
  },
  {
    id: '3',
    title: 'Data Anda Aman',
    description:
      'Semua data kesehatan Anda terenkripsi dan tersimpan dengan aman. Privasi Anda adalah prioritas kami.',
    icon: 'shield',
    bgColor: '#FFFFFF',
  },
];

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.push('/login');
    }
  };

  const handleSkip = () => {
    router.push('/login');
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <StatusBar style="dark" translucent />

      <FlatList
        data={slides}
        ref={flatListRef}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View
            style={{
              width,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 24,
              backgroundColor: item.bgColor,
            }}>
            <View
              style={{
                backgroundColor: '#E53935',
                borderRadius: 999,
                width: 120,
                height: 120,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 32,
              }}>
              <Icon name={item.icon} size={46} color={Colors.redOpacity} />
            </View>

            <Text style={{ fontSize: 20, fontWeight: '700', color: '#222', textAlign: 'center' }}>
              {item.title}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: '#777',
                textAlign: 'center',
                marginTop: 8,
                lineHeight: 20,
                paddingHorizontal: 30,
              }}>
              {item.description}
            </Text>
          </View>
        )}
      />

      {/* Dots Indicator */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginVertical: 16 }}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={{
              width: currentIndex === index ? 16 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: currentIndex === index ? Colors.red : Colors.redOpacity,
              marginHorizontal: 4,
              borderWidth: 1,
              borderColor: Colors.red,
            }}
          />
        ))}
      </View>

      {/* Buttons */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: 24,
          marginBottom: 24,
        }}>
        <TouchableOpacity
          onPress={handleSkip}
          style={{
            flex: 1,
            backgroundColor: '#F5F5F5',
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: 'center',
            marginRight: 8,
          }}>
          <Text style={{ color: '#222', fontWeight: '600' }}>Lewati</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleNext}
          style={{
            flex: 1,
            backgroundColor: '#E53935',
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: 'center',
            marginLeft: 8,
          }}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>
            {currentIndex === slides.length - 1 ? 'Selesai' : 'Lanjut'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
