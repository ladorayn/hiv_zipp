import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { ActivityIndicator, Image, Modal, Text, TextInput, View } from 'react-native';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import { GlobalStyles, LoginStyles } from '@/constant/styles';
import { Button } from '@/components/Button';
import { StatusBar } from 'expo-status-bar';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/api/auth';
import { getErrorMessage } from '@/lib/error-handler';

export default function Login() {
  const [confirm, setConfirm] = useState(false);
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const forgotPasswordMutation = useMutation({
    mutationFn: authApi.forgotPassword,
  });

  const isSubmitting = forgotPasswordMutation.isPending;

  const validateEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

  const handleOpenConfirm = () => {
    if (isSubmitting) return;

    const trimmedEmail = email.trim();

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!trimmedEmail) {
      setErrorMessage('Email wajib diisi.');
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setErrorMessage('Format email tidak valid.');
      return;
    }

    setConfirm(true);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const trimmedEmail = email.trim();

    setConfirm(false);
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!trimmedEmail) {
      setErrorMessage('Email wajib diisi.');
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setErrorMessage('Format email tidak valid.');
      return;
    }

    try {
      const response = await forgotPasswordMutation.mutateAsync({ email: trimmedEmail });
      const message = response.message || 'Kata sandi baru telah dikirim ke email Anda.';
      setSuccessMessage(message);
      setEmail('');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  };

  const buttonLabel = isSubmitting ? 'Mengirim...' : 'Kirim';

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}>
        <View style={GlobalStyles.header}>
          <View style={[{ paddingVertical: 12 }]}>
            <View style={[GlobalStyles.flexCenter, GlobalStyles.flexRow]}>
              <Image
                source={require('../assets/icon.png')}
                style={{ width: 80, height: 80, borderRadius: 12 }}
              />
            </View>
            <Text style={LoginStyles.brand}>HIVive</Text>
            <Text style={LoginStyles.brandDesc}>Aplikasi Pendamping Hidup Sehat</Text>
          </View>

          <View style={LoginStyles.formContent}>
            <View style={LoginStyles.formContentCard}>
              <View style={[GlobalStyles.flexCenter, GlobalStyles.flexRow]}>
                <Image
                  source={require('../assets/icon.png')}
                  style={{ width: 50, height: 50, borderRadius: 12 }}
                />
              </View>
              <Text style={[GlobalStyles.fontTitle, { textAlign: 'center', marginBottom: 5 }]}>
                Lupa Password ?
              </Text>
              <Text
                style={[
                  { fontSize: 15, color: Colors.gray, textAlign: 'center', marginBottom: 16 },
                ]}>
                Masukkan email kamu untuk melanjutkan
              </Text>

              {errorMessage && (
                <View
                  style={{
                    backgroundColor: Colors.redOpacity,
                    padding: 12,
                    borderRadius: 12,
                    marginBottom: 12,
                  }}>
                  <Text style={{ color: Colors.red, textAlign: 'center', fontWeight: '600' }}>
                    {errorMessage}
                  </Text>
                </View>
              )}

              {successMessage && (
                <View
                  style={{
                    backgroundColor: Colors.greenLight,
                    padding: 12,
                    borderRadius: 12,
                    marginBottom: 12,
                  }}>
                  <Text style={{ color: Colors.greenDark, textAlign: 'center', fontWeight: '600' }}>
                    {successMessage}
                  </Text>
                </View>
              )}

              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Email</Text>

                  <TextInput
                    placeholder="Masukan email"
                    style={GlobalStyles.textInput}
                    value={email}
                    onChangeText={(e) => setEmail(e)}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>
              <Button
                title={buttonLabel}
                variant="primary"
                onPress={handleOpenConfirm}
                disabled={isSubmitting}
              />
            </View>

            <Modal
              animationType="slide"
              transparent={true}
              visible={confirm}
              onRequestClose={() => setConfirm(false)}>
              <View style={GlobalStyles.modalOverlay}>
                <View style={GlobalStyles.modalContent}>
                  <Icon name="exclamation-triangle" color={Colors.red} size={80} />
                  <Text style={[GlobalStyles.modalTitle, { marginTop: 20 }]}>Reset Password</Text>
                  <Text style={GlobalStyles.modalText}>Anda yakin ingin melakukan aksi ini?</Text>

                  <View style={[GlobalStyles.flexRow, GlobalStyles.flexBetween, { marginTop: 20 }]}>
                    <Button
                      title="Batalkan"
                      style={{ width: '45%' }}
                      variant="link"
                      onPress={() => setConfirm(false)}
                    />
                    <Button
                      title={isSubmitting ? 'Memproses...' : 'Lanjut'}
                      style={{ width: '45%' }}
                      variant="danger"
                      onPress={handleSubmit}
                      disabled={isSubmitting}
                    />
                  </View>
                </View>
              </View>
            </Modal>
          </View>
        </View>
      </KeyboardAwareScrollView>

      {isSubmitting && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'rgba(255,255,255,0.6)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <ActivityIndicator size="large" color={Colors.red} />
        </View>
      )}
    </SafeAreaView>
  );
}
