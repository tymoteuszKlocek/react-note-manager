import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar/Sidebar';
import ContentArea from './ContentArea/ContentArea';
import Modal from './UI/Modal';
import Form from './Form';
import { type FormValues } from './Form';

export type Folder = {
    id: number;
    name: string;
    parentId?: number;
    files?: File[];
};

export type File = {
    id: number;
    directoryId: number;
    position: number;
    title: string;
    tags: string;
    description: string;
};

export type FolderTree = Folder[];
export type FormType = 'Add-folder' | 'Add-note';
export const apiUrl = 'http://localhost:3000';

const ManagerPanel: React.FC = () => {

    const initialFolderTree: Folder[] = [
        { id: 1, name: 'Main' },
        { id: 2, name: 'Corporate', parentId: 1 },
        { id: 3, name: 'Private', parentId: 1 },
        { id: 4, name: 'Hobby', parentId: 1 },
        { id: 5, name: 'Family', parentId: 3 },
        { id: 6, name: 'Passwords', parentId: 3 },
        { id: 7, name: 'Photography', parentId: 4 },
        { id: 8, name: 'Travel Plans', parentId: 4 },
        { id: 9, name: 'Projects', parentId: 2 },
        { id: 10, name: 'Reports', parentId: 2 }
    ];

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formType, setFormType] = useState<FormType>('Add-folder');
    const [folderTree, setFolderTree] = useState<FolderTree>(initialFolderTree);
    const [selected, setSelected] = useState<Folder | null>(null);

    const fetchFolders = async () => {
        try {
            const resp = await fetch(apiUrl + '/directories');
            const updatedFolders = await resp.json();
            setFolderTree(updatedFolders);
        } catch (err) {
            console.error('Failed to fetch folders', err);
        }

    }
    useEffect(() => {
        fetchFolders();
    }, [])

    const handleOpen = (type: FormType) => {
        setFormType(type);
        setIsModalOpen(true);
    };

    const handleSubmit = async (data: FormValues) => {
        const parentId = selected?.id || 1 // Ensure root is 1
        if (formType === 'Add-folder') {
            try {

                const resp = await fetch(apiUrl + '/directories', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: data.name,
                        parentId: parentId
                    })
                });

                if (resp.ok) {
                    await fetchFolders();
                    handleSelect(parentId);
                } else {
                    console.error('Failed to add folder');
                }
            } catch (err) {
                console.error(err);
            }
        } else if (formType === 'Add-note' && selected) {

            const noteData = {
                directoryId: parentId,
                title: data.title,
                tags: data.tags,
                description: data.description,
                position: 0
            };

            try {
                const resp = await fetch(apiUrl + '/notices', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(noteData)
                });

                if (resp.ok) {
                    await fetchFolders();
                    handleSelect(parentId);
                }

            } catch (err) {
                console.error(err);
            }
        }

        setIsModalOpen(false);
    };

    const handleSelect = (selectedId: number) => {
        const selectedFolder = findFolderById(selectedId, folderTree);
        if (selectedFolder) setSelected({...selectedFolder});
        else setSelected(null);
    };

    const findFolderById = (id: number, folderTree: FolderTree): Folder | null => {
        const folder = folderTree.find(folder => folder.id === id);
        return folder || null;
    };

    const handleRemove = async () => {
        if (!selected) return;
        try {
            const id = selected.id;
            const resp = await fetch(apiUrl + '/directories/' + id.toString(), {
                method: 'DELETE'
            });

            if (resp.ok) {
                await fetchFolders();
                setSelected(null);
            }
        } catch (err) {
            console.error('failed in remove ', err);
        }
    }

    return (
        <div className='flex h-screen w-screen fonts-sans p-5'>
            <Sidebar
                folderTree={folderTree}
                handleOpen={handleOpen}
                onSelect={handleSelect}
                onRemove={handleRemove}
            />
            <ContentArea files={selected?.files} selected={selected}/>
            <Modal isOpen={isModalOpen} title={formType} onClose={() => setIsModalOpen(false)}>
                <Form
                    formType={formType}
                    onSubmit={handleSubmit}
                    selected={selected}
                />
            </Modal>
        </div>
    );
};

export default ManagerPanel;
