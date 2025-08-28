import React from "react";
import FileItem from "./FileItem";
import type { File } from '../ManagerPanel';
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult
} from "@hello-pangea/dnd";

type FileGridProps = {
  files: File[] | undefined;
  onEdit: (id: number) => void;
  onReorder?: (files: File[]) => void;
  onRename: (notice: File) => void;
};

const FileGrid: React.FC<FileGridProps> = ({ files = [], onEdit, onReorder, onRename }) => {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const reordered = Array.from(files);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);

    // update positions for consistency
    const updated = reordered.map((file, index) => ({
      ...file,
      position: index,
    }));

    if (onReorder) {
      onReorder(updated);
    }
  };

  const handleRename = (id: number, title: string) => {
    let selected = files.find(file => file.id === id);
    if (selected) {
      selected.title = title;
      onRename(selected);
    }

  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable
        droppableId="file-grid"
        direction="horizontal"
        renderClone={null}
      >
        {(provided) => (
          <div
            className="flex flex-row gap-2 max-w-full"
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {files.map((file, index) => (
              <Draggable
                key={file.id}
                draggableId={file.id.toString()}
                index={index}
              >
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <FileItem
                      key={file.id}
                      name={file.title}
                      id={file.id}
                      onEdit={onEdit}
                      onRename={handleRename}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default FileGrid;
