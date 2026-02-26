import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ArticleDetailPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [article, setArticle] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get(`/articles/${id}`)
            .then(res => setArticle(res.data))
            .catch(() => setError('Article not found'));
    }, [id]);

    const handleDelete = async () => {
        if (!window.confirm('Delete this article?')) return;
        try {
            await api.delete(`/articles/${id}`);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Delete failed');
        }
    };

    if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;
    if (!article) return <div className="container"><p>Loading...</p></div>;

    const isAuthor = user && user.id === article.author_id;

    return (
        <div className="container">
            <div className="card">
                <h1 style={{ fontSize: '1.4rem', marginBottom: 8 }}>{article.title}</h1>
                <div className="meta" style={{ marginBottom: 14 }}>
                    By <strong>{article.author}</strong>
                    {article.category && <> &nbsp;·&nbsp; {article.category}</>}
                    &nbsp;·&nbsp; {new Date(article.created_at).toLocaleDateString()}
                </div>

                {article.summary && (
                    <div className="summary-box">
                        <strong>Summary:</strong> {article.summary}
                    </div>
                )}

                <div className="article-content">{article.content}</div>

                <div className="article-actions">
                    <Link to="/" className="btn btn-secondary">← Back</Link>
                    {isAuthor && (
                        <>
                            <Link to={`/articles/${id}/edit`} className="btn btn-primary">Edit</Link>
                            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
