# Sound Assets

This directory contains sound files used throughout the app.

## Required Sound Files

### Workout Events
- `tada.mp3` - TA-DA sound for workout completion (uplifting, celebratory)
- `set-complete.mp3` - Confirmation sound when completing a set (subtle click/beep)
- `achievement.mp3` - Sound when beating previous record (triumphant chime)
- `start.mp3` - Sound when starting a workout (energetic beep)

### Rest Timer
- `bell.mp3` - Faint bell ring when rest timer completes (soft, pleasant)
- `tick.mp3` - Warning tick for 10-second countdown (subtle)

### Navigation & UI
- `tap.mp3` - Button tap sound (very subtle)
- `modal-open.mp3` - Modal opening sound (gentle whoosh)
- `modal-close.mp3` - Modal closing sound (gentle whoosh)
- `tab.mp3` - Tab switch sound (subtle click)
- `success.mp3` - Success notification (pleasant chime)
- `error.mp3` - Error notification (gentle alert)

## Sound Guidelines

- **Duration**: Keep sounds under 1 second (preferably 200-500ms)
- **Format**: MP3 (best compatibility and file size)
- **Sample Rate**: 44.1 kHz or 48 kHz
- **Bit Rate**: 128-192 kbps
- **Volume**: Normalize to -6dB to -3dB to allow headroom
- **Tone**: Professional, not jarring or annoying
- **Silence**: Trim any leading/trailing silence

## Temporary Solution

Until actual sound files are added, the app will gracefully handle missing sounds by:
1. Catching load errors and logging them
2. Checking if sound exists before playing
3. Not blocking app functionality if sounds fail to load

## Adding New Sounds

1. Place MP3 files in this directory
2. Update `SOUND_FILES` mapping in `services/audio.service.ts`
3. Test volume levels and adjust in the config
4. Add new `SoundType` to the type definition if needed
