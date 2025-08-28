import { useEffect, useState, type FC } from 'react';
import type { Folder, File } from './ManagerPanel';

type FormProps = {
    formType: 'Add-folder' | 'Add-note';
    onSubmit: (data: any) => void; // Folder or File depending on formType
    selected?: Folder | null;
    file?: File;
}

export type FormValues = {
    // For Add-folder
    name?: string;
    parentId?: number;

    // For Add-note
    title?: string;
    tags?: string;
    description?: string;
    id?: number;
    directoryId?: number | undefined;
    position?: number;
}

const Form: FC<FormProps> = ({ formType, onSubmit, selected, file }) => {
    const [formValues, setFormValues] = useState<FormValues>({});

    useEffect(() => {
        if (formType === 'Add-folder' && selected) {
            setFormValues({
                parentId: selected.id,
                name: ''
            });
        } else if (formType === 'Add-note') {
            if (file) {
                setFormValues({
                    title: file.title,
                    tags: file.tags,
                    description: file.description,
                    id: file.id,
                    directoryId: selected?.id,
                    position: 0
                });
            } else {
                setFormValues({
                    title: '',
                    tags: '',
                    description: '',
                    directoryId: selected?.id,
                    position: 0
                });
            }

        }
    }, [formType, selected]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormValues(prev => ({ ...prev, [name]: value }));
    }

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit(formValues);
    }

    return (
        <form onSubmit={handleSubmit} className='space-y-4'>
            {formType === 'Add-folder' && (
                <div>
                    <label htmlFor='name' className='block text-sm font-medium text-gray-700'>
                        Folder Name
                    </label>
                    <input
                        id='name'
                        name='name'
                        type='text'
                        placeholder='eg. Private'
                        value={formValues.name || ''}
                        required
                        onChange={handleChange}
                        className='mt-1 block w-full border p-2 border-gray-300 rounded-md'
                    />
                </div>
            )}

            {formType === 'Add-note' && (
                <>
                    <div>
                        <label htmlFor='title' className='block text-sm font-medium text-gray-700'>
                            Note Title
                        </label>
                        <input
                            id='title'
                            name='title'
                            type='text'
                            placeholder='Note title'
                            value={formValues.title || ''}
                            required
                            onChange={handleChange}
                            className='mt-1 block w-full border p-2 border-gray-300 rounded-md'
                        />
                    </div>

                    <div>
                        <label htmlFor='tags' className='block text-sm font-medium text-gray-700'>
                            Tags
                        </label>
                        <input
                            id='tags'
                            name='tags'
                            type='text'
                            placeholder='eg. personal, work'
                            value={formValues.tags || ''}
                            onChange={handleChange}
                            className='mt-1 block w-full border p-2 border-gray-300 rounded-md'
                        />
                    </div>

                    <div>
                        <label htmlFor='description' className='block text-sm font-medium text-gray-700'>
                            Description
                        </label>
                        <textarea
                            id='description'
                            name='description'
                            placeholder='Note description'
                            value={formValues.description || ''}
                            onChange={handleChange}
                            className='mt-1 block w-full border p-2 border-gray-300 rounded-md'
                        />
                    </div>
                </>
            )}

            <div className='flex justify-end space-x-2'>
                <button
                    type='submit'
                    className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700'
                >
                    Submit
                </button>
            </div>
        </form>
    );
};

export default Form;
