import React from 'react';
import { View, Text } from 'react-native';
import { Icon } from '@/components/Icons';

type CardInfoProps = {
  content: string;
  icon?: any;
  variant?: 'primary' | 'success' | 'warning' | 'default';
};

const variantStyles = {
  primary: {
    container: { backgroundColor: '#E6F0FF', borderLeftColor: '#1E90FF' },
    text: { color: '#1E90FF' },
  },
  success: {
    container: { backgroundColor: '#E6F9F0', borderLeftColor: '#28A745' },
    text: { color: '#28A745' },
  },
  warning: {
    container: { backgroundColor: '#FFF8E6', borderLeftColor: '#FFA500' },
    text: { color: '#FFA500' },
  },
  default: {
    container: { backgroundColor: '#F2F2F2', borderLeftColor: '#999999' },
    text: { color: '#333333' },
  },
};

export const CardInfo: React.FC<CardInfoProps> = ({
  content,
  icon = 'info-circle',
  variant = 'default',
}) => {
  const styles = variantStyles[variant];

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          padding: 12,
          borderLeftWidth: 4,
          borderRadius: 8,
          marginVertical: 10,
        },
        styles.container,
      ]}>
      <Icon name={icon} size={16} color={styles.text.color} />
      <Text style={[{ marginLeft: 8, fontSize: 14 }, styles.text]}>{content}</Text>
    </View>
  );
};
