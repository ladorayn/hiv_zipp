import { View, StyleSheet } from 'react-native';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';

type IconInfoProps = {
  icon: any;
  size?: number;
  iconColor?: string;
  backgroundColor?: string;
  rounded?: boolean;
};

export function IconInfo({ icon, size, iconColor, backgroundColor, rounded }: IconInfoProps) {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: backgroundColor ?? Colors.redLight,
          width: size ?? 52,
          height: size ?? 52,
          borderRadius: rounded ? '50%' : 12,
        },
      ]}>
      <Icon name={icon} color={iconColor ?? Colors.white} size={size ? size - size / 1.7 : 18} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
