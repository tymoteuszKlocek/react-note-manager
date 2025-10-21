import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
	setQuery,
	updateSearchFilters,
	addToSearchHistory,
	removeFromSearchHistory
} from '../../store/slices/searchSlice';
import type { File } from '../../store/types';

type SearchBarProps = {
	onSimpleSearch: (title: string) => void;
	onAdvancedSearch: (value: string) => void;
	notices: File[];
}

const SearchBar: React.FC<SearchBarProps> = ({ onSimpleSearch, onAdvancedSearch, notices }) => {
	const dispatch = useAppDispatch();
	const { query, searchHistory, filters } = useAppSelector(state => state.search);

	const [isAdvMode, setMode] = useState<boolean>(false);
	const [localQuery, setLocalQuery] = useState<string>('');
	const [suggestions, setSuggestions] = useState<File[]>([]);
	const [showHistory, setShowHistory] = useState<boolean>(false);

	// Sync local query with Redux query
	useEffect(() => {
		setLocalQuery(query);
	}, [query]);

	const handleSelect = (value: string) => {
		setLocalQuery(value);
		dispatch(setQuery(value));
		setSuggestions([]);
		setShowHistory(false);

		if (value.trim()) {
			dispatch(addToSearchHistory(value));
		}

		if (isAdvMode) {
			onAdvancedSearch(value);
		} else {
			onSimpleSearch(value);
		}
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		e.preventDefault();
		const value = e.currentTarget.value;
		setLocalQuery(value);
		dispatch(setQuery(value));

		// Generate suggestions based on current files
		if (value.length > 0) {
			const options = notices.filter((note: File) =>
				note.title.toLowerCase().includes(value.toLowerCase())
			);
			setSuggestions(options.slice(0, 5)); // Limit to 5 suggestions
			setShowHistory(false);
		} else {
			setSuggestions([]);
			setShowHistory(true);
		}

		if (isAdvMode) {
			onAdvancedSearch(value);
		} else {
			onSimpleSearch(value);
		}
	};

	const handleFocus = () => {
		if (!localQuery && searchHistory.length > 0) {
			setShowHistory(true);
		}
	};

	const handleBlur = () => {
		// Delay hiding to allow clicks on suggestions/history
		setTimeout(() => {
			setSuggestions([]);
			setShowHistory(false);
		}, 200);
	};

	const handleModeChange = () => {
		const newMode = !isAdvMode;
		setMode(newMode);

		// Update search filters based on mode
		dispatch(updateSearchFilters({
			searchInTags: newMode,
			searchInDescriptions: newMode,
		}));

		// Re-trigger search with current query
		if (localQuery) {
			if (newMode) {
				onAdvancedSearch(localQuery);
			} else {
				onSimpleSearch(localQuery);
			}
		}
	};

	const handleHistorySelect = (historyItem: string) => {
		handleSelect(historyItem);
	};

	const handleRemoveHistory = (e: React.MouseEvent, historyItem: string) => {
		e.stopPropagation();
		dispatch(removeFromSearchHistory(historyItem));
	};

	const clearSearch = () => {
		setLocalQuery('');
		dispatch(setQuery(''));
		setSuggestions([]);
		setShowHistory(false);
		onSimpleSearch('');
	};

	return (
		<div className='mb-4 relative max-w-full'>
			<div className='relative'>
				<input
					type='text'
					value={localQuery}
					placeholder={isAdvMode ? 'Advanced search (title, tags, description)...' : 'Search by title...'}
					onChange={handleChange}
					onFocus={handleFocus}
					onBlur={handleBlur}
					className='w-full p-2 pr-8 border rounded focus:outline-none focus:ring focus:border-blue-300'
				/>

				{localQuery && (
					<button
						onClick={clearSearch}
						className='absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
					>
						✕
					</button>
				)}
			</div>

			{suggestions.length > 0 && (
				<ul className='absolute left-0 right-0 bg-white border rounded shadow mt-1 z-10 max-h-48 overflow-y-auto'>
					{suggestions.map(note => (
						<li
							key={note.id}
							onClick={() => handleSelect(note.title)}
							className='p-2 cursor-pointer hover:bg-gray-100 border-b last:border-b-0'
						>
							<div className='font-medium'>{note.title}</div>
							{isAdvMode && note.tags && (
								<div className='text-xs text-gray-500 mt-1'>
									Tags: {note.tags}
								</div>
							)}
						</li>
					))}
				</ul>
			)}

			{showHistory && searchHistory.length > 0 && (
				<ul className='absolute left-0 right-0 bg-white border rounded shadow mt-1 z-10 max-h-48 overflow-y-auto'>
					<li className='p-2 text-xs text-gray-500 font-medium border-b'>
						Recent Searches
					</li>
					{searchHistory.map((historyItem, index) => (
						<li
							key={index}
							onClick={() => handleHistorySelect(historyItem)}
							className='p-2 cursor-pointer hover:bg-gray-100 border-b last:border-b-0 flex justify-between items-center'
						>
							<span>{historyItem}</span>
							<button
								onClick={(e) => handleRemoveHistory(e, historyItem)}
								className='text-gray-400 hover:text-red-500 text-xs ml-2'
							>
								✕
							</button>
						</li>
					))}
				</ul>
			)}

			<div className='flex items-center justify-between mt-2'>
				<label className='flex items-center space-x-2 cursor-pointer'>
					<input
						type='checkbox'
						checked={isAdvMode}
						onChange={handleModeChange}
						className='h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500'
					/>
					<span className='text-sm text-gray-700'>Advanced Search</span>
				</label>

				{localQuery && (
					<span className='text-xs text-gray-500'>
						{suggestions.length} result{suggestions.length !== 1 ? 's' : ''}
					</span>
				)}
			</div>

			{isAdvMode && (
				<div className='mt-2 p-2 bg-gray-50 rounded text-xs'>
					<div className='text-gray-600 mb-1'>Search in:</div>
					<div className='flex flex-wrap gap-2'>
						<label className='flex items-center space-x-1'>
							<input
								type='checkbox'
								checked={filters.searchInFiles}
								onChange={(e) => dispatch(updateSearchFilters({ searchInFiles: e.target.checked }))}
								className='h-3 w-3'
							/>
							<span>Titles</span>
						</label>
						<label className='flex items-center space-x-1'>
							<input
								type='checkbox'
								checked={filters.searchInTags}
								onChange={(e) => dispatch(updateSearchFilters({ searchInTags: e.target.checked }))}
								className='h-3 w-3'
							/>
							<span>Tags</span>
						</label>
						<label className='flex items-center space-x-1'>
							<input
								type='checkbox'
								checked={filters.searchInDescriptions}
								onChange={(e) => dispatch(updateSearchFilters({ searchInDescriptions: e.target.checked }))}
								className='h-3 w-3'
							/>
							<span>Descriptions</span>
						</label>
					</div>
				</div>
			)}
		</div>
	);
};

export default SearchBar;