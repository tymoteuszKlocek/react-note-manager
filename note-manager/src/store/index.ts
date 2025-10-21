import { configureStore } from '@reduxjs/toolkit';
import filesReducer from './slices/filesSlice';
import foldersReducer from './slices/foldersSlice';
import uiReducer from './slices/uiSlice';
import searchReducer from './slices/searchSlice';

export const store = configureStore({
  reducer: {
    files: filesReducer,
    folders: foldersReducer,
    ui: uiReducer,
    search: searchReducer,
  },
});

// Types for hooks
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
