import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';

import { colors } from '../theme';
import {
  selectBaseUrl,
  setConnected,
  setIp,
  setPort,
} from '../store/serverSlice';
import { testConnection } from '../api/raveApi';

function notify(message) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.LONG);
  } else {
    Alert.alert('RAVE', message);
  }
}

export default function HomeScreen() {
  const dispatch = useDispatch();
  const ip = useSelector((state) => state.server.ip);
  const port = useSelector((state) => state.server.port);
  const connected = useSelector((state) => state.server.connected);
  const baseUrl = useSelector(selectBaseUrl);

  const [loading, setLoading] = useState(false);

  const handleTest = async () => {
    if (!baseUrl) {
      notify('Renseigne une adresse IP et un port.');
      return;
    }
    setLoading(true);
    try {
      const message = await testConnection(baseUrl);
      dispatch(setConnected(true));
      notify(message || 'Connexion réussie.');
    } catch (error) {
      dispatch(setConnected(false));
      notify(`Échec de la connexion : ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Ionicons name="server-outline" size={64} color={colors.primary} />
        <Text style={styles.title}>RAVE</Text>
        <Text style={styles.subtitle}>Transfert de timbre</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Adresse IP</Text>
        <TextInput
          style={styles.input}
          value={ip}
          onChangeText={(value) => dispatch(setIp(value.trim()))}
          placeholder="192.168.1.10"
          placeholderTextColor={colors.textMuted}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>Port</Text>
        <TextInput
          style={styles.input}
          value={port}
          onChangeText={(value) => dispatch(setPort(value.trim()))}
          placeholder="8000"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleTest}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <>
              <Ionicons name="wifi-outline" size={20} color={colors.text} />
              <Text style={styles.buttonText}>Tester la connexion</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.status}>
          <Ionicons
            name={connected ? 'checkmark-circle' : 'ellipse-outline'}
            size={18}
            color={connected ? colors.success : colors.textMuted}
          />
          <Text
            style={[
              styles.statusText,
              { color: connected ? colors.success : colors.textMuted },
            ]}
          >
            {connected ? 'Connecté au serveur' : 'Non connecté'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 12,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 16,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: 6,
    marginTop: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 26,
  },
  buttonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
