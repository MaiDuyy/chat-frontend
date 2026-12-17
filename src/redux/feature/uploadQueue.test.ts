import { describe, it, expect } from 'vitest';
import uploadQueueReducer, {
  addUploadTasks,
  updateTaskProgress,
  setTaskStatus,
  removeTask,
  clearCompletedTasks,
} from './uploadQueueSlice';

describe('uploadQueueSlice', () => {
  const initialState = {
    tasks: [],
    isOpen: false,
  };

  it('adds new upload tasks in pending state', () => {
    const action = addUploadTasks([
      { id: '1', fileName: 'report.pdf', fileSize: 1024 },
      { id: '2', fileName: 'data.xlsx', fileSize: 2048 },
    ]);
    const state = uploadQueueReducer(initialState, action);

    expect(state.tasks).toHaveLength(2);
    expect(state.tasks[0].status).toBe('pending');
    expect(state.tasks[0].progress).toBe(0);
    expect(state.isOpen).toBe(true);
  });

  it('updates task progress and status', () => {
    const withTasks = uploadQueueReducer(
      initialState,
      addUploadTasks([{ id: '1', fileName: 'report.pdf', fileSize: 1024 }])
    );

    const progressed = uploadQueueReducer(
      withTasks,
      updateTaskProgress({ id: '1', progress: 50, status: 'uploading' })
    );
    expect(progressed.tasks[0].progress).toBe(50);
    expect(progressed.tasks[0].status).toBe('uploading');

    const completed = uploadQueueReducer(
      progressed,
      setTaskStatus({ id: '1', status: 'completed' })
    );
    expect(completed.tasks[0].status).toBe('completed');
  });

  it('clears completed tasks', () => {
    let state = uploadQueueReducer(
      initialState,
      addUploadTasks([
        { id: '1', fileName: 'done.pdf', fileSize: 100 },
        { id: '2', fileName: 'pending.pdf', fileSize: 200 },
      ])
    );
    state = uploadQueueReducer(state, setTaskStatus({ id: '1', status: 'completed' }));
    const cleared = uploadQueueReducer(state, clearCompletedTasks());

    expect(cleared.tasks).toHaveLength(1);
    expect(cleared.tasks[0].id).toBe('2');
  });
});
