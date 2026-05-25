import { forwardRef } from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps, View } from 'react-native';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';

type ButtonProps = {
  title: string;
  variant?: 'primary' | 'link' | 'success' | 'danger' | 'info';
  icon?: any;
} & TouchableOpacityProps;

export const Button = forwardRef<View, ButtonProps>(
  ({ title, variant = 'primary', icon, ...touchableProps }, ref) => {
    return (
      <TouchableOpacity
        ref={ref}
        {...touchableProps}
        className={`${styles.button} ${styles[variant]} ${touchableProps.className || ''} ${title.length > 0 ? 'gap-2' : ''}`}>
        {icon && (
          <Icon name={icon} color={variant === 'link' ? Colors.gray : Colors.white} size={15} />
        )}
        <Text
          className={`${variant === 'link' ? 'text-gray-800' : 'text-white'} text-center text-lg font-semibold`}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  }
);

Button.displayName = 'Button';

const styles = {
  primary: 'bg-red-500',
  success: `bg-[#8BA635]`,
  danger: `bg-[#DD4737]`,
  info: `bg-blue-500`,
  link: 'bg-gray-50 border border-gray-200',
  button: 'flex flex-row justify-center items-center rounded-[12px] p-3 min-w-[44px]',
};
