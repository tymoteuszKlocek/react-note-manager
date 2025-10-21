import {
	createSlice,
	createAsyncThunk,
	type PayloadAction,
} from '@reduxjs/toolkit';
import type { Folder, FolderTree } from '../types';

interface FoldersState {
	folderTree: FolderTree;
	selectedFolder: Folder | null;
	loading: boolean;
	error: string | null;
}

const initialState: FoldersState = {
	folderTree: [],
	selectedFolder: null,
	loading: false,
	error: null,
};

const apiUrl = 'http://localhost:3000';

// Async thunks
export const fetchFolders = createAsyncThunk(
	'folders/fetchFolders',
	async (_, { rejectWithValue }) => {
		try {
			const response = await fetch(`${apiUrl}/directories`);
			if (!response.ok) {
				throw new Error('Failed to fetch folders');
			}
			const folders = await response.json();
			return folders;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

export const addFolder = createAsyncThunk(
	'folders/addFolder',
	async (
		{ name, parentId }: { name: string; parentId: number },
		{ rejectWithValue }
	) => {
		try {
			const response = await fetch(`${apiUrl}/directories`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, parentId }),
			});

			if (!response.ok) {
				throw new Error('Failed to add folder');
			}

			const newFolder = await response.json();
			return newFolder;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

export const updateFolder = createAsyncThunk(
	'folders/updateFolder',
	async (
		{ id, name, parentId }: { id: number; name: string; parentId?: number },
		{ rejectWithValue }
	) => {
		try {
			const response = await fetch(`${apiUrl}/directories/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id, name, parentId }),
			});

			if (!response.ok) {
				throw new Error('Failed to update folder');
			}

			const updatedFolder = await response.json();
			return updatedFolder;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

export const removeFolder = createAsyncThunk(
	'folders/removeFolder',
	async (folderId: number, { rejectWithValue }) => {
		try {
			if (folderId === 1) {
				throw new Error('Cannot remove root directory');
			}

			const response = await fetch(`${apiUrl}/directories/${folderId}`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				throw new Error('Failed to remove folder');
			}

			return folderId;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

const foldersSlice = createSlice({
	name: 'folders',
	initialState,
	reducers: {
		selectFolder: (state, action: PayloadAction<number>) => {
			const selectedFolder = state.folderTree.find(
				(folder) => folder.id === action.payload
			);
			state.selectedFolder = selectedFolder ? { ...selectedFolder } : null;
		},
		clearSelectedFolder: (state) => {
			state.selectedFolder = null;
		},
		clearError: (state) => {
			state.error = null;
		},
	},
	extraReducers: (builder) => {
		builder
			// Fetch folders
			.addCase(fetchFolders.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(fetchFolders.fulfilled, (state, action) => {
				state.loading = false;
				state.folderTree = action.payload;
			})
			.addCase(fetchFolders.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			})
			// Add folder
			.addCase(addFolder.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(addFolder.fulfilled, (state) => {
				state.loading = false;
				// Refetch will be handled by the component
			})
			.addCase(addFolder.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			})
			// Update folder
			.addCase(updateFolder.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(updateFolder.fulfilled, (state, action) => {
				state.loading = false;
				const index = state.folderTree.findIndex(
					(folder) => folder.id === action.payload.id
				);
				if (index !== -1) {
					state.folderTree[index] = action.payload;
				}
				if (state.selectedFolder?.id === action.payload.id) {
					state.selectedFolder = action.payload;
				}
			})
			.addCase(updateFolder.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			})
			// Remove folder
			.addCase(removeFolder.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(removeFolder.fulfilled, (state, action) => {
				state.loading = false;
				// Clear selected folder if it was the one removed
				if (state.selectedFolder?.id === action.payload) {
					state.selectedFolder = null;
				}
			})
			.addCase(removeFolder.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			});
	},
});

export const { selectFolder, clearSelectedFolder, clearError } =
	foldersSlice.actions;
export default foldersSlice.reducer;
