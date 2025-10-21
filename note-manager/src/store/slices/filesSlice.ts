import {
	createSlice,
	createAsyncThunk,
	type PayloadAction,
} from '@reduxjs/toolkit';
import type { File } from '../types';

interface FilesState {
	files: File[];
	selectedFile: File | null;
	loading: boolean;
	error: string | null;
}

const initialState: FilesState = {
	files: [],
	selectedFile: null,
	loading: false,
	error: null,
};

const apiUrl = 'http://localhost:3000';

// Async thunks
export const fetchFilesByDirectory = createAsyncThunk(
	'files/fetchFilesByDirectory',
	async (directoryId: number, { rejectWithValue }) => {
		try {
			const response = await fetch(`${apiUrl}/notices`);
			if (!response.ok) {
				throw new Error('Failed to fetch files');
			}
			const allFiles = await response.json();
			// Filter files by directory and sort by position
			const files = allFiles
				.filter((file: File) => file.directoryId === directoryId)
				.sort((a: File, b: File) => a.position - b.position);
			return files;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

export const addFile = createAsyncThunk(
	'files/addFile',
	async (fileData: {
			directoryId: number;
			title: string;
			tags: string;
			description: string;
			position: number;
		},
		{ rejectWithValue }
	) => {
		try {
			const response = await fetch(`${apiUrl}/notices`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(fileData),
			});

			if (!response.ok) {
				throw new Error('Failed to add file');
			}

			const newFile = await response.json();
			return newFile;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

export const updateFile = createAsyncThunk(
	'files/updateFile',
	async ({id,
			...fileData
		}: {
			id: number;
			title?: string;
			tags?: string;
			description?: string;
			position?: number;
		},
		{ rejectWithValue }
	) => {
		try {
			const response = await fetch(`${apiUrl}/notices/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id, ...fileData }),
			});

			if (!response.ok) {
				throw new Error('Failed to update file');
			}

			const updatedFile = await response.json();
			return updatedFile;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

export const removeFile = createAsyncThunk(
	'files/removeFile',
	async (fileId: number, { rejectWithValue }) => {
		try {
			const response = await fetch(`${apiUrl}/notices/${fileId}`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				throw new Error('Failed to remove file');
			}

			return fileId;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Unknown error'
			);
		}
	}
);

const filesSlice = createSlice({
	name: 'files',
	initialState,
	reducers: {
		selectFile: (state, action: PayloadAction<number>) => {
			const selectedFile = state.files.find(
				(file) => file.id === action.payload
			);
			state.selectedFile = selectedFile || null;
		},
		clearSelectedFile: (state) => {
			state.selectedFile = null;
		},
		clearFiles: (state) => {
			state.files = [];
			state.selectedFile = null;
		},
		clearError: (state) => {
			state.error = null;
		},
	},
	extraReducers: (builder) => {
		builder
			// Fetch files by directory
			.addCase(fetchFilesByDirectory.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(fetchFilesByDirectory.fulfilled, (state, action) => {
				state.loading = false;
				state.files = action.payload;
			})
			.addCase(fetchFilesByDirectory.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			})
			// Add file
			.addCase(addFile.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(addFile.fulfilled, (state, action) => {
				state.loading = false;
				state.files.push(action.payload);
			})
			.addCase(addFile.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			})
			// Update file
			.addCase(updateFile.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(updateFile.fulfilled, (state, action) => {
				state.loading = false;
				const index = state.files.findIndex(
					(file) => file.id === action.payload.id
				);
				if (index !== -1) {
					state.files[index] = action.payload;
				}
				if (state.selectedFile?.id === action.payload.id) {
					state.selectedFile = action.payload;
				}
			})
			.addCase(updateFile.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			})
			// Remove file
			.addCase(removeFile.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(removeFile.fulfilled, (state, action) => {
				state.loading = false;
				state.files = state.files.filter((file) => file.id !== action.payload);
				if (state.selectedFile?.id === action.payload) {
					state.selectedFile = null;
				}
			})
			.addCase(removeFile.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			});
	},
});

export const { selectFile, clearSelectedFile, clearFiles, clearError } =
	filesSlice.actions;
export default filesSlice.reducer;
