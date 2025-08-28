import React, { useState, useMemo } from "react";
import { type Folder as FolderType } from "../ManagerPanel";
import FolderNode from './FolderNode';

type FolderTreeProps = {
  folderTree: FolderType[];
  onSelect?: (id: number) => void;
  onRename?: (id: number, newName: string) => void; // callback for renaming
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
const FolderTree: React.FC<FolderTreeProps> = ({ folderTree, onSelect, onRename }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const tree = useMemo(() => buildTree(folderTree, 1), [folderTree]);

  // console.log('tree', tree)

  return (
    <ul className="text-sm space-y-1">
      {tree.map((folder) => (
        <FolderNode
          key={folder.id}
          folder={folder}
          depth={0}
          selected={selected}
          onSelect={(id) => {
            setSelected(id);
            onSelect?.(id);
          }}
          onRename={onRename}
        />
      ))}
    </ul>
  );
};

export default FolderTree;


