import { Pressable, View } from 'react-native';
import { Colors } from '@/constant/colors';

interface CheckboxProps {
  value: boolean;
  onValueChange: (checked: boolean) => void;
}

export function Checkbox({ value, onValueChange }: CheckboxProps) {
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      style={{
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: value ? Colors.red : Colors.gray,
        backgroundColor: value ? Colors.red : Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {value && (
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 2,
            backgroundColor: Colors.white,
          }}
        />
      )}
    </Pressable>
  );
}
