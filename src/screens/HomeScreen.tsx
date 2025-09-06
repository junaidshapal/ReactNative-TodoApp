import { useMemo, useState } from 'react';
import {
  View, Text, TextInput, Pressable, FlatList, StyleSheet,
  Platform, KeyboardAvoidingView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';
import { S } from '../theme/spacing';
import TodoItem from '../components/TodoItem';
import EmptyState from '../components/EmptyState';
import { useTodoStore } from '../store/useTodoStore';
import type { Filter } from '../types/todo';

// 👇 import auth store for logout
import { useAuthStore } from '../store/useAuthStore';

const FILTERS: Filter[] = ['all', 'active', 'done'];

export default function HomeScreen({ colorScheme = 'light' }: { colorScheme?: 'light' | 'dark' }) {
  const C = Colors[colorScheme];

  // --- AUTH LOGIC ---
  const logout = useAuthStore(s => s.logout);

  // Raw state from store (stable selectors)
  const rawTodos = useTodoStore(s => s.todos);
  const filter = useTodoStore(s => s.filter);
  const search = useTodoStore(s => s.search);

  // Actions from store
  const add = useTodoStore(s => s.add);
  const toggle = useTodoStore(s => s.toggle);
  const edit = useTodoStore(s => s.edit);
  const remove = useTodoStore(s => s.remove);
  const clearDone = useTodoStore(s => s.clearDone);
  const setFilter = useTodoStore(s => s.setFilter);
  const setSearch = useTodoStore(s => s.setSearch);

  // Derived state (computed in component with memoization)
  const todos = useMemo(() => {
    let filtered = rawTodos;
    if (filter === 'active') {
      filtered = filtered.filter(t => !t.done);
    } else if (filter === 'done') {
      filtered = filtered.filter(t => t.done);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(t => t.title.toLowerCase().includes(q));
    }
    return filtered;
  }, [rawTodos, filter, search]);

  const remaining = useMemo(
    () => rawTodos.filter(t => !t.done).length,
    [rawTodos]
  );

  const [text, setText] = useState('');

  const addTodo = () => {
    const t = text.trim();
    if (!t) return;
    add(t);
    setText('');
  };

  const subtitle = useMemo(
    () => (remaining === 0 ? 'All clear — nice!' : `${remaining} task${remaining === 1 ? '' : 's'} remaining`),
    [remaining]
  );

  return (
    <View style={[styles.screen, { backgroundColor: C.bg }]}>
      {/* Gradient header */}
      <LinearGradient
        colors={[C.primary, '#8EB8FF']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={[styles.hTitle, { color: C.primaryText }]}>My Todos</Text>
            <Text style={[styles.hSubtitle, { color: C.primaryText }]}>{subtitle}</Text>
          </View>

          {/* 👇 Logout button */}
          <Pressable
            onPress={logout}
            style={{ backgroundColor: '#fff2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
          >
            <Text style={{ color: C.primaryText, fontWeight: '700' }}>Logout</Text>
          </Pressable>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={{ flex: 1 }}
      >
        {/* Input row */}
        <View style={styles.container}>
          <View style={[styles.inputRow, { borderColor: C.border, backgroundColor: C.card }]}>
            <TextInput
              placeholder="Add a task…"
              placeholderTextColor={C.subtext}
              value={text}
              onChangeText={setText}
              onSubmitEditing={addTodo}
              returnKeyType="done"
              style={[styles.input, { color: C.text }]}
            />
            <Pressable onPress={addTodo} style={[styles.addBtn, { backgroundColor: C.primary }]}>
              <Text style={[styles.addBtnText, { color: C.primaryText }]}>Add</Text>
            </Pressable>
          </View>

          {/* Search + Filters */}
          <View style={styles.filtersRow}>
            <TextInput
              placeholder="Search"
              placeholderTextColor={C.subtext}
              value={search}
              onChangeText={setSearch}
              style={[styles.search, { borderColor: C.border, color: C.text, backgroundColor: C.card }]}
            />
            <View style={styles.pills}>
              {FILTERS.map(f => (
                <Pressable
                  key={f}
                  onPress={() => setFilter(f)}
                  style={[
                    styles.pill,
                    { borderColor: C.border },
                    filter === f && { backgroundColor: C.primary, borderColor: C.primary },
                  ]}
                >
                  <Text style={{ color: filter === f ? C.primaryText : C.text, fontWeight: '600' }}>
                    {f[0].toUpperCase() + f.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* List */}
          <FlatList
            data={todos}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingVertical: S.sm }}
            renderItem={({ item }) => (
              <TodoItem
                id={item.id}
                title={item.title}
                done={item.done}
                onToggle={toggle}
                onDelete={remove}
                onEdit={edit}
                colorScheme={colorScheme}
              />
            )}
            ListEmptyComponent={<EmptyState colorScheme={colorScheme} />}
          />

          {/* Footer actions */}
          <View style={styles.footer}>
            <Pressable onPress={clearDone} style={[styles.clearBtn, { borderColor: C.border }]}>
              <Text style={{ color: C.subtext, fontWeight: '600' }}>Clear completed</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingTop: 54,
    paddingHorizontal: S.md,
    paddingBottom: S.lg,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  hTitle: { fontSize: 28, fontWeight: '800' },
  hSubtitle: { marginTop: 6, fontSize: 14, opacity: 0.9 },
  container: { flex: 1, paddingHorizontal: S.md, paddingTop: S.md },
  inputRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    padding: 4,
    alignItems: 'center',
    marginBottom: S.md,
  },
  input: { flex: 1, fontSize: 16, paddingHorizontal: S.sm, paddingVertical: 10 },
  addBtn: { paddingHorizontal: S.md, paddingVertical: 10, borderRadius: 12 },
  addBtnText: { fontWeight: '700' },
  filtersRow: { marginBottom: S.md },
  search: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: S.md,
    paddingVertical: 10,
    marginBottom: S.sm,
  },
  pills: { flexDirection: 'row', gap: 8 },
  pill: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1 },
  footer: { alignItems: 'center', paddingVertical: S.md },
  clearBtn: { borderWidth: 1, paddingHorizontal: S.md, paddingVertical: 10, borderRadius: 12 },
});
