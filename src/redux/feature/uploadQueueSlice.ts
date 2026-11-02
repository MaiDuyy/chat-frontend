import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UploadTaskStatus = 'pending' | 'uploading' | 'processing' | 'completed' | 'failed';

export interface UploadTask {
  id: string;
  fileName: string;
  fileSize: number;
  progress: number;
  status: UploadTaskStatus;
  error?: string;
  documentId?: number;
}

export interface UploadQueueState {
  tasks: UploadTask[];
  isOpen: boolean;
}

const initialState: UploadQueueState = {
  tasks: [],
  isOpen: false,
};

export const uploadQueueSlice = createSlice({
  name: 'uploadQueue',
  initialState,
  reducers: {
    addUploadTasks: (
      state,
      action: PayloadAction<Array<Pick<UploadTask, 'id' | 'fileName' | 'fileSize'>>>
    ) => {
      const newTasks: UploadTask[] = action.payload.map((p) => ({
        ...p,
        progress: 0,
        status: 'pending',
      }));
      state.tasks.push(...newTasks);
      state.isOpen = true;
    },
    updateTaskProgress: (
      state,
      action: PayloadAction<{ id: string; progress: number; status?: UploadTaskStatus }>
    ) => {
      const task = state.tasks.find((t) => t.id === action.payload.id);
      if (task) {
        task.progress = action.payload.progress;
        if (action.payload.status) {
          task.status = action.payload.status;
        }
      }
    },
    setTaskStatus: (
      state,
      action: PayloadAction<{ id: string; status: UploadTaskStatus; error?: string; documentId?: number }>
    ) => {
      const task = state.tasks.find((t) => t.id === action.payload.id);
      if (task) {
        task.status = action.payload.status;
        if (action.payload.error) task.error = action.payload.error;
        if (action.payload.documentId) task.documentId = action.payload.documentId;
        if (action.payload.status === 'completed') task.progress = 100;
      }
    },
    removeTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },
    clearCompletedTasks: (state) => {
      state.tasks = state.tasks.filter((t) => t.status !== 'completed');
    },
    setQueueOpen: (state, action: PayloadAction<boolean>) => {
      state.isOpen = action.payload;
    },
  },
});

export const {
  addUploadTasks,
  updateTaskProgress,
  setTaskStatus,
  removeTask,
  clearCompletedTasks,
  setQueueOpen,
} = uploadQueueSlice.actions;

export default uploadQueueSlice.reducer;
