import React, { useEffect } from 'react';
import Sidebar from './Sidebar/Sidebar';
import ContentArea from './ContentArea/ContentArea';
import Modal from './UI/Modal';
import Form from './Form';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
	fetchFolders,
	addFolder,
	removeFolder,
	selectFolder,
	clearSelectedFolder
} from '../store/slices/foldersSlice';
import {
	addFile,
	fetchFilesByDirectory
} from '../store/slices/filesSlice';
import {
	openModal,
	closeModal,
	addNotification,
	removeNotification
} from '../store/slices/uiSlice';
import type { FormValues } from './Form';

const ManagerPanel: React.FC = () => {
	const dispatch = useAppDispatch();

	const { folderTree, selectedFolder, loading: foldersLoading } = useAppSelector(state => state.folders);
	const { loading: filesLoading } = useAppSelector(state => state.files);
	const { isModalOpen, formType, notifications } = useAppSelector(state => state.ui);

	// Fetch folders on component mount
	useEffect(() => {
		dispatch(fetchFolders());
	}, [dispatch]);

	// Auto-dismiss notifications after 5 seconds
	// useEffect(() => {
	// 	if (notifications.length === 0) return;

	// 	const timeouts = notifications.map(notification => {
	// 		const timeElapsed = Date.now() - notification.timestamp;
	// 		const remainingTime = Math.max(0, 5000 - timeElapsed);

	// 		return setTimeout(() => {
	// 			dispatch(removeNotification(notification.id));
	// 		}, remainingTime);
	// 	});

	// 	return () => {
	// 		timeouts.forEach(timeout => clearTimeout(timeout));
	// 	};
	// }, [notifications, dispatch]);

	const handleOpen = (type: 'Add-folder' | 'Add-note') => {
		dispatch(openModal(type));
	};

	const handleSubmit = async (data: FormValues) => {
		const parentId = selectedFolder?.id || 1; // Ensure root is 1

		if (formType === 'Add-folder') {
			if (!data.name) {
				dispatch(addNotification({
					type: 'error',
					message: 'Folder name is required'
				}));
				return;
			}

			try {
				await dispatch(addFolder({
					name: data.name,
					parentId: parentId
				})).unwrap();

				dispatch(closeModal());
				dispatch(addNotification({
					type: 'success',
					message: 'Folder created successfully'
				}));

				// Refresh folders and select the parent
				await dispatch(fetchFolders());
				dispatch(selectFolder(parentId));

			} catch (error) {
				dispatch(addNotification({
					type: 'error',
					message: 'Failed to create folder'
				}));
			}
		} else if (formType === 'Add-note' && selectedFolder) {
			if (!data.title) {
				dispatch(addNotification({
					type: 'error',
					message: 'Note title is required'
				}));
				return;
			}

			const noteData = {
				directoryId: parentId,
				title: data.title || '',
				tags: data.tags || '',
				description: data.description || '',
				position: 0
			};

			try {
				await dispatch(addFile(noteData)).unwrap();

				dispatch(closeModal());
				dispatch(addNotification({
					type: 'success',
					message: 'Note created successfully'
				}));

				// Refresh folders and files
				await dispatch(fetchFolders());
				dispatch(selectFolder(parentId));
				dispatch(fetchFilesByDirectory(parentId));

			} catch (error) {
				dispatch(addNotification({
					type: 'error',
					message: 'Failed to create note'
				}));
			}
		}
	};

	const handleSelect = (selectedId: number) => {
		dispatch(selectFolder(selectedId));
	};

	const handleRemove = async () => {
		if (!selectedFolder) return;

		if (selectedFolder.id === 1) {
			dispatch(addNotification({
				type: 'error',
				message: 'Cannot remove root directory'
			}));
			return;
		}

		try {
			await dispatch(removeFolder(selectedFolder.id)).unwrap();

			dispatch(addNotification({
				type: 'success',
				message: 'Folder removed successfully'
			}));

			// Refresh folders and clear selection
			await dispatch(fetchFolders());
			dispatch(clearSelectedFolder());

		} catch (error) {
			dispatch(addNotification({
				type: 'error',
				message: 'Failed to remove folder'
			}));
		}
	};

	const handleCloseModal = () => {
		dispatch(closeModal());
	};

	// const handleDismissNotification = (notificationId: string) => {
	// 	dispatch(removeNotification(notificationId));
	// };

	return (
		<div className='flex h-screen w-screen font-sans p-5 relative'>
			{(foldersLoading || filesLoading) && (
				<div className='absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50'>
					<div className='bg-white p-4 rounded-lg shadow-lg flex items-center space-x-3'>
						<div className='animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500'></div>
						<span>Loading...</span>
					</div>
				</div>
			)}

			{/* Notifications */}
			{/* {notifications.length > 0 && (
				<div className='fixed top-4 right-4 z-50 space-y-2'>
					{notifications.map(notification => (
						<div
							key={notification.id}
							className={`p-3 rounded-lg shadow-lg max-w-sm ${notification.type === 'success' ? 'bg-green-500 text-white' :
									notification.type === 'error' ? 'bg-red-500 text-white' :
										notification.type === 'warning' ? 'bg-yellow-500 text-white' :
											'bg-blue-500 text-white'
								}`}
						>
							<div className='flex justify-between items-center'>
								<span className='text-sm'>{notification.message}</span>
								<button
									onClick={() => handleDismissNotification(notification.id)}
									className='ml-2 text-white hover:text-gray-200'
								>
									✕
								</button>
							</div>
						</div>
					))}
				</div>
			)} */}

			<Sidebar
				folderTree={folderTree}
				handleOpen={handleOpen}
				onSelect={handleSelect}
				onRemove={handleRemove}
				selectedFolder={selectedFolder}
				loading={foldersLoading}
			/>

			<ContentArea />

			<Modal
				isOpen={isModalOpen}
				title={formType}
				onClose={handleCloseModal}>
				<Form
					formType={formType}
					onSubmit={handleSubmit}
					selected={selectedFolder}
				/>
			</Modal>
		</div>
	);
};

export default ManagerPanel;