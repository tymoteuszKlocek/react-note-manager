import React from 'react';
import FileItem from './FileItem';
import { useAppSelector } from '../../store/hooks';
import type { File } from '../../store/types';
import {
	DragDropContext,
	Droppable,
	Draggable,
	type DropResult
} from '@hello-pangea/dnd';

type FileGridProps = {
	files: File[] | undefined;
	onEdit: (id: number) => void;
	onReorder?: (files: File[]) => void;
	onRename: (notice: File) => void;
};

const FileGrid: React.FC<FileGridProps> = ({ files = [], onEdit, onReorder, onRename }) => {
	const { loading } = useAppSelector(state => state.files);
	const { query } = useAppSelector(state => state.search);

	const handleDragEnd = (result: DropResult) => {
		if (!result.destination || !onReorder) return;

		const reordered = Array.from(files);
		const [moved] = reordered.splice(result.source.index, 1);
		reordered.splice(result.destination.index, 0, moved);

		// Update positions for consistency
		const updated = reordered.map((file, index) => ({
			...file,
			position: index,
		}));

		onReorder(updated);
	};

	const handleRename = (id: number, title: string) => {
		const selected = files.find(file => file.id === id);
		if (selected) {
			const updatedFile = { ...selected, title };
			onRename(updatedFile);
		}
	};

	// Don't allow drag and drop during search
	const isDragDisabled = !!query;

	if (loading) {
		return (
			<div className='flex items-center justify-center p-8'>
				<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500'></div>
				<span className='ml-2 text-gray-600'>Loading files...</span>
			</div>
		);
	}

	if (files.length === 0) {
		return (
			<div className='flex flex-col items-center justify-center p-8 text-gray-500'>
				<div className='text-lg mb-2'>
					{query ? 'No files match your search' : 'No files in this folder'}
				</div>
				{query && (
					<div className='text-sm'>
						Try adjusting your search terms or filters
					</div>
				)}
			</div>
		);
	}

	return (
		<div className='w-full'>
			{query && (
				<div className='mb-4 p-2 bg-blue-50 rounded text-sm text-blue-700'>
					Found {files.length} file{files.length !== 1 ? 's' : ''} matching '{query}'
					{isDragDisabled && (
						<span className='ml-2 text-xs'>(Drag & drop disabled during search)</span>
					)}
				</div>
			)}

			<DragDropContext onDragEnd={handleDragEnd}>
				<Droppable
					droppableId='file-grid'
					direction='horizontal'
					renderClone={null}
					isDropDisabled={isDragDisabled}
				>
					{(provided, snapshot) => (
						<div
							className={`flex flex-row gap-2 max-w-full flex-wrap ${snapshot.isDraggingOver ? 'bg-blue-50' : ''
								}`}
							ref={provided.innerRef}
							{...provided.droppableProps}
						>
							{files.map((file, index) => (
								<Draggable
									key={file.id}
									draggableId={file.id.toString()}
									index={index}
									isDragDisabled={isDragDisabled}
								>
									{(provided, snapshot) => (
										<div
											ref={provided.innerRef}
											{...provided.draggableProps}
											{...provided.dragHandleProps}
											className={`${snapshot.isDragging ? 'opacity-75 transform rotate-2' : ''
												} ${isDragDisabled ? 'cursor-default' : 'cursor-grab'}`}
											style={{
												...provided.draggableProps.style,
												...(snapshot.isDragging && {
													boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
												}),
											}}
										>
											<FileItem
												key={file.id}
												name={file.title}
												id={file.id}
												onEdit={onEdit}
												onRename={handleRename}
												isDragDisabled={isDragDisabled}
												file={file} // Pass full file object for additional info
											/>
										</div>
									)}
								</Draggable>
							))}
							{provided.placeholder}
						</div>
					)}
				</Droppable>
			</DragDropContext>

			<div className='mt-4 text-xs text-gray-500 text-center'>
				{files.length} file{files.length !== 1 ? 's' : ''}
				{query ? ' found' : ' in folder'}
			</div>
		</div>
	);
};

export default FileGrid;