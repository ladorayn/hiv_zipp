import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Icon } from './Icons';
import { Colors } from '@/constant/colors';

type MedicineCardProps = {
  name: string;
  dose: string;
  time: string;
  status: 'taken' | 'pending' | 'skipped';
  markAsTaken: () => void;
  markAsSkip: () => void;
  markCancel: () => void;
  isProcessing?: boolean;
  onDelete?: () => void;
  isDeleting?: boolean;
  isTakingAction?: boolean;
  isSkippingAction?: boolean;
  isCancelingAction?: boolean;
};

const MedicineCard: React.FC<MedicineCardProps> = ({
  name,
  dose,
  time,
  status,
  markAsTaken,
  markAsSkip,
  markCancel,
  isProcessing = false,
  onDelete,
  isDeleting = false,
  isTakingAction = false,
  isSkippingAction = false,
  isCancelingAction = false,
}) => {
  const isTaken = status === 'taken';
  const isBusy = isProcessing || isDeleting || isTakingAction || isSkippingAction || isCancelingAction;

  return (
    <View style={[styles.card, isTaken ? styles.cardTaken : styles.cardPending]}>
      {/* Header Row */}
      <View>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={2}>
              {name}
            </Text>
          </View>
          <View style={styles.rowCenter}>
            <Text style={[styles.time, isTaken ? styles.timeTaken : styles.timePending]}>{time}</Text>
            {onDelete && (
              <TouchableOpacity
                style={[styles.deleteBtn, isBusy && styles.disabledBtn]}
                onPress={onDelete}
                disabled={isBusy}
                accessibilityRole="button"
                accessibilityLabel={`Hapus pengingat ${name} pada ${time}`}>
                {isDeleting ? (
                  <ActivityIndicator size="small" color={Colors.red} />
                ) : (
                  <Icon name="trash" size={16} color={Colors.red} />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
        <Text style={styles.dose}>{dose}</Text>
      </View>

      {/* Status + Buttons */}
      <View style={[styles.rowBetween, { marginTop: 12 }]}>
        {isTaken ? (
          <View style={styles.rowCenter}>
            <Icon name="check" size={18} color={Colors.greenDark} />
            <Text style={styles.takenText}>Sudah Diminum</Text>
          </View>
        ) : (
          <View style={styles.rowCenter}>
            {status === 'pending' ? (
              <Icon name="clock-o" size={18} color={Colors.orange} />
            ) : (
              <Icon name="ban" size={18} color={Colors.orange} />
            )}
            <Text style={styles.pendingText}>
              {status === 'pending' ? 'Belum Diminum' : 'Dilewati'}
            </Text>
          </View>
        )}

        <View style={styles.rowGap}>
          {isTaken ? (
            <TouchableOpacity
              style={[styles.cancelBtn, isBusy && styles.disabledBtn]}
              onPress={() => markCancel()}
              disabled={isBusy}>
              {isCancelingAction ? (
                <ActivityIndicator size="small" color={Colors.black} />
              ) : (
                <Text style={styles.cancelText}>Batalkan</Text>
              )}
            </TouchableOpacity>
          ) : (
            <>
              {status === 'skipped' ? (
                <TouchableOpacity
                  style={[styles.cancelBtn, isBusy && styles.disabledBtn]}
                  onPress={() => markCancel()}
                  disabled={isBusy}>
                  {isCancelingAction ? (
                    <ActivityIndicator size="small" color={Colors.black} />
                  ) : (
                    <Text style={styles.cancelText}>Batalkan</Text>
                  )}
                </TouchableOpacity>
              ) : (
                <>
                  <TouchableOpacity
                    style={[styles.takenBtn, isBusy && styles.disabledBtn]}
                    onPress={() => markAsTaken()}
                    disabled={isBusy}>
                    {isTakingAction ? (
                      <ActivityIndicator size="small" color={Colors.white} />
                    ) : (
                      <Text style={styles.takenBtnText}>Tandai Diminum</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.skipBtn, isBusy && styles.disabledBtn]}
                    onPress={() => markAsSkip()}
                    disabled={isBusy}>
                    {isSkippingAction ? (
                      <ActivityIndicator size="small" color={Colors.black} />
                    ) : (
                      <Text style={styles.skipText}>Skip</Text>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  cardTaken: {
    backgroundColor: Colors.greenLight,
    borderColor: Colors.greenDark,
  },
  cardPending: {
    backgroundColor: Colors.white,
    borderColor: Colors.gray,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowGap: {
    flexDirection: 'row',
    gap: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.black,
  },
  dose: {
    fontSize: 13,
    color: Colors.gray,
  },
  time: {
    fontWeight: '700',
    fontSize: 17,
  },
  timeTaken: {
    color: Colors.greenDark,
  },
  timePending: {
    color: Colors.red,
  },
  takenText: {
    color: Colors.greenDark,
    marginLeft: 6,
    fontSize: 13,
  },
  pendingText: {
    color: Colors.orange,
    marginLeft: 6,
    fontSize: 13,
  },
  cancelBtn: {
    backgroundColor: Colors.grayLight,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  cancelText: {
    fontSize: 13,
    color: Colors.black,
  },
  takenBtn: {
    backgroundColor: Colors.greenDark,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  takenBtnText: {
    fontSize: 13,
    color: Colors.white,
  },
  skipBtn: {
    backgroundColor: Colors.grayLight,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  skipText: {
    fontSize: 13,
    color: Colors.black,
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

export default MedicineCard;
