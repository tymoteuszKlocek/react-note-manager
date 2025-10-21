import React, { useState } from 'react';
import { FileText, Tag, Clock } from 'lucide-react';
import { Tooltip as ReactTooltip } from 'react-tooltip';
import { useAppSelector } from '../../store/hooks';
import type { File } from '../../store/types';

interface FileItemProps {
	name: string;
	id: number;
	onEdit: (id: number) => void;
	onRename: (id: number, newName: string) => void;
	isDragDisabled?: boolean;
	file?: File; // Full file object for additional info
}

const FileItem: React.FC<FileItemProps> = ({
	id,
	name,
	onEdit,
	onRename,
	isDragDisabled = false,
	file
}) => {
	const { selectedFile } = useAppSelector(state => state.files);
	const [isEditingName, setIsEditingName] = useState<boolean>(false);
	const [newName, setNewName] = useState<string>(name);

	const isSelected = selectedFile?.id === id;

	const handleBlur = () => {
		if (newName.trim() && newName !== name) {
			onRename(id, newName.trim());
		} else {
			setNewName(name); // Reset if no change or empty
		}
		setIsEditingName(false);
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter') {
			handleBlur();
		}
		if (e.key === 'Escape') {
			setNewName(name);
			setIsEditingName(false);
		}
	};

	const handleDoubleClick = () => {
		if (!isDragDisabled) {
			setNewName(name);
			setIsEditingName(true);
		}
	};

	const handleEdit = () => {
		onEdit(id);
	};

	// Format file info for tooltip
	const getTooltipContent = () => {
		if (!file) return name;

		let content = `Title: ${file.title}`;
		if (file.tags) content += `\nTags: ${file.tags}`;
		if (file.description) content += `\nDescription: ${file.description}`;
		content += `\nPosition: ${file.position}`;

		return content;
	};

	return (
		<div
			className={`flex flex-col items-center text-sm cursor-pointer max-w-[120px] p-2 rounded transition-all duration-200 ${isSelected
					? 'bg-blue-100 border-2 border-blue-300'
					: 'hover:bg-gray-50 border-2 border-transparent'
				} ${isDragDisabled ? 'opacity-75' : ''}`}
			data-tooltip-id={`file-tooltip-${id}`}
			data-tooltip-content={getTooltipContent()}
		>
			<div
				onClick={handleEdit}
				className={`w-12 h-16 bg-gray-200 rounded p-2 flex items-center justify-center text-gray-700 transition-colors duration-200 ${isSelected
						? 'bg-blue-200 text-blue-700'
						: 'hover:bg-gray-300'
					}`}
			>
				<FileText size={24} />
			</div>

			<div className='w-full mt-2'>
				{isEditingName ? (
					<input
						autoFocus
						type='text'
						value={newName}
						onChange={(e) => setNewName(e.target.value)}
						onBlur={handleBlur}
						onKeyDown={handleKeyDown}
						className='w-full border-b border-gray-400 focus:outline-none focus:border-blue-500 text-center bg-transparent text-xs'
						disabled={isDragDisabled}
					/>
				) : (
					<span
						className='block text-center text-xs leading-tight break-words cursor-pointer hover:text-blue-600'
						onDoubleClick={handleDoubleClick}
						title={name}
					>
						{name.length > 15 ? `${name.substring(0, 15)}...` : name}
					</span>
				)}
			</div>

			{file && (
				<div className='flex items-center justify-center mt-1 space-x-1'>
					{file.tags && (
						<div className='flex items-center text-gray-400'>
							<Tag size={10} />
						</div>
					)}
					<div className='flex items-center text-gray-400'>
						<Clock size={10} />
						<span className='text-xs ml-1'>{file.position}</span>
					</div>
				</div>
			)}

			<ReactTooltip
				id={`file-tooltip-${id}`}
				place='top'
				className='bg-gray-800 text-white text-xs p-3 rounded max-w-xs'
				style={{
					whiteSpace: 'pre-line',
					zIndex: 1000
				}}
			/>

			{isSelected && (
				<div className='absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white'></div>
			)}
		</div>
	);
};

export default FileItem;