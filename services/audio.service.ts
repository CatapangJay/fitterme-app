/**
 * Audio Service
 * Manages sound effects and audio playback throughout the app
 * 
 * NOTE: Requires 'expo-av' package to be installed
 * Install with: npx expo install expo-av
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAudioModule, isAudioAvailable } from './audio-loader';

export type SoundType =
  // Workout Events
  | 'workoutComplete'
  | 'setComplete'
  | 'beatRecord'
  | 'workoutStart'
  // Rest Timer
  | 'restTimerComplete'
  | 'restTimerWarning'
  // Navigation & UI
  | 'buttonTap'
  | 'modalOpen'
  | 'modalClose'
  | 'tabSwitch'
  | 'success'
  | 'error';

interface SoundConfig {
  file: any; // require() result
  volume?: number;
}

interface AudioSettings {
  enabled: boolean;
  masterVolume: number;
  workoutSoundsEnabled: boolean;
  restTimerSoundsEnabled: boolean;
  uiSoundsEnabled: boolean;
}

const AUDIO_SETTINGS_KEY = '@fitterme:audio_settings';

const DEFAULT_SETTINGS: AudioSettings = {
  enabled: true,
  masterVolume: 0.7,
  workoutSoundsEnabled: true,
  restTimerSoundsEnabled: true,
  uiSoundsEnabled: false, // UI sounds off by default
};

/**
 * Sound file mappings
 * Note: Sound files are optional - the app will work without them
 * Add actual MP3 files to assets/sounds/ directory to enable sounds
 */
const SOUND_FILES: Record<SoundType, SoundConfig> = {
  // Workout Events
  workoutComplete: {
    file: null as any, // TODO: Add assets/sounds/tada.mp3
    volume: 1.0,
  },
  setComplete: {
    file: null as any, // TODO: Add assets/sounds/set-complete.mp3
    volume: 0.5,
  },
  beatRecord: {
    file: null as any, // TODO: Add assets/sounds/achievement.mp3
    volume: 0.8,
  },
  workoutStart: {
    file: null as any, // TODO: Add assets/sounds/start.mp3
    volume: 0.6,
  },
  // Rest Timer
  restTimerComplete: {
    file: null as any, // TODO: Add assets/sounds/bell.mp3
    volume: 0.7,
  },
  restTimerWarning: {
    file: null as any, // TODO: Add assets/sounds/tick.mp3
    volume: 0.4,
  },
  // Navigation & UI
  buttonTap: {
    file: null as any, // TODO: Add assets/sounds/tap.mp3
    volume: 0.3,
  },
  modalOpen: {
    file: null as any, // TODO: Add assets/sounds/modal-open.mp3
    volume: 0.4,
  },
  modalClose: {
    file: null as any, // TODO: Add assets/sounds/modal-close.mp3
    volume: 0.4,
  },
  tabSwitch: {
    file: null as any, // TODO: Add assets/sounds/tab.mp3
    volume: 0.3,
  },
  success: {
    file: null as any, // TODO: Add assets/sounds/success.mp3
    volume: 0.6,
  },
  error: {
    file: null as any, // TODO: Add assets/sounds/error.mp3
    volume: 0.6,
  },
};

export class AudioService {
  private static instance: AudioService;
  private sounds: Map<SoundType, any> = new Map();
  private settings: AudioSettings = DEFAULT_SETTINGS;
  private initialized = false;

  private constructor() {}

  static getInstance(): AudioService {
    if (!AudioService.instance) {
      AudioService.instance = new AudioService();
    }
    return AudioService.instance;
  }

  /**
   * Initialize audio system
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    // Check if expo-av is available
    if (!isAudioAvailable()) {
      console.log('AudioService: expo-av not available. Install with: npx expo install expo-av');
      return;
    }

    try {
      const audioModule = getAudioModule();
      const Audio = audioModule.Audio;

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      // Load settings
      await this.loadSettings();

      // Preload sounds
      await this.preloadSounds();

      this.initialized = true;
      console.log('AudioService initialized');
    } catch (error) {
      console.error('AudioService.initialize error:', error);
    }
  }

  /**
   * Preload all sound files
   */
  private async preloadSounds(): Promise<void> {
    if (!isAudioAvailable()) return;

    const audioModule = getAudioModule();
    const Audio = audioModule.Audio;
    const loadPromises: Promise<void>[] = [];

    for (const [soundType, config] of Object.entries(SOUND_FILES)) {
      // Skip if no sound file is configured
      if (!config.file) continue;

      loadPromises.push(
        (async () => {
          try {
            const { sound } = await Audio.Sound.createAsync(
              config.file,
              { shouldPlay: false },
              this.onPlaybackStatusUpdate
            );
            this.sounds.set(soundType as SoundType, sound);
          } catch {
            console.log(`Sound file not available: ${soundType}`);
          }
        })()
      );
    }

    await Promise.all(loadPromises);
    console.log(`AudioService: Loaded ${this.sounds.size} sound(s)`);
  }

  /**
   * Playback status update callback
   */
  private onPlaybackStatusUpdate = (status: any) => {
    if (status?.isLoaded && status?.didJustFinish) {
      // Reset sound to beginning after playing
      status.positionMillis = 0;
    }
  };

  /**
   * Play a sound
   */
  async play(soundType: SoundType): Promise<void> {
    if (!isAudioAvailable()) {
      // expo-av not available, silently skip
      return;
    }

    if (!this.initialized) {
      await this.initialize();
    }

    // Check if sounds are enabled
    if (!this.settings.enabled) return;

    // Check category-specific settings
    const isWorkoutSound = ['workoutComplete', 'setComplete', 'beatRecord', 'workoutStart'].includes(soundType);
    const isRestTimerSound = ['restTimerComplete', 'restTimerWarning'].includes(soundType);
    const isUISound = ['buttonTap', 'modalOpen', 'modalClose', 'tabSwitch', 'success', 'error'].includes(soundType);

    if (isWorkoutSound && !this.settings.workoutSoundsEnabled) return;
    if (isRestTimerSound && !this.settings.restTimerSoundsEnabled) return;
    if (isUISound && !this.settings.uiSoundsEnabled) return;

    try {
      const sound = this.sounds.get(soundType);
      if (!sound) {
        console.warn(`Sound not loaded: ${soundType}`);
        return;
      }

      // Get sound-specific volume
      const config = SOUND_FILES[soundType];
      const volume = (config.volume || 1.0) * this.settings.masterVolume;

      // Set volume and replay
      await sound.setVolumeAsync(volume);
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } catch (error) {
      console.error(`AudioService.play error (${soundType}):`, error);
    }
  }

  /**
   * Stop all sounds
   */
  async stopAll(): Promise<void> {
    const stopPromises: Promise<void>[] = [];

    for (const sound of this.sounds.values()) {
      stopPromises.push(
        sound.stopAsync().catch((error: any) => {
          console.error('Failed to stop sound:', error);
        })
      );
    }

    await Promise.all(stopPromises);
  }

  /**
   * Load audio settings
   */
  private async loadSettings(): Promise<void> {
    try {
      const settingsJson = await AsyncStorage.getItem(AUDIO_SETTINGS_KEY);
      if (settingsJson) {
        this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(settingsJson) };
      }
    } catch (error) {
      console.error('AudioService.loadSettings error:', error);
    }
  }

  /**
   * Save audio settings
   */
  async saveSettings(settings: Partial<AudioSettings>): Promise<void> {
    try {
      this.settings = { ...this.settings, ...settings };
      await AsyncStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(this.settings));
    } catch (error) {
      console.error('AudioService.saveSettings error:', error);
      throw new Error('Failed to save audio settings');
    }
  }

  /**
   * Get current settings
   */
  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  /**
   * Set master volume (0.0 to 1.0)
   */
  async setMasterVolume(volume: number): Promise<void> {
    const clampedVolume = Math.min(Math.max(volume, 0), 1);
    await this.saveSettings({ masterVolume: clampedVolume });
  }

  /**
   * Toggle sounds on/off
   */
  async toggleEnabled(): Promise<void> {
    await this.saveSettings({ enabled: !this.settings.enabled });
  }

  /**
   * Toggle workout sounds
   */
  async toggleWorkoutSounds(): Promise<void> {
    await this.saveSettings({ workoutSoundsEnabled: !this.settings.workoutSoundsEnabled });
  }

  /**
   * Toggle rest timer sounds
   */
  async toggleRestTimerSounds(): Promise<void> {
    await this.saveSettings({ restTimerSoundsEnabled: !this.settings.restTimerSoundsEnabled });
  }

  /**
   * Toggle UI sounds
   */
  async toggleUISounds(): Promise<void> {
    await this.saveSettings({ uiSoundsEnabled: !this.settings.uiSoundsEnabled });
  }

  /**
   * Cleanup and unload sounds
   */
  async cleanup(): Promise<void> {
    const unloadPromises: Promise<void>[] = [];

    for (const sound of this.sounds.values()) {
      unloadPromises.push(
        sound.unloadAsync().catch((error: any) => {
          console.error('Failed to unload sound:', error);
        })
      );
    }

    await Promise.all(unloadPromises);
    this.sounds.clear();
    this.initialized = false;
  }
}

// Export singleton instance
export const audioService = AudioService.getInstance();
