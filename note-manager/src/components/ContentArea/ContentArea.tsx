import React, { useEffect } from 'react';
import SearchBar from './SearchBar';
import FileGrid from './FileGrid';
import Modal from '../UI/Modal';
import Form from '../Form';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
	fetchFilesByDirectory,
	updateFile,
	selectFile,
	clearSelectedFile
} from '../../store/slices/filesSlice';
import {
	openModal,
	closeModal,
	addNotification
} from '../../store/slices/uiSlice';
import {
	setQuery,
	performSearch,
	clearSearchResults
} from '../../store/slices/searchSlice';
import type { FormValues } from '../Form';
import type { File } from '../../store/types';

const ContentArea: React.FC = () => {
	const dispatch = useAppDispatch();

	const { selectedFolder } = useAppSelector(state => state.folders);
	const { files, selectedFile, loading: filesLoading } = useAppSelector(state => state.files);
	const { isModalOpen, formType } = useAppSelector(state => state.ui);
	const { query, searchResults, isSearching } = useAppSelector(state => state.search);

	const displayFiles = query ? searchResults.files : files;

	useEffect(() => {
		if (selectedFolder) {
			dispatch(fetchFilesByDirectory(selectedFolder.id));
			dispatch(clearSearchResults());
		}
	}, [selectedFolder, dispatch]);

	// Perform search when query changes
	useEffect(() => {
		if (query && files.length > 0) {
			dispatch(performSearch({ folders: [], files }));
		}
	}, [query, files, dispatch]);

	const handleEditFile = (id: number) => {
		const file = files.find(file => file.id === id);
		if (file) {
			dispatch(selectFile(id));
			dispatch(openModal('Add-note'));
		}
	};

	const handleSubmit = async (formValues: FormValues) => {
		if (!formValues.id) return;

		try {
			await dispatch(updateFile({
				id: formValues.id,
				title: formValues.title,
				description: formValues.description,
				tags: formValues.tags,
			})).unwrap();

			dispatch(closeModal());
			dispatch(clearSelectedFile());
			dispatch(addNotification({
				type: 'success',
				message: 'File updated successfully'
			}));

			if (selectedFolder) {
				dispatch(fetchFilesByDirectory(selectedFolder.id));
			}
		} catch (error) {
			dispatch(addNotification({
				type: 'error',
				message: 'Failed to update file'
			}));
		}
	};

	const handleSimpleSearch = (searchQuery: string) => {
		dispatch(setQuery(searchQuery));
	};

	const handleAdvancedSearch = (searchQuery: string) => {
		dispatch(setQuery(searchQuery));
	};

	const handleReorder = async (updatedFiles: File[]) => {
		try {
			// update positions for all files
			const updatePromises = updatedFiles.map((file, index) =>
				dispatch(updateFile({
					id: file.id,
					position: index
				})).unwrap()
			);

			await Promise.all(updatePromises);

			dispatch(addNotification({
				type: 'success',
				message: 'Files reordered successfully'
			}));

			// refetch files to get updated order
			if (selectedFolder) {
				dispatch(fetchFilesByDirectory(selectedFolder.id));
			}
		} catch (error) {
			dispatch(addNotification({
				type: 'error',
				message: 'Failed to reorder files'
			}));
		}
	};

	const handleRename = async (file: File) => {
		try {
			await dispatch(updateFile({
				id: file.id,
				title: file.title
			})).unwrap();

			dispatch(addNotification({
				type: 'success',
				message: 'File renamed successfully'
			}));
		} catch (error) {
			dispatch(addNotification({
				type: 'error',
				message: 'Failed to rename file'
			}));
		}
	};

	const handleCloseModal = () => {
		dispatch(closeModal());
		dispatch(clearSelectedFile());
	};

	if (!selectedFolder) {
		return (
			<main className='flex-1 p-4 bg-white overflow-y-auto overflow-x-hidden flex items-center justify-center'>
				<div className='text-gray-500 text-lg'>
					Select a folder to view its contents
				</div>
			</main>
		);
	}

	return (
		<main className='flex-1 p-1 bg-sky-100 overflow-y-auto overflow-x-hidden'>
			<SearchBar
				onSimpleSearch={handleSimpleSearch}
				onAdvancedSearch={handleAdvancedSearch}
				notices={files}
			/>

			{filesLoading || isSearching ? (
				<div className='flex items-center justify-center p-8'>
					<div className='text-gray-500'>Loading files...</div>
				</div>
			) : (
				<FileGrid
					files={displayFiles}
					onEdit={handleEditFile}
					onReorder={handleReorder}
					onRename={handleRename}
				/>
			)}

			<Modal
				isOpen={isModalOpen}
				title={formType}
				onClose={handleCloseModal}
			>
				<Form
					formType={formType}
					onSubmit={handleSubmit}
					file={selectedFile}
					selected={selectedFolder}
				/>
			</Modal>
		</main>
	);
};

export default ContentArea;