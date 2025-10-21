export type File = {
	id: number;
	directoryId: number;
	position: number;
	title: string;
	tags: string;
	description: string;
};

export type Folder = {
	id: number;
	name: string;
	parentId?: number;
	files?: File[];
};

export type FolderTree = Folder[];

export type FormType = 'Add-folder' | 'Add-note';

export interface Notification {
	id: string;
	type: 'success' | 'error' | 'warning' | 'info';
	message: string;
	timestamp: number;
}
