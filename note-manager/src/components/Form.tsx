import { useEffect, useState, type FC } from 'react';
import { useAppSelector } from '../store/hooks';
import type { Folder, File, FormType } from '../store/types';

type FormProps = {
    formType: FormType;
    onSubmit: (data: FormValues) => void;
    selected?: Folder | null;
    file?: File | null;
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
    directoryId?: number;
    position?: number;
}

const Form: FC<FormProps> = ({ formType, onSubmit, selected, file }) => {
    const { selectedFile } = useAppSelector(state => state.files);
    const [formValues, setFormValues] = useState<FormValues>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Use file prop or selectedFile from Redux
    const currentFile = file || selectedFile;

    useEffect(() => {
        if (formType === 'Add-folder' && selected) {
            setFormValues({
                parentId: selected.id,
                name: ''
            });
        } else if (formType === 'Add-note') {
            if (currentFile) {
                // Editing existing file
                setFormValues({
                    title: currentFile.title || '',
                    tags: currentFile.tags || '',
                    description: currentFile.description || '',
                    id: currentFile.id,
                    directoryId: selected?.id || currentFile.directoryId,
                    position: currentFile.position || 0
                });
            } else {
                // Creating new file
                setFormValues({
                    title: '',
                    tags: '',
                    description: '',
                    directoryId: selected?.id,
                    position: 0
                });
            }
        }
    }, [formType, selected, currentFile]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormValues(prev => ({ ...prev, [name]: value }));
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Basic validation
        if (formType === 'Add-folder' && !formValues.name?.trim()) {
            return;
        }

        if (formType === 'Add-note' && !formValues.title?.trim()) {
            return;
        }

        setIsSubmitting(true);

        try {
            await onSubmit(formValues);
        } finally {
            setIsSubmitting(false);
        }
    }

    const isEditing = formType === 'Add-note' && currentFile;

    return (
        <form onSubmit={handleSubmit} className='space-y-4'>
            {formType === 'Add-folder' && (
                <>
                    <div>
                        <label htmlFor='name' className='block text-sm font-medium text-gray-700 mb-1'>
                            Folder Name
                        </label>
                        <input
                            id='name'
                            name='name'
                            type='text'
                            placeholder='e.g. Private'
                            value={formValues.name || ''}
                            required
                            onChange={handleChange}
                            disabled={isSubmitting}
                            className='bg-gray-300 mt-1 block w-full border p-2 border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100'
                        />
                    </div>

                    {selected && (
                        <div className='text-sm text-gray-600 bg-gray-50 p-2 rounded'>
                            <strong>Parent folder:</strong> {selected.name}
                        </div>
                    )}
                </>
            )}

            {formType === 'Add-note' && (
                <>
                    <div>
                        <label htmlFor='title' className='block text-sm font-medium text-gray-700 mb-1'>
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
                            disabled={isSubmitting}
                            className='bg-gray-300 mt-1 block w-full border p-2 border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100'
                        />
                    </div>

                    <div>
                        <label htmlFor='tags' className='block text-sm font-medium text-gray-700 mb-1'>
                            Tags
                        </label>
                        <input
                            id='tags'
                            name='tags'
                            type='text'
                            placeholder='e.g. personal, work, important'
                            value={formValues.tags || ''}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            className='bg-gray-300 mt-1 block w-full border p-2 border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100'
                        />
                        <p className='text-xs text-gray-500 mt-1'>Separate tags with commas</p>
                    </div>

                    <div>
                        <label htmlFor='description' className='block text-sm font-medium text-gray-700 mb-1'>
                            Description
                        </label>
                        <textarea
                            id='description'
                            name='description'
                            placeholder='Note description'
                            value={formValues.description || ''}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            rows={4}
                            className='bg-gray-300 mt-1 block w-full border p-2 border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 resize-vertical'
                        />
                    </div>

                    {selected && (
                        <div className='text-sm text-gray-600 bg-gray-50 p-2 rounded'>
                            <strong>Folder:</strong> {selected.name}
                            {isEditing && (
                                <span className='ml-2 text-blue-600'>(Editing existing note)</span>
                            )}
                        </div>
                    )}
                </>
            )}

            <div className='flex justify-end space-x-2 pt-4 border-t'>
                <button
                    type='submit'
                    disabled={isSubmitting}
                    className={`px-4 py-2 rounded font-medium transition-colors ${isSubmitting
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                        }`}
                >
                    {isSubmitting ? (
                        <div className='flex items-center space-x-2'>
                            <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                            <span>Submitting...</span>
                        </div>
                    ) : (
                        <>
                            {formType === 'Add-folder' ? 'Create Folder' :
                                isEditing ? 'Update Note' : 'Create Note'}
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default Form;