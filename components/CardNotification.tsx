import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';

type NotificationCardProps = {
  title: string;
  time: string;
  isRead: boolean;
  onCallPress?: () => void;
};

const NotificationCard: React.FC<NotificationCardProps> = ({
  title,
  time,
  isRead,
  onCallPress,
}) => {
  return (
    <TouchableOpacity style={[styles.card, !isRead && styles.cardRead]} onPress={onCallPress}>
      <View style={{ marginBottom: 6 }}>
        <Text style={styles.name}>{title}</Text>
        <View style={styles.row}>
          <Icon name="clock-o" size={16} color={Colors.red} />
          <Text style={styles.distance}>{time}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.grayLight,
    padding: 16,
    backgroundColor: Colors.white,
    marginVertical: 12,
  },
  cardRead: {
    backgroundColor: Colors.redOpacity,
    borderColor: Colors.red,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowGap: {
    flexDirection: 'row',
    gap: 12,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.black,
  },
  distance: {
    marginLeft: 6,
    color: Colors.red,
    fontWeight: '700',
    fontSize: 14,
  },
  address: {
    fontSize: 13,
    color: Colors.gray,
    marginTop: 4,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.grayLight,
    marginVertical: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  opening: {
    fontSize: 13,
    marginLeft: 6,
    color: Colors.black,
  },
  actionBtn: {
    borderWidth: 1,
    borderColor: Colors.grayLight,
    borderRadius: 8,
    padding: 8,
  },
});

export default NotificationCard;
