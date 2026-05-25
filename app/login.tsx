import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { ActivityIndicator, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Icon } from '@/components/Icons';
import { Colors } from '@/constant/colors';
import { GlobalStyles, LoginStyles } from '@/constant/styles';
import { Button } from '@/components/Button';
import { StatusBar } from 'expo-status-bar';
import { useAuth, useLogin } from '@/hooks/use-auth';
import { getErrorMessage } from '@/lib/error-handler';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secure, setSecure] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { isAuthenticated, isLoading } = useAuth();
  const loginMutation = useLogin();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading]);

  const handleSubmit = () => {
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage('Email dan kata sandi wajib diisi.');
      return;
    }

    loginMutation.mutate(
      { email, password },
      {
        onError: (error) => {
          setErrorMessage(getErrorMessage(error));
        },
      }
    );
  };

  const handleRegister = () => {
    router.push('/register');
  };

  const handleForgotPassword = () => {
    router.push('/forgot-password');
  };

  const isSubmitting = loginMutation.isPending;
  const buttonLabel = isSubmitting ? 'Sedang Masuk...' : 'Masuk';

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
              <Text style={[GlobalStyles.fontTitle, { textAlign: 'center', marginBottom: 5 }]}>
                Selamat Datang
              </Text>
              <Text
                style={[
                  { fontSize: 15, color: Colors.gray, textAlign: 'center', marginBottom: 16 },
                ]}>
                Masuk ke akun Anda untuk melanjutkan
              </Text>

              {errorMessage && (
                <View style={{ backgroundColor: Colors.redLight, padding: 12, borderRadius: 12 }}>
                  <Text
                    style={{ color: Colors.redOpacity, textAlign: 'center', fontWeight: '600' }}>
                    {errorMessage}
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
                    onChangeText={setEmail}
                  />
                </View>
              </View>

              <View style={GlobalStyles.formControl}>
                <View style={GlobalStyles.formField}>
                  <Text style={GlobalStyles.formLabel}>Kata Sandi</Text>

                  <TextInput
                    placeholder="Masukan kata sandi"
                    style={[GlobalStyles.textInput, { paddingRight: 40 }]}
                    secureTextEntry={secure}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setSecure(!secure)}
                    style={GlobalStyles.formIcon}>
                    <Icon name={secure ? 'eye-slash' : ('eye' as any)} size={22} color="#888" />
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={[
                  GlobalStyles.flexRow,
                  { justifyContent: 'flex-end', marginBottom: 16, marginTop: 10 },
                ]}>
                <TouchableOpacity onPress={handleForgotPassword}>
                  <Text style={[GlobalStyles.fontBold, { fontSize: 16, color: Colors.red }]}>
                    Lupa Password
                  </Text>
                </TouchableOpacity>
              </View>

              <Button
                title={buttonLabel}
                variant="primary"
                onPress={handleSubmit}
                disabled={isSubmitting}
              />
              {/* <Text style={[GlobalStyles.formLabel, { textAlign: 'center', marginVertical: 15 }]}>
                atau
                </Text>
                <Button icon="google" title="Masuk dengan Google" variant="link" /> */}

              <View style={[GlobalStyles.flexRow, GlobalStyles.flexCenter]}>
                <Text style={[GlobalStyles.formLabel, { textAlign: 'center', marginVertical: 15 }]}>
                  Belum Punya Akun?
                </Text>
                <TouchableOpacity onPress={handleRegister}>
                  <Text style={[GlobalStyles.fontBold, { fontSize: 16, color: Colors.red }]}>
                    Daftar di sini
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>

      {isLoading && (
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
