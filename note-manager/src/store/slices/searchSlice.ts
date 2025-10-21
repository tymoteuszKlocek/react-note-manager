import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { File, Folder } from '../types';

interface SearchState {
	query: string;
	searchResults: {
		folders: Folder[];
		files: File[];
	};
	isSearching: boolean;
	searchHistory: string[];
	filters: {
		searchInFolders: boolean;
		searchInFiles: boolean;
		searchInTags: boolean;
		searchInDescriptions: boolean;
	};
}

const initialState: SearchState = {
	query: '',
	searchResults: {
		folders: [],
		files: [],
	},
	isSearching: false,
	searchHistory: [],
	filters: {
		searchInFolders: true,
		searchInFiles: true,
		searchInTags: true,
		searchInDescriptions: true,
	},
};

const searchSlice = createSlice({
	name: 'search',
	initialState,
	reducers: {
		setQuery: (state, action: PayloadAction<string>) => {
			state.query = action.payload;
		},
		setSearching: (state, action: PayloadAction<boolean>) => {
			state.isSearching = action.payload;
		},
		setSearchResults: (
			state,
			action: PayloadAction<{ folders: Folder[]; files: File[] }>
		) => {
			state.searchResults = action.payload;
		},
		clearSearchResults: (state) => {
			state.searchResults = {
				folders: [],
				files: [],
			};
			state.query = '';
		},
		addToSearchHistory: (state, action: PayloadAction<string>) => {
			const query = action.payload.trim();
			if (query && !state.searchHistory.includes(query)) {
				state.searchHistory.unshift(query);
				// Keep only the last 10 searches
				if (state.searchHistory.length > 10) {
					state.searchHistory = state.searchHistory.slice(0, 10);
				}
			}
		},
		removeFromSearchHistory: (state, action: PayloadAction<string>) => {
			state.searchHistory = state.searchHistory.filter(
				(item) => item !== action.payload
			);
		},
		clearSearchHistory: (state) => {
			state.searchHistory = [];
		},
		updateSearchFilters: (
			state,
			action: PayloadAction<Partial<SearchState['filters']>>
		) => {
			state.filters = { ...state.filters, ...action.payload };
		},
		performSearch: (
			state,
			action: PayloadAction<{ folders: Folder[]; files: File[] }>
		) => {
			const { folders, files } = action.payload;
			const query = state.query.toLowerCase();

			if (!query) {
				state.searchResults = { folders: [], files: [] };
				return;
			}

			state.isSearching = true;

			// Search in folders
			const matchingFolders = state.filters.searchInFolders
				? folders.filter((folder) => folder.name.toLowerCase().includes(query))
				: [];

			// Search in files
			const matchingFiles = state.filters.searchInFiles
				? files.filter((file) => {
						const titleMatch = file.title.toLowerCase().includes(query);
						const tagsMatch =
							state.filters.searchInTags &&
							file.tags.toLowerCase().includes(query);
						const descriptionMatch =
							state.filters.searchInDescriptions &&
							file.description.toLowerCase().includes(query);

						return titleMatch || tagsMatch || descriptionMatch;
				  })
				: [];

			state.searchResults = {
				folders: matchingFolders,
				files: matchingFiles,
			};

			// Add to search history
			if (query.trim()) {
				const trimmedQuery = query.trim();
				if (!state.searchHistory.includes(trimmedQuery)) {
					state.searchHistory.unshift(trimmedQuery);
					if (state.searchHistory.length > 10) {
						state.searchHistory = state.searchHistory.slice(0, 10);
					}
				}
			}

			state.isSearching = false;
		},
	},
});

export const {
	setQuery,
	setSearching,
	setSearchResults,
	clearSearchResults,
	addToSearchHistory,
	removeFromSearchHistory,
	clearSearchHistory,
	updateSearchFilters,
	performSearch,
} = searchSlice.actions;

export default searchSlice.reducer;
