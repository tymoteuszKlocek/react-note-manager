import React, { useState } from "react";
import { type Folder as FolderType } from "../ManagerPanel";
import { Folder as FolderIcon } from "lucide-react";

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

  const handleBlur = () => {
    if (newName.trim() && newName !== folder.name) {
      onRename?.(folder.id, newName.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleBlur();
    if (e.key === "Escape") {
      setNewName(folder.name);
      setIsEditing(false);
    }
  };

  return (
    <li>
      <div
        className={`cursor-pointer pl-${depth * 4} py-1 rounded hover:bg-gray-200 ${
          selected === folder.id ? "bg-blue-200" : ""
        } flex items-center`}
        onClick={() => onSelect?.(folder.id)}
      >
        <FolderIcon size={20} className="mr-1" />
        {isEditing ? (
          <input
            autoFocus
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="border-b border-gray-400 focus:outline-none text-sm bg-white"
          />
        ) : (
          <span onDoubleClick={() => setIsEditing(true)}>{folder.name}</span>
        )}
      </div>

      {hasChildren && (
        <ul className="ml-4 border-l border-gray-300 pl-2">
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