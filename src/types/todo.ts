// src/types/todo.ts
export type Filter = 'all' | 'active' | 'done';

export type Todo = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
};
