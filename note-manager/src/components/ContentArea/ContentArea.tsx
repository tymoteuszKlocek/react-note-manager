import SearchBar from './SearchBar';
import FileGrid from './FileGrid';
import Modal from '../UI/Modal';
import Form from '../Form';
import { useState, useEffect } from 'react';
import { type FormType } from '../ManagerPanel';
import { type Folder, type File } from '../ManagerPanel';
import { apiUrl } from '../ManagerPanel';
import type { FormValues } from '../Form';

type ContentArea = {
    files: File[] | undefined;
    selected: Folder | null;
}

const ContentArea: React.FC<ContentArea> = ({ selected }) => {

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formType, setFormType] = useState<FormType>('Add-note');
    const [notices, setNotices] = useState<File[]>([]);
    const [filteredNotices, setFilteredNotices] = useState<File[]>([]);
    const [selectedFile, setSelectedFile] = useState<File>();
    const fetchNotices = async () => {
        try {
            if (!selected) return setNotices([]);
            const resp = await fetch(apiUrl + '/notices');
            const updatedNotices = await resp.json();
            const selectedNotices = updatedNotices
                .filter((notice: File) => notice.directoryId === selected.id)
                .sort((a: File, b: File) => a.position - b.position);

            setNotices(selectedNotices);
            setFilteredNotices(selectedNotices);
        } catch (err) {
            console.error('Failed to fetch notices', err);
        }
    };

    useEffect(() => {
        fetchNotices();
    }, [selected])

    const handleEditFile = async (id: number) => {
        const note = notices.find(notice => notice.id === id);
        setSelectedFile(note);
        setIsModalOpen(true);
        setFormType('Add-note')
    }

    const handleSubmit = async (formValues: FormValues) => {
        try {
            await fetch(apiUrl + '/notices/' + formValues.id, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formValues)
            });
            setIsModalOpen(false);
            await fetchNotices();
        } catch (err) {
            console.log('error while update of the note')
        }
    }

    const handleSimpleSearch = (title: string) => {
        if (!notices) return;
        const filtered = notices.filter((note: File) => note.title.indexOf(title) >= 0);
        setFilteredNotices(filtered);
        console.log('found one', filtered)
    }

    const handleAdvancedSearch = (title: string) => {
        if (!notices) return;
        const filtered = notices.filter((note: File) => note.title.indexOf(title) >= 0 || note.description.indexOf(title) >= 0 || note.tags.indexOf(title) >= 0);
        setFilteredNotices(filtered);
    }

    const handleReorder = (updatedFiles: File[]) => {
        console.log('reorder', updatedFiles)
        setFilteredNotices(updatedFiles);
        updatedFiles.map(notice => {
            updateNotice(notice);
        });
    };

    const updateNotice = async (notice: File) => {
        try {
            await fetch(apiUrl + '/notices/' + notice.id, {
                method: 'PUT',
                headers: {
                    'content-type': 'application/json'
                },
                body: JSON.stringify(notice)
            });

            setFilteredNotices((prev) =>
                prev.map((file) => (file.id === notice.id ? { ...file, title: notice.title } : file))
            );

        } catch (err) {
            console.log(err);
        }
    }

    return (
        <main className='flex-1 p-1 bg-white overflow-y-auto overflow-x-hidden'>
            <SearchBar
                onSimpleSearch={handleSimpleSearch}
                onAdvancedSearch={handleAdvancedSearch}
                notices={notices}
            ></SearchBar>
            <FileGrid
                files={filteredNotices}
                onEdit={handleEditFile}
                onReorder={handleReorder}
                onRename={updateNotice} />
            <Modal isOpen={isModalOpen} title={formType} onClose={() => setIsModalOpen(false)}>
                <Form formType={formType}
                    onSubmit={(formValues) => handleSubmit(formValues)}
                    file={selectedFile}
                    selected={selected}></Form>
            </Modal>
        </main>
    )
}

export default ContentArea;