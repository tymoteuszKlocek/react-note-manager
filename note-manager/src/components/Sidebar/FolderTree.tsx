import React, { useMemo, useEffect } from "react";
import { type Folder as FolderType } from "../../store/types";
import { useAppDispatch } from '../../store/hooks';
import { updateFolder } from '../../store/slices/foldersSlice';
import { addNotification } from '../../store/slices/uiSlice';
import FolderNode from './FolderNode';

type FolderTreeProps = {
	folderTree: FolderType[];
	onSelect?: (id: number) => void;
	selectedFolder?: FolderType | null;
};

// Build tree from flat structure
function buildTree(flatFolders: FolderType[], parentId: number): (FolderType & { children?: FolderType[] })[] {
	return flatFolders
		.filter(folder => folder.parentId === parentId)
		.map(folder => ({
			...folder,
			children: buildTree(flatFolders, folder.id)
		}));
}

// Main FolderTree
const FolderTree: React.FC<FolderTreeProps> = ({
	folderTree,
	onSelect,
	selectedFolder
}) => {
	const dispatch = useAppDispatch();
	const tree = useMemo(() => buildTree(folderTree, 1), [folderTree]);
	// console.log(folderTree, 'tree', tree)
	// Handle folder renaming
	const handleRename = async (id: number, newName: string) => {
		if (id === 1) {
			dispatch(addNotification({
				type: 'error',
				message: 'Cannot rename root folder'
			}));
			return;
		}

		try {
			const folder = folderTree.find(f => f.id === id);
			if (!folder) return;

			await dispatch(updateFolder({
				id,
				name: newName,
				parentId: folder.parentId
			})).unwrap();

			dispatch(addNotification({
				type: 'success',
				message: 'Folder renamed successfully'
			}));
		} catch (error) {
			dispatch(addNotification({
				type: 'error',
				message: 'Failed to rename folder'
			}));
		}
	};

	// Auto-select root folder if none selected and folders are loaded
	useEffect(() => {
		if (!selectedFolder && folderTree.length > 0) {
			const rootFolder = folderTree.find(f => f.id === 1);
			if (rootFolder) {
				onSelect?.(1);
			}
		}
	}, [folderTree, selectedFolder, onSelect]);

	if (folderTree.length === 0) {
		return (
			<div className="text-center text-gray-500 py-4">
				<div className="text-sm">No folders found</div>
			</div>
		);
	}

	return (
		<div className="folder-tree">
			<ul className="text-sm space-y-1">
				{tree.map((folder) => (
					<FolderNode
						key={folder.id}
						folder={folder}
						depth={0}
						selected={selectedFolder?.id || null}
						onSelect={(id) => {
							onSelect?.(id);
						}}
						onRename={handleRename}
					/>
				))}
			</ul>
		</div>
	);
};

export default FolderTree;