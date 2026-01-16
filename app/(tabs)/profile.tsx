import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useUser } from '@/context/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user, recalculateMetrics } = useUser();

  // Helper to get goal display text
  const getGoalText = (goal?: string) => {
    if (!goal) return 'Not set';
    return goal.charAt(0).toUpperCase() + goal.slice(1).replace('_', ' ');
  };

  // Helper to get body composition display text
  const getBodyCompText = (bodyComp?: string) => {
    if (!bodyComp) return 'Not set';
    return bodyComp.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  // Helper to get user initials
  const getUserInitials = () => {
    if (!user || !user.name) return 'U';
    const nameParts = user.name.split(' ');
    if (nameParts.length >= 2) {
      return `${nameParts[0].charAt(0)}${nameParts[1].charAt(0)}`.toUpperCase();
    }
    return user.name.charAt(0).toUpperCase();
  };

  // Handle recalculate
  const handleRecalculate = async () => {
    try {
      await recalculateMetrics();
      // Show success feedback
    } catch (error) {
      console.error('Failed to recalculate:', error);
    }
  };

  const SettingRow = ({ icon, label, value, onPress }: any) => (
    <Pressable 
      style={[styles.settingRow, { borderBottomColor: colors.border }]}
      onPress={onPress}
    >
      <View style={styles.settingLeft}>
        <IconSymbol name={icon} size={24} color={colors.icon} />
        <ThemedText style={styles.settingLabel}>{label}</ThemedText>
      </View>
      <View style={styles.settingRight}>
        <ThemedText style={styles.settingValue}>{value}</ThemedText>
        <IconSymbol name="chevron.right" size={20} color={colors.icon} />
      </View>
    </Pressable>
  );

  const InfoRow = ({ label, value }: any) => (
    <View style={styles.infoRow}>
      <ThemedText style={styles.infoLabel}>{label}</ThemedText>
      <ThemedText style={styles.infoValue}>{value}</ThemedText>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText type="title">Profile</ThemedText>
      </ThemedView>

      {/* User Info Card */}
      {user && (
        <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
          <View style={styles.userInfo}>
            {/* Avatar Placeholder */}
            <View style={[styles.avatar, { backgroundColor: colors.tint }]}>
              <ThemedText style={styles.avatarText}>
                {getUserInitials()}
              </ThemedText>
            </View>
            <View style={styles.userDetails}>
              <ThemedText type="subtitle">
                {user.name}
              </ThemedText>
              {user.email && (
                <ThemedText style={styles.userEmail}>{user.email}</ThemedText>
              )}
              <ThemedText style={styles.userGoal}>Goal: {getGoalText(user.goals?.fitnessGoal)}</ThemedText>
            </View>
          </View>
          <Pressable 
            style={[styles.editButton, { borderColor: colors.tint }]}
            onPress={() => {/* TODO: Navigate to edit profile */}}
          >
            <ThemedText style={[styles.editButtonText, { color: colors.tint }]}>
              Edit Profile
            </ThemedText>
          </Pressable>
        </ThemedView>
      )}

      {/* Biometrics */}
      {user && user.biometrics && (
        <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Biometrics</ThemedText>
          <InfoRow label="Height" value={`${user.biometrics.heightCm} cm`} />
          <InfoRow label="Weight" value={`${user.biometrics.weightKg} kg`} />
          <InfoRow label="Age" value={`${user.biometrics.age} years`} />
          <InfoRow label="Gender" value={user.biometrics.gender} />
          <InfoRow label="Body Type" value={getBodyCompText(user.biometrics.bodyComposition)} />
        </ThemedView>
      )}

      {/* Calculated Macros */}
      {user && user.macroTargets && (
        <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Nutrition Targets</ThemedText>
          <InfoRow label="TDEE" value={`${Math.round(user.macroTargets.tdee)} cal`} />
          <InfoRow label="Protein" value={`${Math.round(user.macroTargets.proteinGrams)}g`} />
          <InfoRow label="Carbs" value={`${Math.round(user.macroTargets.carbsGrams)}g`} />
          <InfoRow label="Fat" value={`${Math.round(user.macroTargets.fatGrams)}g`} />
          <Pressable 
            style={[styles.recalculateButton, { backgroundColor: colors.tint }]}
            onPress={handleRecalculate}
          >
            <ThemedText style={styles.recalculateButtonText}>Recalculate Goals</ThemedText>
          </Pressable>
        </ThemedView>
      )}

      {/* Training Plan */}
      {user && (
        <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Training Plan</ThemedText>
          <InfoRow label="Workout Split" value={user.recommendedSplit || 'Not set'} />
          <InfoRow label="Days per Week" value={`${user.goals?.daysPerWeek || 0} days`} />
          <InfoRow label="Equipment" value={user.goals?.equipment?.join(', ') || 'Not set'} />
          <Pressable 
            style={[styles.linkButton, { borderColor: colors.tint }]}
            onPress={() => {/* TODO: Navigate to my custom exercises */}}
          >
            <IconSymbol name="dumbbell" size={20} color={colors.tint} />
            <ThemedText style={[styles.linkButtonText, { color: colors.tint }]}>
              My Custom Exercises
            </ThemedText>
            <IconSymbol name="chevron.right" size={20} color={colors.tint} />
          </Pressable>
        </ThemedView>
      )}

      {/* Settings */}
      <ThemedView style={[styles.card, { backgroundColor: colors.cardBackground }]}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Settings</ThemedText>
        <SettingRow 
          icon="ruler" 
          label="Units" 
          value="Metric (kg, cm)"
          onPress={() => {/* TODO: Toggle units */}}
        />
        <SettingRow 
          icon="bell" 
          label="Notifications" 
          value="Enabled"
          onPress={() => {/* TODO: Toggle notifications */}}
        />
        <SettingRow 
          icon="moon" 
          label="Theme" 
          value={colorScheme === 'dark' ? 'Dark' : 'Light'}
          onPress={() => {/* TODO: Toggle theme */}}
        />
      </ThemedView>

      {/* App Info */}
      <View style={styles.appInfo}>
        <ThemedText style={styles.appInfoText}>FitTrack AI v1.0.0</ThemedText>
        <ThemedText style={styles.appInfoText}>Made with 💪 for fitness enthusiasts</ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  card: {
    margin: 16,
    marginTop: 8,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  comingSoon: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  userDetails: {
    flex: 1,
  },
  userEmail: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  userGoal: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 4,
    fontWeight: '600',
  },
  editButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.1)',
  },
  infoLabel: {
    fontSize: 16,
    opacity: 0.7,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  recalculateButton: {
    marginTop: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  recalculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginTop: 12,
    gap: 12,
  },
  linkButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 16,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    opacity: 0.7,
  },
  appInfo: {
    alignItems: 'center',
    padding: 32,
    gap: 8,
  },
  appInfoText: {
    fontSize: 12,
    opacity: 0.5,
  },
});
