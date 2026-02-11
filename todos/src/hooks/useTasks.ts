import { useReducer, useEffect, useCallback, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types/task';

const STORAGE_KEY = '@todo_tasks';

interface TaskState {
  tasks: Task[];
}

const initialState: TaskState = {
  tasks: [],
};

type InternalTaskAction =
  | { type: 'ADD_TASK'; payload: string }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'SET_TASKS'; payload: Task[] };

function taskReducer(state: TaskState, action: InternalTaskAction): TaskState {
  switch (action.type) {
    case 'SET_TASKS':
      return {
        ...state,
        tasks: action.payload,
      };

    case 'ADD_TASK':
      const newTask: Task = {
        id: Date.now().toString(),
        text: action.payload.trim(),
        isDone: false,
        createdAt: Date.now(),
      };
      return {
        ...state,
        tasks: [...state.tasks, newTask],
      };

    case 'TOGGLE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload
            ? { ...task, isDone: !task.isDone }
            : task
        ),
      };

    default:
      return state;
  }
}

export const useTasks = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [state, dispatch] = useReducer(taskReducer, initialState);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const storedTasks = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedTasks) {
          const parsedTasks: Task[] = JSON.parse(storedTasks);
          dispatch({ type: 'SET_TASKS', payload: parsedTasks });
        }
      } catch (error) {
        console.error('Error loading tasks:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadTasks();
  }, []);
  useEffect(() => {
    if (!isLoading) {
      const saveTasks = async () => {
        try {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
        } catch (error) {
          console.error('Error saving tasks:', error);
        }
      };
      saveTasks();
    }
  }, [state.tasks, isLoading]);

  const addTask = useCallback((text: string) => {
    if (text.trim().length === 0) return;
    dispatch({ type: 'ADD_TASK', payload: text });
  }, []);

  const toggleTask = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_TASK', payload: id });
  }, []);

  return {
    tasks: state.tasks,
    isLoading,
    addTask,
    toggleTask,
  };
};