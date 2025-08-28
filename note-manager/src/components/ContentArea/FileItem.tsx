import React, { useState } from "react";
import { FileText } from "lucide-react";
import { Tooltip as ReactTooltip } from "react-tooltip";

interface FileItemProps {
  name: string;
  id: number;
  onEdit: (id: number) => void;
  onRename: (id: number, newName: string) => void;
}

const FileItem: React.FC<FileItemProps> = ({ id, name, onEdit, onRename }) => {
  const [isEditingName , setIsEditingName] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');

  const handleBlur = () => {
    if (newName.trim() && newName !== name) {
      onRename(id, newName.trim());
    }
    setIsEditingName(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleBlur();
    if (e.key === "Escape") {
      setNewName(name);
      setIsEditingName(false);
    }
  };
  return (
    <div className="flex flex-col items-center text-sm cursor-pointer max-w-full"
      
      data-tooltip-id={`file-tooltip-${id}`}
      data-tooltip-content={name} >

      <div onClick={() => onEdit(id)} className="w-12 h-16 bg-gray-200 rounded p-2 flex items-center justify-center text-gray-700 hover:bg-gray-300">
        <FileText size={24} />
      </div>
      { 
      isEditingName ? 
      (<input autoFocus 
        onChange={(e) => setNewName(e.target.value)} 
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        type='text' value={newName} 
        className="w-full border-b border-gray-400 focus:outline-none text-center" />) : 
      (<span className="mt-2 text-center" onDoubleClick={() => setIsEditingName(true)}>{name}</span>)
      }
      
      <ReactTooltip
        id={`file-tooltip-${id}`}
        place="top"
        // effect="solid"
        className="bg-gray-800 text-white text-xs p-2 rounded"
      >
        {name}
      </ReactTooltip>
    </div >
  );
};

export default FileItem;
