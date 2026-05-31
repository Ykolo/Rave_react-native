import { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

import { colors } from '../theme';

// petit bouton réutilisable qui gère la lecture play/pause d'un fichier audio
export default function PlayPauseButton({ uri, label, color = colors.primary }) {
  const player = useAudioPlayer(uri ? { uri } : undefined);
  const status = useAudioPlayerStatus(player);

  // quand le son est fini on remet le curseur au début pour pouvoir le rejouer
  useEffect(() => {
    if (status.didJustFinish) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.didJustFinish]);

  const toggle = () => {
    if (status.playing) {
      player.pause();
    } else {
      // si on est à la fin on repart du début
      if (status.currentTime >= status.duration && status.duration > 0) {
        player.seekTo(0);
      }
      player.play();
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, { borderColor: color }]}
      onPress={toggle}
      activeOpacity={0.8}
      disabled={!uri}
    >
      <Ionicons
        name={status.playing ? 'pause' : 'play'}
        size={18}
        color={color}
      />
      {label ? <Text style={[styles.label, { color }]}>{label}</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});
