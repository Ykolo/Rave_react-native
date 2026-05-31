import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TabBar, TabView } from 'react-native-tab-view';
import { Asset } from 'expo-asset';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { useDispatch, useSelector } from 'react-redux';

import { colors } from '../theme';
import PlayPauseButton from '../components/PlayPauseButton';
import {
  selectBaseUrl,
  setModels,
  setSelectedModel,
} from '../store/serverSlice';
import {
  downloadResult,
  fetchModels,
  selectModel,
  uploadClip,
} from '../api/raveApi';

function notify(message) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.LONG);
  } else {
    Alert.alert('RAVE', message);
  }
}

function SourceRow({ title, subtitle, icon, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.sourceRow, active && styles.sourceRowActive]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons name={icon} size={22} color={active ? colors.primary : colors.textMuted} />
      <View style={styles.sourceTexts}>
        <Text style={styles.sourceTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.sourceSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {active ? (
        <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
      ) : null}
    </TouchableOpacity>
  );
}

export default function RaveScreen() {
  const dispatch = useDispatch();
  const layout = useWindowDimensions();

  const baseUrl = useSelector(selectBaseUrl);
  const connected = useSelector((state) => state.server.connected);
  const models = useSelector((state) => state.server.models);
  const selectedModel = useSelector((state) => state.server.selectedModel);
  const recordings = useSelector((state) => state.recordings.items);

  const [defaultUri, setDefaultUri] = useState(null);
  const [source, setSource] = useState(null);
  const [transformedUri, setTransformedUri] = useState(null);
  const [processing, setProcessing] = useState(false);

  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: 'default', title: 'Défaut' },
    { key: 'records', title: 'Enregistrements' },
    { key: 'files', title: 'Fichiers' },
  ]);

  useEffect(() => {
    (async () => {
      const asset = Asset.fromModule(require('../../assets/default.wav'));
      await asset.downloadAsync();
      setDefaultUri(asset.localUri || asset.uri);
    })();
  }, []);

  useEffect(() => {
    if (!baseUrl || !connected) return;
    (async () => {
      try {
        const data = await fetchModels(baseUrl);
        const list = Array.isArray(data)
          ? data
          : data.models || Object.keys(data);
        dispatch(setModels(list));
      } catch (error) {
        notify(`Modèles indisponibles : ${error.message}`);
      }
    })();
  }, [baseUrl, connected]);

  const pickSource = (next) => {
    setSource(next);
    setTransformedUri(null);
  };

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'audio/*',
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const file = result.assets[0];
    pickSource({ uri: file.uri, name: file.name });
  };

  const chooseModel = async (name) => {
    try {
      await selectModel(baseUrl, name);
      dispatch(setSelectedModel(name));
      notify(`Modèle « ${name} » sélectionné.`);
    } catch (error) {
      notify(`Erreur : ${error.message}`);
    }
  };

  const handleSend = async () => {
    if (!baseUrl || !connected) {
      notify("Connecte-toi au serveur depuis l'onglet Home.");
      return;
    }
    if (!source) {
      notify('Choisis un clip audio à transformer.');
      return;
    }
    setProcessing(true);
    setTransformedUri(null);
    try {
      await uploadClip(baseUrl, source.uri);
      const destination = `${FileSystem.documentDirectory}transformed_${Date.now()}.wav`;
      const uri = await downloadResult(baseUrl, destination);
      setTransformedUri(uri);
      notify('Transformation terminée.');
    } catch (error) {
      notify(`Échec : ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const renderScene = ({ route }) => {
    if (route.key === 'default') {
      return (
        <View style={styles.scene}>
          <SourceRow
            title="Son de démonstration"
            subtitle="Inclus dans l'application"
            icon="sparkles-outline"
            active={source?.uri === defaultUri && defaultUri != null}
            onPress={() =>
              defaultUri && pickSource({ uri: defaultUri, name: 'Démo' })
            }
          />
        </View>
      );
    }
    if (route.key === 'records') {
      return (
        <FlatList
          style={styles.scene}
          data={recordings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.sceneList}
          renderItem={({ item }) => (
            <SourceRow
              title={item.name}
              icon="musical-note"
              active={source?.uri === item.uri}
              onPress={() => pickSource({ uri: item.uri, name: item.name })}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>Aucun enregistrement.</Text>
          }
        />
      );
    }
    return (
      <View style={styles.scene}>
        <TouchableOpacity style={styles.pickButton} onPress={pickFile}>
          <Ionicons name="folder-open-outline" size={22} color={colors.text} />
          <Text style={styles.pickButtonText}>Choisir un fichier</Text>
        </TouchableOpacity>
        {source && source.name && source.uri !== defaultUri ? (
          <SourceRow
            title={source.name}
            icon="document-outline"
            active
            onPress={() => {}}
          />
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabHost}>
        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          onIndexChange={setIndex}
          initialLayout={{ width: layout.width }}
          renderTabBar={(props) => (
            <TabBar
              {...props}
              style={styles.tabBar}
              indicatorStyle={styles.tabIndicator}
              activeColor={colors.text}
              inactiveColor={colors.textMuted}
              scrollEnabled
              tabStyle={styles.tabItem}
            />
          )}
        />
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelLabel}>Clip sélectionné</Text>
        <Text style={styles.selectedName} numberOfLines={1}>
          {source ? source.name : 'Aucun'}
        </Text>

        <Text style={styles.panelLabel}>Modèle</Text>
        <FlatList
          horizontal
          data={models}
          keyExtractor={(item) => String(item)}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modelList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.modelChip,
                selectedModel === item && styles.modelChipActive,
              ]}
              onPress={() => chooseModel(item)}
            >
              <Text
                style={[
                  styles.modelChipText,
                  selectedModel === item && styles.modelChipTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {connected ? 'Aucun modèle.' : 'Connecte-toi au serveur.'}
            </Text>
          }
        />

        <TouchableOpacity
          style={[styles.sendButton, processing && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={processing}
          activeOpacity={0.85}
        >
          {processing ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <>
              <Ionicons name="send" size={20} color={colors.text} />
              <Text style={styles.sendButtonText}>Envoyer au serveur</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.playRow}>
          <View style={styles.playCol}>
            <Text style={styles.playLabel}>Original</Text>
            <PlayPauseButton uri={source?.uri} label="Lire" />
          </View>
          <View style={styles.playCol}>
            <Text style={styles.playLabel}>Transformé</Text>
            <PlayPauseButton
              uri={transformedUri}
              label="Lire"
              color={colors.success}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabHost: {
    height: 240,
  },
  tabBar: {
    backgroundColor: colors.surface,
  },
  tabIndicator: {
    backgroundColor: colors.primary,
    height: 3,
  },
  tabItem: {
    width: 'auto',
    paddingHorizontal: 18,
  },
  scene: {
    flex: 1,
    padding: 16,
  },
  sceneList: {
    padding: 16,
    gap: 10,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  sourceRowActive: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceLight,
  },
  sourceTexts: {
    flex: 1,
  },
  sourceTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  sourceSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 14,
  },
  pickButtonText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 15,
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginVertical: 16,
  },
  panel: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: 20,
  },
  panelLabel: {
    color: colors.textMuted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 6,
  },
  selectedName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  modelList: {
    gap: 8,
    paddingVertical: 4,
  },
  modelChip: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modelChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modelChipText: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  modelChipTextActive: {
    color: colors.text,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
  sendButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  playRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 20,
  },
  playCol: {
    flex: 1,
    gap: 8,
  },
  playLabel: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
});
