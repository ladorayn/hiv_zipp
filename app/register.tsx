import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constant/colors';
import { GlobalStyles, LoginStyles } from '@/constant/styles';
import { Button } from '@/components/Button';
import { useAuth, useRegister } from '@/hooks/use-auth';
import { getErrorMessage } from '@/lib/error-handler';
import { Icon } from '@/components/Icons';
import { Checkbox } from '@/components/Checkbox';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [securePassword, setSecurePassword] = useState(true);
  const [secureConfirmation, setSecureConfirmation] = useState(true);
  const [isAgreementChecked, setIsAgreementChecked] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { isAuthenticated, isLoading } = useAuth();
  const registerMutation = useRegister();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading]);

  const handleSubmit = () => {
    setErrorMessage(null);

    if (!name || !email || !password || !passwordConfirmation) {
      setErrorMessage('Seluruh field wajib diisi.');
      return;
    }

    if (password !== passwordConfirmation) {
      setErrorMessage('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    if (!isAgreementChecked) {
      setErrorMessage('Silakan setujui syarat & ketentuan terlebih dahulu.');
      return;
    }

    registerMutation.mutate(
      {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      },
      {
        onError: (error) => {
          setErrorMessage(getErrorMessage(error));
        },
      }
    );
  };

  const handleBackToLogin = () => {
    router.back();
  };

  const isSubmitting = registerMutation.isPending;

  return (
    <SafeAreaView style={GlobalStyles.container}>
      <StatusBar style="dark" translucent />
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}>
        <View style={GlobalStyles.header}>
          <View style={LoginStyles.formContent}>
            <View style={LoginStyles.formContentCard}>
              <Text style={[GlobalStyles.fontTitle, { textAlign: 'center', marginBottom: 5 }]}>
                Daftar
              </Text>
              <Text
                style={[
                  { fontSize: 15, color: Colors.gray, textAlign: 'center', marginBottom: 16 },
                ]}>
                Lengkapi data diri Anda untuk membuat akun baru
              </Text>

              {errorMessage && (
                <View style={{ backgroundColor: Colors.redLight, padding: 12, borderRadius: 12 }}>
                  <Text style={{ color: Colors.red, textAlign: 'center', fontWeight: '600' }}>
                    {errorMessage}
                  </Text>
                </View>
              )}

              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Nama Lengkap</Text>
                  <TextInput
                    placeholder="Masukan nama lengkap"
                    style={GlobalStyles.textInput}
                    value={name}
                    onChangeText={setName}
                  />
                </View>
              </View>

              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Email</Text>
                  <TextInput
                    placeholder="Masukan email"
                    style={GlobalStyles.textInput}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>

              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Kata Sandi</Text>
                  <TextInput
                    placeholder="Masukan kata sandi"
                    style={[GlobalStyles.textInput, { paddingRight: 40 }]}
                    secureTextEntry={securePassword}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setSecurePassword((prev) => !prev)}
                    style={GlobalStyles.formIcon}>
                    <Icon
                      name={securePassword ? 'eye-slash' : ('eye' as const)}
                      size={22}
                      color="#888"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Konfirmasi Kata Sandi</Text>
                  <TextInput
                    placeholder="Ulangi kata sandi"
                    style={[GlobalStyles.textInput, { paddingRight: 40 }]}
                    secureTextEntry={secureConfirmation}
                    value={passwordConfirmation}
                    onChangeText={setPasswordConfirmation}
                  />
                  <TouchableOpacity
                    onPress={() => setSecureConfirmation((prev) => !prev)}
                    style={GlobalStyles.formIcon}>
                    <Icon
                      name={secureConfirmation ? 'eye-slash' : ('eye' as const)}
                      size={22}
                      color="#888"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 10 }}>
                <Checkbox value={isAgreementChecked} onValueChange={setIsAgreementChecked} />
                <View style={{ width: '80%' }}>
                  <Text style={{ color: '#444', fontSize: 14 }}>
                    {'Saya setuju dengan '}
                    <Text style={{ color: Colors.red, fontWeight: 'bold' }}>
                      Syarat & Ketentuan
                    </Text>
                    {' dan '}
                  </Text>
                  <Text style={{ color: Colors.red, fontWeight: 'bold' }}>Kebijakan Privasi</Text>
                </View>
              </View>

              <Button
                title={isSubmitting ? 'Membuat Akun...' : 'Daftar'}
                variant="primary"
                onPress={handleSubmit}
                disabled={isSubmitting}
              />

              <View style={[GlobalStyles.flexRow, GlobalStyles.flexCenter]}>
                <Text style={[GlobalStyles.formLabel, { textAlign: 'center', marginVertical: 15 }]}>
                  Sudah punya akun?
                </Text>
                <TouchableOpacity onPress={handleBackToLogin}>
                  <Text style={[GlobalStyles.fontBold, { fontSize: 16, color: Colors.red }]}>
                    Masuk sekarang
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>

      {(isLoading || isSubmitting) && (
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
