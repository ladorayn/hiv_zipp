import { Colors } from '@/constant/colors';
import React from 'react';
import { Text, View, StyleSheet } from 'react-native';

type BadgeVariant = 'default' | 'success' | 'warning';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const Badge: React.FC<BadgeProps> = ({ label, variant = 'default' }) => {
  const styles = getStyles(variant);
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

const getStyles = (variant: BadgeVariant) =>
  StyleSheet.create({
    container: {
      borderRadius: 20,
      paddingVertical: 4,
      paddingHorizontal: 10,
      maxWidth: 190,
      backgroundColor:
        variant === 'default'
          ? Colors.redLight // merah
          : variant === 'success'
            ? Colors.green // hijau
            : Colors.orange, // oranye
      borderWidth: variant === 'success' ? 2 : 0,
      borderColor: variant === 'success' ? '#16A34A' : 'transparent',
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: 4,
    },
    text: {
      color: variant === 'default' ? '#FFF' : '#FFF',
      fontWeight: '700',
      fontSize: 12,
    },
  });

export default Badge;
