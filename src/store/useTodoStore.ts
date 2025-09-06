// src/store/useTodoStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Filter, Todo } from '../types/todo';

interface TodoState {
  todos: Todo[];
  filter: Filter;
  search: string;
}

interface TodoActions {
  add: (title: string) => void;
  toggle: (id: string) => void;
  edit: (id: string, title: string) => void;
  remove: (id: string) => void;
  clearDone: () => void;
  setFilter: (filter: Filter) => void;
  setSearch: (search: string) => void;
}

interface TodoDerived {
  filteredTodos: Todo[];
  remaining: number;
}

export const useTodoStore = create<TodoState & TodoActions>()(
  persist(
    (set, get) => ({
      todos: [],
      filter: 'all',
      search: '',
      add: (title) => set((state) => ({
        todos: [{ id: Date.now().toString(), title, done: false, createdAt: Date.now() }, ...state.todos]
      })),
      toggle: (id) => set((state) => ({
        todos: state.todos.map(todo => 
          todo.id === id ? { ...todo, done: !todo.done } : todo
        )
      })),
      edit: (id, title) => set((state) => ({
        todos: state.todos.map(todo =>
          todo.id === id ? { ...todo, title } : todo
        )
      })),
      remove: (id) => set((state) => ({
        todos: state.todos.filter(todo => todo.id !== id)
      })),
      clearDone: () => set((state) => ({
        todos: state.todos.filter(todo => !todo.done)
      })),
      setFilter: (filter) => set({ filter }),
      setSearch: (search) => set({ search })
    }),
    {
      name: 'todo-storage',
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

// Combined selector for todos and remaining
export const selectTodosAndRemaining = (state: TodoState): TodoDerived => {
  const q = state.search.trim().toLowerCase();
  let filteredTodos = state.todos;

  if (state.filter === 'active') {
    filteredTodos = filteredTodos.filter(t => !t.done);
  } else if (state.filter === 'done') {
    filteredTodos = filteredTodos.filter(t => t.done);
  }

  filteredTodos = q 
    ? filteredTodos.filter(t => t.title.toLowerCase().includes(q))
    : filteredTodos;

  return {
    filteredTodos,
    remaining: state.todos.filter(t => !t.done).length
  };
};