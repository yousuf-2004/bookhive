import { useState } from 'react';
import { CONDITIONS, GENRES, POST_TYPES, label } from './postOptions';
import { ErrorAlert } from '../common/ui';

const EMPTY = { title: '', description: '', genre: '', condition: 'good', postType: 'lend', image: '' };

const PostForm = ({ initial, submitLabel = 'Publish', onSubmit, onCancel }) => {
    const [form, setForm] = useState({ ...EMPTY, ...initial });
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [imageOk, setImageOk] = useState(true);

    const onChange = (e) => {
        const { name, value } = e.target;
        if (name === 'image') setImageOk(true);
        setForm((f) => ({ ...f, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.description.trim()) {
            setError('Please fill in the title and description.');
            return;
        }
        setError('');
        setSaving(true);
        try {
            await onSubmit(form);
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    };

    const select = (name, title, options, withEmpty) => (
        <fieldset className="fieldset">
            <legend className="fieldset-legend">{title}</legend>
            <select name={name} value={form[name]} onChange={onChange} className="select w-full">
                {withEmpty && <option value="">Select a genre</option>}
                {options.map((o) => <option key={o} value={o}>{label(o)}</option>)}
            </select>
        </fieldset>
    );

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <fieldset className="fieldset">
                <legend className="fieldset-legend">Book title *</legend>
                <input name="title" value={form.title} onChange={onChange} maxLength={200} placeholder="e.g. The Hobbit" className="input w-full" required />
            </fieldset>
            <fieldset className="fieldset">
                <legend className="fieldset-legend">Description *</legend>
                <textarea name="description" value={form.description} onChange={onChange} maxLength={2000} rows={4} placeholder="Edition, condition details, price or lending terms…" className="textarea w-full" required />
                <p className="label justify-end">{form.description.length}/2000</p>
            </fieldset>
            <div className="grid sm:grid-cols-3 gap-x-4">
                {select('postType', 'Type *', POST_TYPES)}
                {select('condition', 'Condition', CONDITIONS)}
                {select('genre', 'Genre', GENRES, true)}
            </div>
            <fieldset className="fieldset">
                <legend className="fieldset-legend">Cover image URL</legend>
                <input name="image" type="url" value={form.image} onChange={onChange} placeholder="https://example.com/cover.jpg" className="input w-full" />
                {form.image && (imageOk ? (
                    <img src={form.image} alt="Cover preview" onError={() => setImageOk(false)} className="h-40 w-auto object-contain rounded mt-2 self-start border border-base-300" />
                ) : (
                    <p className="label text-warning">This image could not be loaded — check the URL.</p>
                ))}
            </fieldset>
            <ErrorAlert message={error} />
            <div className="flex gap-3 mt-2">
                <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                    {saving && <span className="loading loading-spinner loading-sm" />} {submitLabel}
                </button>
                {onCancel && <button type="button" onClick={onCancel} className="btn btn-ghost flex-1">Cancel</button>}
            </div>
        </form>
    );
};

export default PostForm;
