import React, { useMemo, useRef, useEffect } from 'react';
import { FlatList, Pressable, Text, View, StyleSheet, Dimensions } from 'react-native';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/id';
import { Colors } from '@/constant/colors';

dayjs.locale('id');

const screenWidth = Dimensions.get('window').width;

type Props = {
  currentDate: Dayjs;
  setCurrentDate: (date: Dayjs) => void;
};

export default function DayCarousel({ currentDate, setCurrentDate }: Props) {
  const flatListRef = useRef<FlatList<Dayjs>>(null);
  const daysInMonth = currentDate.daysInMonth();

  const days = useMemo(() => {
    const year = currentDate.year();
    const month = currentDate.month();
    return Array.from({ length: daysInMonth }, (_, i) => dayjs(new Date(year, month, i + 1)));
  }, [currentDate, daysInMonth]);

  useEffect(() => {
    const todayIndex = currentDate.date() - 1;
    if (flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: todayIndex,
          animated: true,
          viewPosition: 0.5,
        });
      }, 100);
    }
  }, [currentDate]);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={days}
        keyExtractor={(item) => item.format('YYYY-MM-DD')}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => {
          const isSelected = item.isSame(currentDate, 'day');
          return (
            <Pressable
              onPress={() => setCurrentDate(item)}
              style={[styles.item, isSelected ? styles.itemSelected : styles.itemUnselected]}>
              <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                {/* Format singkatan hari → misal: "Sen", "Sel", "Rab" */}
                {item.format('ddd')}
              </Text>
              <Text style={[styles.dateText, isSelected && styles.dateTextSelected]}>
                {item.format('D')}
              </Text>
            </Pressable>
          );
        }}
        getItemLayout={(_, index) => ({
          length: ITEM_WIDTH + 8,
          offset: (ITEM_WIDTH + 8) * index,
          index,
        })}
      />
    </View>
  );
}

const ITEM_WIDTH = (screenWidth - 100) / 4;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingVertical: 10,
  },
  listContainer: {
    paddingHorizontal: 0,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ITEM_WIDTH,
    marginHorizontal: 5,
    borderRadius: 16,
    paddingVertical: 13,
  },
  itemSelected: {
    backgroundColor: Colors.red,
  },
  itemUnselected: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.grayLight,
  },
  dayText: {
    fontSize: 13,
    color: Colors.gray,
    textTransform: 'capitalize', // biar "Kam" bukan "kam"
  },
  dayTextSelected: {
    color: Colors.white,
  },
  dateText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.black,
  },
  dateTextSelected: {
    color: Colors.white,
  },
});
