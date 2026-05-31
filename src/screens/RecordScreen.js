import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as FileSystem from 'expo-file-system/legacy';
import { useDispatch, useSelector } from 'react-redux';

import { colors } from '../theme';
import PlayPauseButton from '../components/PlayPauseButton';
import { addRecording, removeRecording } from '../store/recordingsSlice';

const RECORDINGS_DIR = `${FileSystem.documentDirectory}recordings/`;

async function ensureDirectory() {
  const info = await FileSystem.getInfoAsync(RECORDINGS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(RECORDINGS_DIR, { intermediates: true });
  }
}

function formatDuration(millis) {
  const total = Math.floor(millis / 1000);
  const minutes = String(Math.floor(total / 60)).padStart(2, '0');
  const seconds = String(total % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function RecordScreen() {
  const dispatch = useDispatch();
  const recordings = useSelector((state) => state.recordings.items);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const [draftUri, setDraftUri] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    (async () => {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Micro', "L'accès au micro est nécessaire pour enregistrer.");
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    })();
  }, []);

  const startRecording = async () => {
    setDraftUri(null);
    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const stopRecording = async () => {
    await recorder.stop();
    setDraftUri(recorder.uri);
  };

  const openSaveModal = () => {
    setName('');
    setModalVisible(true);
  };

  const confirmSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Nom requis', 'Donne un nom à ton enregistrement.');
      return;
    }
    await ensureDirectory();
    const extension = draftUri.split('.').pop();
    const id = `${Date.now()}`;
    const destination = `${RECORDINGS_DIR}${id}.${extension}`;
    await FileSystem.copyAsync({ from: draftUri, to: destination });
    dispatch(addRecording({ id, name: trimmed, uri: destination }));
    setModalVisible(false);
    setDraftUri(null);
  };

  const handleDelete = (item) => {
    Alert.alert('Supprimer', `Supprimer « ${item.name} » ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          await FileSystem.deleteAsync(item.uri, { idempotent: true });
          dispatch(removeRecording(item.id));
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Ionicons name="musical-note" size={20} color={colors.primary} />
      <Text style={styles.rowName} numberOfLines={1}>
        {item.name}
      </Text>
      <PlayPauseButton uri={item.uri} />
      <TouchableOpacity onPress={() => handleDelete(item)} style={styles.delete}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.recorderCard}>
        <Text style={styles.timer}>
          {formatDuration(recorderState.durationMillis || 0)}
        </Text>

        <TouchableOpacity
          style={[
            styles.recordButton,
            recorderState.isRecording && styles.recordButtonActive,
          ]}
          onPress={recorderState.isRecording ? stopRecording : startRecording}
          activeOpacity={0.85}
        >
          <Ionicons
            name={recorderState.isRecording ? 'stop' : 'mic'}
            size={36}
            color={colors.text}
          />
        </TouchableOpacity>

        <Text style={styles.hint}>
          {recorderState.isRecording
            ? 'Enregistrement en cours…'
            : 'Appuie pour enregistrer'}
        </Text>

        {draftUri && !recorderState.isRecording ? (
          <View style={styles.draftActions}>
            <PlayPauseButton uri={draftUri} label="Écouter" />
            <TouchableOpacity style={styles.saveButton} onPress={openSaveModal}>
              <Ionicons name="save-outline" size={18} color={colors.text} />
              <Text style={styles.saveButtonText}>Sauvegarder</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      <Text style={styles.sectionTitle}>Mes enregistrements</Text>
      <FlatList
        data={recordings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucun enregistrement pour le moment.</Text>
        }
      />

      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nom de l'enregistrement</Text>
            <TextInput
              style={styles.modalInput}
              value={name}
              onChangeText={setName}
              placeholder="Mon clip"
              placeholderTextColor={colors.textMuted}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={confirmSave}>
                <Text style={styles.modalConfirmText}>Sauver</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  recorderCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingVertical: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  timer: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
  },
  recordButton: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 18,
  },
  recordButtonActive: {
    backgroundColor: colors.danger,
  },
  hint: {
    color: colors.textMuted,
    fontSize: 14,
  },
  draftActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.success,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  saveButtonText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 15,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 26,
    marginBottom: 12,
  },
  list: {
    gap: 10,
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowName: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  delete: {
    padding: 4,
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 28,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
  },
  modalCancel: {
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  modalCancelText: {
    color: colors.textMuted,
    fontWeight: '600',
    fontSize: 15,
  },
  modalConfirm: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },
  modalConfirmText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 15,
  },
});
