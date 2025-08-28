import React, { type FC } from 'react';
import ReactDOM from 'react-dom';


type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
};

const Modal: FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      data-testid="modal-overlay"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6 relative"
        data-testid="modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
          <h2
            id="modal-title"
            data-testid="modal-title"
            className="text-lg font-semibold"
          >
            {title}
          </h2>
          <button
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            data-testid="modal-close-button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <main
          className="text-gray-700"
          data-testid="modal-body"
        >
          {children}
        </main>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
