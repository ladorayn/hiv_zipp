import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';
import { router } from 'expo-router';

type MilestoneCheckupProps = {
  id: number;
  date: string;
  title: string;
  photo?: string;
  cd_load?: string;
  // cd_status?: 'good' | 'normal' | 'low' | string;
  viral_load?: string;
  // viral_status?: 'bagus' | 'rendah' | 'tinggi' | string;
  resume?: string;
  onDelete: () => void;
  isDeleting: boolean;
};

const MilestoneCheckup: React.FC<MilestoneCheckupProps> = ({
  id,
  date,
  title,
  photo,
  cd_load,
  // cd_status,
  viral_load,
  // viral_status,
  resume,
  onDelete,
  isDeleting,
}) => {
  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'good':
      case 'normal':
      case 'bagus':
        return Colors.greenLight;
      case 'low':
        return Colors.yellow;
      case 'tinggi':
        return Colors.redLight;
      default:
        return Colors.grayLight;
    }
  };

  const getStatusTextColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'good':
      case 'normal':
      case 'bagus':
        return Colors.green;
      case 'low':
        return Colors.orange;
      case 'tinggi':
        return Colors.red;
      default:
        return Colors.black;
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'good':
      case 'normal':
        return 'Normal';
      case 'bagus':
        return 'Bagus';
      case 'low':
        return 'Rendah';
      case 'tinggi':
        return 'Tinggi';
      default:
        return '-';
    }
  };

  const handleDetail = () => {
    router.push({
      pathname: '/(assessment)/detail',
      params: { id: id },
    });
  };

  return (
    <View style={styles.container}>
      {/* Timeline line */}
      <View style={styles.line} />
      <View style={styles.dot} />

      <TouchableOpacity style={styles.card} onPress={() => handleDetail()}>
        <View style={styles.rowBetween}>
          <Text style={styles.date}>{date}</Text>
          {onDelete && (
            <TouchableOpacity
              style={[styles.deleteBtn, isDeleting && styles.disabledBtn]}
              onPress={onDelete}
              disabled={isDeleting}
              accessibilityRole="button"
              accessibilityLabel={`Hapus data pemeriksaan pada ${date}`}>
              {isDeleting ? (
                <ActivityIndicator size="small" color={Colors.red} />
              ) : (
                <Icon name="trash" size={16} color={Colors.red} />
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Header Row */}
        <View style={styles.rowBetween}>
          <Text style={styles.title}>{title}</Text>
          {photo ? (
            <View style={styles.photoBadge}>
              <Icon name="camera" size={12} color={Colors.black} />
              <Text style={styles.photoText}>Ada foto</Text>
            </View>
          ) : null}
        </View>

        {/* CD4 & Viral Load */}
        <View style={styles.rowGap}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>CD4 Count</Text>
            <Text style={styles.infoValue}>
              {cd_load || '-'} <Text style={styles.unit}>cells/mm³</Text>
            </Text>
            {/* <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: getStatusColor(cd_status),
                  borderColor: getStatusTextColor(cd_status),
                },
              ]}>
              <Text style={[styles.statusText, { color: getStatusTextColor(cd_status) }]}>
                {getStatusLabel(cd_status)}
              </Text>
            </View> */}
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Viral Load</Text>
            <Text style={styles.infoValue}>
              {viral_load}{' '}
              {viral_load !== 'TND' ? <Text style={styles.unit}>copies/mL</Text> : null}
            </Text>
            {/* <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: getStatusColor(viral_status),
                  borderColor: getStatusTextColor(viral_status),
                },
              ]}>
              <Text style={[styles.statusText, { color: getStatusTextColor(viral_status) }]}>
                {getStatusLabel(viral_status)}
              </Text>
            </View> */}
          </View>
        </View>

        {/* Resume */}
        {resume ? (
          <View style={styles.resumeBox}>
            <Icon name="comment" size={14} color={Colors.gray} />
            <Text style={styles.resumeText}>{resume}</Text>
          </View>
        ) : null}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    position: 'relative',
  },
  line: {
    position: 'absolute',
    left: 6,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.grayLight,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.red,
    marginRight: 10,
    marginTop: 28,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.grayLight,
    marginTop: 24,
  },
  date: {
    fontSize: 12,
    color: Colors.gray,
    marginBottom: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.black,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.redOpacity,
    borderColor: Colors.red,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  photoText: {
    fontSize: 12,
    color: Colors.red,
    marginLeft: 4,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  infoBox: {
    flex: 1,
    backgroundColor: '#EEE',
    borderRadius: 8,
    padding: 8,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.gray,
  },
  infoValue: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.black,
  },
  unit: {
    fontSize: 10,
    color: Colors.gray,
  },
  statusBadge: {
    marginTop: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    color: Colors.black,
  },
  resumeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  resumeText: {
    fontSize: 13,
    color: Colors.gray,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  deleteBtn: {
    marginLeft: 10,
    padding: 6,
    borderRadius: 999,
    backgroundColor: Colors.redOpacity,
  },
});

export default MilestoneCheckup;
