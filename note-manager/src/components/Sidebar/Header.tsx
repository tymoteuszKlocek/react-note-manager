import React from "react";
import { useAppSelector } from '../../store/hooks';
import { FolderTree, FileText } from 'lucide-react';

const Header: React.FC = () => {
	const { folderTree, selectedFolder, loading } = useAppSelector(state => state.folders);
	const { files } = useAppSelector(state => state.files);

	const totalFolders = folderTree.length;
	const totalFiles = files.length;

	return (
		<div className="mb-4">
			<h2 className="text-xl font-semibold text-gray-800 mb-2">File Manager</h2>

			{/* Stats */}
			<div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
				<div className="flex items-center gap-1">
					<FolderTree size={16} />
					<span>{totalFolders} folders</span>
				</div>
				<div className="flex items-center gap-1">
					<FileText size={16} />
					<span>{totalFiles} files</span>
				</div>
			</div>

			{/* Current folder indicator */}
			{selectedFolder && (
				<div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-200">
					<span className="font-medium">Current:</span> {selectedFolder.name}
				</div>
			)}

			{/* Loading indicator */}
			{loading && (
				<div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
					<div className="animate-spin rounded-full h-3 w-3 border-b border-gray-400"></div>
					<span>Loading...</span>
				</div>
			)}
		</div>
	);
};

export default Header;
