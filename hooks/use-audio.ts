/**
 * Audio Hooks
 * React hooks for playing sounds in components
 */

import { useCallback } from 'react';
import { audioService, SoundType } from '../services/audio.service';

/**
 * Hook to play sounds
 */
export function useAudio() {
  const playSound = useCallback(async (soundType: SoundType) => {
    await audioService.play(soundType);
  }, []);

  return {
    playSound,
    audioService,
  };
}

/**
 * Hook for workout sounds
 */
export function useWorkoutAudio() {
  const { playSound } = useAudio();

  return {
    playWorkoutComplete: () => playSound('workoutComplete'),
    playSetComplete: () => playSound('setComplete'),
    playBeatRecord: () => playSound('beatRecord'),
    playWorkoutStart: () => playSound('workoutStart'),
  };
}

/**
 * Hook for rest timer sounds
 */
export function useRestTimerAudio() {
  const { playSound } = useAudio();

  return {
    playRestComplete: () => playSound('restTimerComplete'),
    playRestWarning: () => playSound('restTimerWarning'),
  };
}

/**
 * Hook for UI sounds
 */
export function useUIAudio() {
  const { playSound } = useAudio();

  return {
    playButtonTap: () => playSound('buttonTap'),
    playModalOpen: () => playSound('modalOpen'),
    playModalClose: () => playSound('modalClose'),
    playTabSwitch: () => playSound('tabSwitch'),
    playSuccess: () => playSound('success'),
    playError: () => playSound('error'),
  };
}
