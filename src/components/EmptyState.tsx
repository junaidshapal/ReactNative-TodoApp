// src/components/EmptyState.tsx
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { S } from '../theme/spacing';

export default function EmptyState({ colorScheme = 'light' }: { colorScheme?: 'light' | 'dark' }) {
  const C = Colors[colorScheme];
  return (
    <View style={styles.box}>
      <Text style={[styles.title, { color: C.text }]}>No todos yet</Text>
      <Text style={{ color: C.subtext }}>Add your first task to get started.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    borderRadius: 16,
    padding: S.lg,
    marginTop: S.lg,
  },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
});
