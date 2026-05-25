import { SafeAreaView } from 'react-native-safe-area-context';
import { Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { GlobalStyles, ProfileStyles } from '@/constant/styles';
import { StatusBar } from 'expo-status-bar';
import { HeaderProfile } from '@/components/HeaderProfile';
import { IconInfo } from '@/components/IconInfo';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import { router } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { useAuth, useLogout } from '@/hooks/use-auth';

export default function Profile() {
  const { user } = useAuth();
  const logoutMutation = useLogout();
  const [visible, setVisible] = useState(false);

  const handleDeleteAccount = () => {
    setVisible(false);
    router.navigate('/(tabs)');
    Alert.alert('Berhasil!', 'Request hapus akun terkirim');
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <View style={GlobalStyles.header}>
        <HeaderProfile
          name={user?.name ?? 'Pengguna'}
          email={user?.email ?? '-'}
          avatar={user?.name ?? ''}
        />
      </View>
      <ScrollView style={[GlobalStyles.content, { paddingVertical: 15 }]}>
        <TouchableOpacity style={ProfileStyles.actionButton} onPress={() => router.push('/user')}>
          <View style={ProfileStyles.actionContent}>
            <IconInfo icon="edit" size={40} backgroundColor={Colors.blue} />
            <Text style={ProfileStyles.actionText}>Edit Profile</Text>
          </View>
          <Icon name="chevron-right" color={Colors.gray} size={14} />
        </TouchableOpacity>

        <TouchableOpacity style={ProfileStyles.actionButton} onPress={() => router.push('/user')}>
          <View style={ProfileStyles.actionContent}>
            <IconInfo icon="lock" size={40} backgroundColor={Colors.orange} />
            <Text style={ProfileStyles.actionText}>Ganti PIN</Text>
          </View>
          <Icon name="chevron-right" color={Colors.gray} size={14} />
        </TouchableOpacity>

        <TouchableOpacity style={ProfileStyles.actionButton} onPress={() => setVisible(true)}>
          <View style={ProfileStyles.actionContent}>
            <IconInfo icon="trash" size={40} backgroundColor={Colors.red} />
            <Text style={ProfileStyles.actionText}>Request Hapus Akun</Text>
          </View>
          <Icon name="chevron-right" color={Colors.gray} size={14} />
        </TouchableOpacity>

        <TouchableOpacity
          style={ProfileStyles.actionButton}
          onPress={handleLogout}
          disabled={logoutMutation.isPending}>
          <View style={ProfileStyles.actionContent}>
            <IconInfo icon="arrow-right" size={40} backgroundColor={Colors.gray} />
            <Text style={ProfileStyles.actionText}>
              {logoutMutation.isPending ? 'Keluar...' : 'Keluar'}
            </Text>
          </View>
          <Icon name="chevron-right" color={Colors.gray} size={14} />
        </TouchableOpacity>

        <Modal
          animationType="slide"
          transparent={true}
          visible={visible}
          onRequestClose={() => setVisible(false)}>
          <View style={GlobalStyles.modalOverlay}>
            <View style={GlobalStyles.modalContent}>
              <Icon name="exclamation-triangle" color={Colors.red} size={80} />
              <Text style={[GlobalStyles.modalTitle, { marginTop: 20 }]}>Hapus Akun ?</Text>
              <Text style={GlobalStyles.modalText}>
                Melakukan aksi ini akan menghilangkan seluruh data anda secara permanent!
              </Text>

              <View style={[GlobalStyles.flexRow, GlobalStyles.flexBetween, { marginTop: 20 }]}>
                <Button
                  title="Batalkan"
                  style={{ width: '45%' }}
                  variant="link"
                  onPress={() => setVisible(false)}
                />
                <Button
                  title="Lanjut"
                  style={{ width: '45%' }}
                  variant="danger"
                  onPress={handleDeleteAccount}
                />
              </View>
            </View>
          </View>
        </Modal>

        <Text
          style={[
            GlobalStyles.fontBold,
            { textAlign: 'center', marginTop: 40, color: Colors.gray },
          ]}>
          HIVive v1.0.0 • © 2025
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
