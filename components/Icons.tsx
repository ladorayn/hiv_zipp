import FontAwesome from '@expo/vector-icons/FontAwesome';
import { StyleSheet } from 'react-native';

export const Icon = (props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
  size?: number;
}) => {
  return <FontAwesome size={props.size ?? 28} style={styles.icons} {...props} />;
};

export const styles = StyleSheet.create({
  icons: {
    marginBottom: 0,
  },
});
