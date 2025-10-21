import React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { type FormType, type Folder } from '../../store/types';

type ActionButtonsProps = {
	handleOpen: (type: FormType) => void;
	onRemove: () => void;
	selectedFolder?: Folder | null;
	loading?: boolean;
};

const ActionButtons: React.FC<ActionButtonsProps> = ({
	handleOpen,
	onRemove,
	selectedFolder,
	loading = false
}) => {

	const canRemove = selectedFolder && selectedFolder.id !== 1; // Can't remove root folder

	return (
		<div className='flex flex-col gap-1' onClick={(e) => e.stopPropagation()}>
			<button
				className='flex items-center gap-5 bg-white border p-2 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
				onClick={() => handleOpen('Add-folder')}
				disabled={loading}
				title='Add a new folder'>
				<Plus size={25} />
				<span>Add Folder</span>
				{loading && <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 ml-auto'></div>}
			</button>

			<button
				className='flex items-center gap-5 bg-white border p-2 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
				onClick={() => handleOpen('Add-note')}
				disabled={loading || !selectedFolder}
				title={!selectedFolder ? 'Select a folder first' : 'Add a new note'}>
				<Pencil size={25} />
				<span>Add Note</span>
				{loading && <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 ml-auto'></div>}
			</button>

			<button
				className={`flex items-center gap-5 border p-2 rounded transition-colors ${canRemove && !loading
					? 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
					: 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
					}`}
				onClick={onRemove}
				disabled={loading || !canRemove}
				title={
					!selectedFolder ? 'Select a folder first' :
						selectedFolder.id === 1 ? 'Cannot remove root folder' :
							'Remove selected folder'
				}>
				<Trash2 size={25} />
				<span>Remove</span>
				{loading && <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-red-500 ml-auto'></div>}
			</button>

			{selectedFolder && (
				<div className='mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm'>
					<div className='font-medium text-blue-800'>Selected:</div>
					<div className='text-blue-600 truncate'>{selectedFolder.name}</div>
				</div>
			)}
		</div>
	);
};

export default ActionButtons;