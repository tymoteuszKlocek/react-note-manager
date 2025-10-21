import React from 'react';
import FolderTree from './FolderTree';
import ActionButtons from './ActionButtons';
import Header from './Header';
import { type FormType, type FolderTree as FTree, type Folder } from '../../store/types';

type SidebarProps = {
    folderTree: FTree;
    handleOpen: (type: FormType) => void;
    onSelect: (id: number) => void;
    onRemove: () => void;
    selectedFolder?: Folder | null;
    loading?: boolean;
};

const Sidebar: React.FC<SidebarProps> = ({
    folderTree,
    handleOpen,
    onSelect,
    onRemove,
    selectedFolder,
    loading = false
}) => {
    return (
        <aside className='w-79 bg-gray-200 border-r border-gray-300 p-1 flex flex-col' onClick={() => onSelect(1)} >
            <Header />
            <ActionButtons
                handleOpen={(type: FormType) => handleOpen(type)}
                onRemove={onRemove}
                selectedFolder={selectedFolder}
                loading={loading}
            />
            <div className="flex-1 mt-4 overflow-y-auto">
                {loading ? (
                    <div className="flex items-center justify-center p-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                        <span className="ml-2 text-gray-600">Loading folders...</span>
                    </div>
                ) : (
                    <FolderTree
                        folderTree={folderTree}
                        onSelect={(id) => onSelect(id)}
                        selectedFolder={selectedFolder}
                    />
                )}
            </div>
        </aside>
    );
};

export default Sidebar;