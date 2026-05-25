import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type FacilitiesListProps = {
  facilities: string[] | undefined;
};

export const FacilitiesList = ({ facilities }: FacilitiesListProps) => {
  return (
    <View style={styles.container}>
      {facilities?.map((item, index) => (
        <View key={index} style={styles.badge}>
          <Text style={styles.badgeText}>{item}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#FFD6D6', // pink muda
    borderRadius: 50,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  badgeText: {
    color: '#C80000', // merah
    fontSize: 14,
    fontWeight: '500',
  },
});
