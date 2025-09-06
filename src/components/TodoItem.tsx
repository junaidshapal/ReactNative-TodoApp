// src/components/TodoItem.tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { S } from '../theme/spacing';

type Props = {
  id: string;
  title: string;
  done: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
  colorScheme?: 'light' | 'dark';
};

export default function TodoItem({
  id, title, done, onToggle, onDelete, onEdit, colorScheme = 'light'
}: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(title);
  const C = Colors[colorScheme];

  const commit = () => {
    const v = text.trim();
    if (v && v !== title) onEdit(id, v);
    setEditing(false);
  };

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <Pressable
        onPress={() => onToggle(id)}
        style={[styles.circle, { borderColor: done ? C.primary : C.border, backgroundColor: done ? C.primary : 'transparent' }]}
        accessibilityRole="button"
        accessibilityLabel={done ? 'Mark as not done' : 'Mark as done'}
      >
        <Text style={{ color: done ? C.primaryText : 'transparent', fontWeight: '800' }}>✓</Text>
      </Pressable>

      {editing ? (
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={commit}
          onBlur={commit}
          autoFocus
          returnKeyType="done"
          style={[styles.input, { color: C.text, borderBottomColor: C.border }]}
        />
      ) : (
        <Pressable onLongPress={() => setEditing(true)} style={{ flex: 1 }}>
          <Text
            style={[
              styles.title,
              { color: C.text },
              done && { textDecorationLine: 'line-through', opacity: 0.5 },
            ]}
          >
            {title}
          </Text>
        </Pressable>
      )}

      <Pressable
        onPress={() => onDelete(id)}
        style={styles.deleteBtn}
        accessibilityRole="button"
        accessibilityLabel="Delete todo"
      >
        <Text style={{ fontSize: 18, color: C.subtext, fontWeight: 'bold' }}>×</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: S.sm, paddingHorizontal: S.md,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: S.sm,
  },
  circle: {
    width: 26, height: 26, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, marginRight: S.md,
  },
  title: { fontSize: 16, flexShrink: 1 },
  input: { fontSize: 16, flex: 1, paddingVertical: 2, borderBottomWidth: 1 },
  deleteBtn: { marginLeft: S.sm, padding: 4 },
});
