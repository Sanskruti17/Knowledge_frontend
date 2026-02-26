import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ArticleFormPage() {
    const { id } = useParams(); // present for edit, absent for create
    const isEdit = !!id;
    const { user } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ title: '', content: '', category_id: '' });
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Redirect if not logged in
    useEffect(() => {
        if (!user) navigate('/login');
    }, [user, navigate]);

    // Load categories
    useEffect(() => {
        api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
    }, []);

    // Load article data for edit mode
    useEffect(() => {
        if (isEdit) {
            api.get(`/articles/${id}`)
                .then(res => {
                    const a = res.data;
                    if (a.author_id !== user?.id) {
                        navigate('/'); // not the author
                        return;
                    }
                    setForm({ title: a.title, content: a.content, category_id: a.category_id || '' });
                })
                .catch(() => navigate('/'));
        }
        // eslint-disable-next-line
    }, [id]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    // Mocked AI: improve content
    const handleImprove = async () => {
        if (!form.content) return;
        setAiLoading(true);
        try {
            const res = await api.post('/ai/improve', { content: form.content });
            setForm(prev => ({ ...prev, content: res.data.improved }));
        } catch (err) {
            setError('AI improve failed');
        } finally {
            setAiLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const payload = {
                title: form.title,
                content: form.content,
                category_id: form.category_id || null
            };
            if (isEdit) {
                await api.put(`/articles/${id}`, payload);
                navigate(`/articles/${id}`);
            } else {
                const res = await api.post('/articles', payload);
                navigate(`/articles/${res.data.id}`);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: 700 }}>
            <div className="card">
                <h2 style={{ marginBottom: 20 }}>{isEdit ? 'Edit Article' : 'New Article'}</h2>
                {error && <div className="alert alert-error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Title</label>
                        <input name="title" value={form.title} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Category</label>
                        <select name="category_id" value={form.category_id} onChange={handleChange}>
                            <option value="">-- Select Category --</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Content</label>
                        <textarea name="content" value={form.content} onChange={handleChange} required />
                    </div>
                    <div>
                        <button className="btn btn-ai" type="button" onClick={handleImprove} disabled={aiLoading || !form.content}>
                            {aiLoading ? 'Improving...' : '✨ Improve with AI'}
                        </button>
                        <small style={{ marginLeft: 10, color: '#888' }}>Rewrites your content with AI</small>
                    </div>
                    <div style={{ marginTop: 16 }}>
                        <button className="btn btn-primary" type="submit" disabled={saving}>
                            {saving ? 'Saving...' : isEdit ? 'Update Article' : 'Publish Article'}
                        </button>
                        <button className="btn btn-secondary" type="button" onClick={() => navigate(-1)}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
