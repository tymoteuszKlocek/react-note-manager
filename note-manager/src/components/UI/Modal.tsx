import React from 'react';
import ReactDOM from 'react-dom';

type ModalProps = {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	children: React.ReactNode;
};

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
	if (!isOpen) return null;

	return ReactDOM.createPortal(
		<div
			className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
			onClick={onClose}>
			<div
				className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6 relative"
				onClick={(e) => e.stopPropagation()}>
				{/* Header */}
				<div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
					<h2
						id="modal-title"
						className="text-lg font-semibold">
						{title}
					</h2>
					<button
						className="text-gray-500 hover:text-gray-600 text leading-none bg-gray-300"
						onClick={onClose}>
						×
					</button>
				</div>

				{/* Body */}
				<main className="text-gray-700">
					{children}
				</main>
			</div>
		</div>,
		document.querySelector('#modal')!
	);
};

export default Modal;
