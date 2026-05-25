import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';

type Props = {
  title: string;
  value: string;
  unit?: string;
  statusLabel: string;
  description?: string;
  stableText?: string;
  targetText?: string;
  statusColor?: string;
  leftBorderColor?: string;
  trend?: 'up' | 'down'; // opsional untuk panah hijau/merah
};

const CardAssessment: React.FC<Props> = ({
  title,
  value,
  unit,
  statusLabel,
  description,
  stableText,
  targetText,
  statusColor = '#D1FADF', // default hijau muda
  leftBorderColor = '#F04438', // default merah di kiri
  trend,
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

  return (
    <View style={[styles.card, { borderLeftColor: leftBorderColor }]}>
      <Text style={styles.title}>{title}</Text>

      {/* Nilai utama */}
      <View style={styles.valueRow}>
        <Text style={styles.value}>{value}</Text>
        {unit && <Text style={styles.unit}>{unit}</Text>}
      </View>

      {/* Status badge */}
      {/* <View
        style={[
          styles.statusBadge,
          {
            backgroundColor: getStatusColor(statusLabel),
            borderColor: getStatusTextColor(statusLabel),
          },
        ]}>
        <Text style={[styles.statusText, { color: getStatusTextColor(statusLabel) }]}>
          {getStatusLabel(statusLabel)}
        </Text>
      </View> */}

      {/* Stable / trend */}
      {/* {stableText && (
        <View style={styles.trendRow}>
          {trend && (
            <Icon
              name={trend === 'up' ? 'arrow-up' : 'arrow-down'}
              size={14}
              color={trend === 'up' ? '#16A34A' : '#DC2626'}
            />
          )}
          <Text
            style={[
              styles.trendText,
              { color: trend === 'up' ? '#16A34A' : trend === 'down' ? '#DC2626' : '#374151' },
            ]}>
            {stableText}
          </Text>
        </View>
      )} */}

      {/* Target */}
      {/* {targetText && <Text style={styles.target}>{targetText}</Text>} */}

      {/* Deskripsi */}
      {/* <Text style={styles.desc}>{description}</Text> */}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },
  unit: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  trendText: {
    fontSize: 13,
    marginLeft: 5,
  },
  target: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  desc: {
    fontSize: 13,
    color: '#374151',
    marginTop: 10,
    lineHeight: 18,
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
});

export default CardAssessment;
