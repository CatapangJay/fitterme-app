/**
 * Audio Module Loader
 * Dynamically loads expo-av to prevent app crashes when not installed
 */

let audioModule: any = null;

export function getAudioModule() {
  if (audioModule === null) {
    try {
      audioModule = require('expo-av');
    } catch {
      audioModule = false;
      console.log('expo-av not installed. Run: npx expo install expo-av');
    }
  }
  return audioModule || null;
}

export function isAudioAvailable(): boolean {
  return getAudioModule() !== null;
}
