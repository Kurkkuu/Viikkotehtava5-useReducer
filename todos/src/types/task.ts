export interface Task {
  id: string;
  text: string;
  isDone: boolean;
  createdAt: number;
}

export type TaskAction =
  | { type: 'ADD_TASK'; payload: string }
  | { type: 'TOGGLE_TASK'; payload: string };