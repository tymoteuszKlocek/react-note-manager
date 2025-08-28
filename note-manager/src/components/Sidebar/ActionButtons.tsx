import React from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {type FormType} from '../ManagerPanel';

type ActionButtonsPropos = {
  handleOpen: (type: FormType) => void;
  onRemove: () => void;
};

const ActionButtons: React.FC<ActionButtonsPropos> = ({handleOpen, onRemove}) => {
  
  return (
    <div className="flex flex-col gap-1">
      <button className="flex items-center gap-5 bg-white border p-2 rounded hover:bg-gray-50" onClick={() => handleOpen('Add-folder')}>
        <Plus size={25}/> Add (folder)
      </button>
      <button className="flex items-center gap-5 bg-white border p-2 rounded hover:bg-gray-50" onClick={() => handleOpen('Add-note')}>
        <Pencil size={25} /> Add (note)
      </button>
      <button className="flex items-center gap-5 bg-white border p-2 rounded hover:bg-gray-50" onClick={onRemove}>
        <Trash2 size={25} /> Remove
      </button>
    </div>
  );
};

export default ActionButtons;
