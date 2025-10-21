import React, { useState } from 'react';
import { type Folder as FolderType } from '../../store/types';
import { Folder as FolderIcon, FolderOpen } from 'lucide-react';

const FolderNode: React.FC<{
	folder: FolderType & { children?: FolderType[] };
	depth: number;
	selected: number | null;
	onSelect?: (id: number) => void;
	onRename?: (id: number, newName: string) => void;
}> = ({ folder, depth, selected, onSelect, onRename }) => {
	const hasChildren = folder.children && folder.children.length > 0;
	const [isEditing, setIsEditing] = useState(false);
	const [newName, setNewName] = useState(folder.name);
	const [isExpanded, setIsExpanded] = useState(true); // Start expanded
	const isSelected = selected === folder.id;
	const isRoot = folder.id === 1;

	const handleBlur = () => {
		if (newName.trim() && newName !== folder.name && !isRoot) {
			onRename?.(folder.id, newName.trim());
		} else {
			setNewName(folder.name); // Reset if invalid
		}
		setIsEditing(false);
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			handleBlur();
		}
		if (e.key === 'Escape') {
			setNewName(folder.name);
			setIsEditing(false);
		}
	};

	const handleDoubleClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (!isRoot) {
			setIsEditing(true);
		}
	};

	const handleClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		onSelect?.(folder.id);
		if (hasChildren) {
			setIsExpanded(!isExpanded);
		}
	};

	const paddingLeft = depth * 16; // 16px per level

	return (
		<li>
			<div
				className={`cursor-pointer py-2 px-2 rounded transition-colors flex items-center group ${isSelected
						? 'bg-blue-100 border-l-4 border-blue-500 text-blue-800'
						: 'hover:bg-gray-200'
					}`}
				style={{ paddingLeft: `${paddingLeft + 8}px` }}
				onClick={handleClick}
				title={isRoot ? 'Root folder (cannot be renamed)' : `Double-click to rename '${folder.name}'`}>
				{/* Folder Icon */}
				<div className='flex items-center mr-2'>
					{hasChildren && (
						<button
							className='mr-1 p-0.5 rounded hover:bg-gray-300 transition-colors'
							onClick={(e) => {
								e.stopPropagation();
								setIsExpanded(!isExpanded);
							}}>
							<span className={`text-xs transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
								▶
							</span>
						</button>
					)}
					{isSelected && hasChildren ? (
						<FolderOpen size={18} className='text-blue-600' />
					) : (
						<FolderIcon size={18} className={isSelected ? 'text-blue-600' : 'text-gray-600'} />
					)}
				</div>

				{/* Folder Name */}
				<div className='flex-1 min-w-0'>
					{isEditing ? (
						<input
							autoFocus
							type='text'
							value={newName}
							onChange={(e) => setNewName(e.target.value)}
							onBlur={handleBlur}
							onKeyDown={handleKeyDown}
							className='w-full border-b-2 border-blue-400 focus:outline-none text-sm bg-transparent font-medium'
							onClick={(e) => e.stopPropagation()}
						/>
					) : (
						<span
							onDoubleClick={handleDoubleClick}
							className={`text-sm font-medium truncate block ${isSelected ? 'text-blue-800' : 'text-gray-800'
								} ${!isRoot ? 'hover:text-blue-600' : ''}`}>
							{folder.name}
							{isRoot && (
								<span className='ml-1 text-xs text-gray-500'>(Root)</span>
							)}
						</span>
					)}
				</div>

				{/* File count indicator */}
				{folder.files && folder.files.length > 0 && (
					<span className={`text-xs px-2 py-0.5 rounded-full ml-2 ${isSelected
							? 'bg-blue-200 text-blue-700'
							: 'bg-gray-200 text-gray-600'
						}`}>
						{folder.files.length}
					</span>
				)}
			</div>

			{/* Children */}
			{hasChildren && isExpanded && (
				<ul className='ml-2 border-l border-gray-200'>
					{folder.children!.map((child) => (
						<FolderNode
							key={child.id}
							folder={child}
							depth={depth + 1}
							selected={selected}
							onSelect={onSelect}
							onRename={onRename}
						/>
					))}
				</ul>
			)}
		</li>
	);
};

export default FolderNode;