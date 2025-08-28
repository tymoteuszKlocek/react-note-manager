import FolderTree from './FolderTree';
import ActionButtons from './ActionButtons';
import Header from './Header';
import { type FormType, type FolderTree as FTree } from '../ManagerPanel';

type SidebarProps = {
    folderTree: FTree;
    handleOpen: (type: FormType) => void;
    onSelect: (id: number) => void;
    onRemove: () => void;

};

const Sidebar: React.FC<SidebarProps> = ({ folderTree, handleOpen, onSelect, onRemove}) => {
    return (
        <aside className='w-79 bg-gray-100 border-r border-gray-300 p-1 flex flex-col'>
            <Header />
            <ActionButtons handleOpen={(type: FormType) => handleOpen(type)} onRemove={onRemove} />
            <div className="flex-1 mt-4 overflow-y-auto">
                <FolderTree folderTree={folderTree} onSelect={(id) => onSelect(id)} />
            </div>
        </aside>
    )
}

export default Sidebar;