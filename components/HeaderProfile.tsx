import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constant/colors';
import { IconInfo } from './IconInfo';

type HeaderProfileProps = {
  name: string;
  email: string;
  avatar: string;
};

export function HeaderProfile({ name, email, avatar }: HeaderProfileProps) {
  return (
    <View style={styles.container}>
      <View style={styles.rowBetween}>
        <IconInfo icon="user" rounded size={100} />
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{email}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 30,
  },
  rowFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  rowBetween: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  email: {
    fontSize: 14,
    color: Colors.grayLight,
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.white,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.red,
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    color: Colors.white,
  },
  notifButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    width: 50,
    height: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 16,
    width: '30%',
    height: 120,
  },
  progressLabel: {
    color: Colors.white,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  progressValue: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressBar: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 6,
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.white,
    borderRadius: 6,
  },
});
