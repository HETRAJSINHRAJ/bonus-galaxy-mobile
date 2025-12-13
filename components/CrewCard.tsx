import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Colors';

interface CrewCardProps {
  name: string;
  role: string;
  emoji: string;
  onPress?: () => void;
}

export default function CrewCard({ name, role, emoji, onPress }: CrewCardProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.avatar}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.role}>{role}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    width: '47%',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  emoji: {
    fontSize: 40,
  },
  name: {
    fontSize: Typography.body.large,
    fontWeight: 'bold',
    color: Colors.foreground,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  role: {
    fontSize: Typography.body.medium,
    color: Colors.mutedForeground,
    textAlign: 'center',
  },
});
