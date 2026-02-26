import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ArticleListPage() {
    const { user } = useAuth();
    const [articles, setArticles] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchArticles = async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (selectedCategory) params.category = selectedCategory;
            const res = await api.get('/articles', { params });
            setArticles(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
    }, []);

    useEffect(() => {
        fetchArticles();
        // eslint-disable-next-line
    }, [selectedCategory]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchArticles();
    };

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h1 style={{ fontSize: '1.4rem' }}>Articles</h1>
                {user && <Link to="/articles/new" className="btn btn-primary">+ New Article</Link>}
            </div>

            {/* Filters */}
            <form className="filters" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Search by title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
                <button className="btn btn-primary" type="submit">Search</button>
            </form>

            {/* Article List */}
            {loading ? (
                <p>Loading articles...</p>
            ) : articles.length === 0 ? (
                <p>No articles found. {user ? <Link to="/articles/new">Be the first to write one!</Link> : ''}</p>
            ) : (
                articles.map(article => (
                    <div className="card" key={article.id}>
                        <h2>
                            <Link to={`/articles/${article.id}`} style={{ color: '#2c3e50', textDecoration: 'none' }}>
                                {article.title}
                            </Link>
                        </h2>
                        {article.summary && <p style={{ marginTop: 6 }}>{article.summary}</p>}
                        <div className="meta">
                            By <strong>{article.author}</strong>
                            {article.category && <> &nbsp;·&nbsp; {article.category}</>}
                            &nbsp;·&nbsp; {new Date(article.created_at).toLocaleDateString()}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}
