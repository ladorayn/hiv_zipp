import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Alert, Platform } from 'react-native';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';

type FacilityCardProps = {
  name: string;
  distance: number | null;
  address: string;
  phone?: string;
  gmaps_url?: string;
  opening_time?: string;
  closing_time?: string;
  onClick: () => void;
};

const FacilityCard: React.FC<FacilityCardProps> = ({
  name,
  distance,
  address,
  phone,
  gmaps_url,
  opening_time,
  closing_time,
  onClick,
}) => {
  const handleCallPress = async () => {
    if (!phone) {
      Alert.alert('Nomor telepon tidak tersedia');
      return;
    }

    const telURL = `tel:${phone}`;
    Linking.openURL(telURL);
  };

  const handleDirectionPress = async () => {
    if (!gmaps_url) {
      Alert.alert('URL lokasi tidak tersedia');
      return;
    }

    const url = gmaps_url.trim();
    await Linking.openURL(url);
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '-';
    const date = new Date(iso);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={() => onClick()}>
      {/* Title + Distance */}
      <View style={{ marginBottom: 6 }}>
        <Text style={styles.name}>{name}</Text>
        <View style={styles.row}>
          <Icon name="map-marker" size={16} color={Colors.red} />
          <Text style={styles.distance}>{distance}</Text>
        </View>
      </View>

      {/* Address */}
      <Text style={styles.address}>{address}</Text>

      <View style={styles.divider} />

      {/* Bottom Row */}
      <View style={styles.bottomRow}>
        <View style={styles.row}>
          <Icon name="clock-o" size={16} color={Colors.gray} />
          <Text style={styles.opening}>
            {`${formatTime(opening_time)} - ${formatTime(closing_time)}`}
          </Text>
        </View>

        <View style={styles.rowGap}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleCallPress}>
            <Icon name="phone" size={18} color={Colors.black} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleDirectionPress}>
            <Icon name="location-arrow" size={18} color={Colors.black} />
          </TouchableOpacity>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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

export default FacilityCard;
