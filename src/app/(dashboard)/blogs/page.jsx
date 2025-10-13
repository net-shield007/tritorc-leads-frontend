"use client";
import React, { useState, useMemo, useEffect, useContext } from 'react';
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import DOMPurify from 'dompurify';
import api from '@/lib/axios';

// Use the real axios instance imported above (api from '@/lib/axios').
// Small helpers that delegate to the real API client:
const fetchBlogsApi = async () => {
    const res = await api.get('/blog');
    return res.data;
};

const fetchBlogApi = async (id) => {
    const res = await api.get(`/blog/${id}`);
    return res.data;
};

const createBlogApi = async (payload) => {
    const res = await api.post('/blog', payload);
    return res.data;
};

const updateBlogApi = async (id, payload) => {
    const res = await api.patch(`/blog/${id}`, payload);
    return res.data;
};

export { fetchBlogsApi, fetchBlogApi, createBlogApi, updateBlogApi };

export default function Blog() {
    const [view, setView] = useState('list');
    const [currentBlogId, setCurrentBlogId] = useState(null);

    const { authenticated, role } = useContext(AuthContext);
    const router = useRouter();

    useEffect(() => {
        const allowedRoles = ["superadmin", "admin", "blog-editor"];
        if (!authenticated || !allowedRoles.includes(role)) {
            router.push("/");
        }
    }, [authenticated, role, router]);

    const navigateTo = (newView, blogId = null) => {
        setCurrentBlogId(blogId);
        setView(newView);
    };

    const renderContent = () => {
        switch (view) {
            case 'create':
                return <CreateBlogForm onBlogCreated={() => navigateTo('list')} />;
            case 'view':
                return <BlogViewer blogId={currentBlogId} onBack={() => navigateTo('list')} />;
            case 'list':
            default:
                return <BlogList onSelectBlog={(id) => navigateTo('view', id)} onCreateNew={() => navigateTo('create')} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans p-4 sm:p-6 md:p-8">
            <main className="p-6 md:p-8">
                {renderContent()}
            </main>
        </div>
    );
}

function BlogList({ onSelectBlog, onCreateNew }) {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterActive, setFilterActive] = useState('all');

    const fetchBlogs = async () => {
        setLoading(true);
        try {
            const response = await fetchBlogsApi();
            setBlogs(response.data);
        } catch (err) {
            setError('Failed to load blog posts. Please try again later.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const toggleBlogStatus = async (e, blogId, currentStatus) => {
        e.stopPropagation();
        try {
            await updateBlogApi(blogId, { is_active: !currentStatus });
            await fetchBlogs();
        } catch (err) {
            console.error('Failed to toggle blog status:', err);
            alert('Failed to update blog status');
        }
    };

    const filteredBlogs = blogs.filter(blog => {
        const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterActive === 'all' ||
            (filterActive === 'active' && blog.is_active) ||
            (filterActive === 'inactive' && !blog.is_active);
        return matchesSearch && matchesFilter;
    });

    if (loading) return <p className="text-center">Loading posts...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex-1 w-full sm:w-auto">
                    <input
                        type="text"
                        placeholder="Search blogs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        value={filterActive}
                        onChange={(e) => setFilterActive(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="all">All Posts</option>
                        <option value="active">Active Only</option>
                        <option value="inactive">Inactive Only</option>
                    </select>
                    <button
                        onClick={onCreateNew}
                        className="px-6 py-2 bg-red-600 text-white font-semibold rounded-md shadow-md hover:bg-red-700 transition-all duration-200 transform hover:scale-105 whitespace-nowrap"
                    >
                        Create New Post
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {filteredBlogs.length > 0 ? (
                    filteredBlogs.map(blog => (
                        <div
                            key={blog.id}
                            onClick={() => onSelectBlog(blog.id)}
                            className="p-4 border rounded-lg hover:shadow-md hover:border-indigo-500 cursor-pointer transition-all"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <h2 className="text-xl font-bold text-red-700">{blog.title}</h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Published on: {new Date(blog.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 ml-4">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${blog.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {blog.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                    <button
                                        onClick={(e) => toggleBlogStatus(e, blog.id, blog.is_active)}
                                        className={`px-4 py-2 rounded-md font-medium transition-colors ${blog.is_active ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                                    >
                                        {blog.is_active ? 'Deactivate' : 'Activate'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-center text-gray-600 py-8">
                        {searchTerm || filterActive !== 'all' ? 'No blog posts match your filters.' : 'No blog posts yet. Be the first to create one!'}
                    </p>
                )}
            </div>
        </div>
    );
}

function BlogViewer({ blogId, onBack }) {
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!blogId) return;
        const fetchBlog = async () => {
            setLoading(true);
            try {
                const response = await fetchBlogApi(blogId);
                const sanitizedContent = DOMPurify.sanitize(response.content);
                setBlog({ ...response, content: sanitizedContent });
            } catch (err) {
                setError('Failed to load the blog post.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchBlog();
    }, [blogId]);

    if (loading) return <p className="text-center">Loading post...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;
    if (!blog) return null;

    return (
        <div>
            <button
                onClick={onBack}
                className="mb-4 px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-md hover:bg-gray-300 transition-colors"
            >
                &larr; Back to List
            </button>
            <article className="prose lg:prose-xl max-w-none">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">{blog.title}</h1>
                        <p className="text-sm text-gray-500">
                            Published on: {new Date(blog.created_at).toLocaleString()}
                        </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${blog.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {blog.is_active ? 'Active' : 'Inactive'}
                    </span>
                </div>
                <div dangerouslySetInnerHTML={{ __html: blog.content }} />
            </article>
        </div>
    );
}

function CreateBlogForm({ onBlogCreated }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const imageHandler = function () {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        const quill = this.quill; // Changed from 'this'
        input.onchange = async () => {
            const file = input.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = () => {
                    const base64Image = reader.result;
                    const range = quill.getSelection(true);
                    quill.insertEmbed(range.index, 'image', base64Image);
                };
                reader.readAsDataURL(file);
            }
        };
    };

    const modules = useMemo(() => ({
        toolbar: {
            container: [
                [{ 'header': [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                ['link', 'image', 'code-block'],
                ['clean']
            ],
            handlers: {
                image: imageHandler,
            },
        },
    }), []);

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike',
        'list', 'bullet',
        'link', 'image', 'code-block'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            setError('Title and content cannot be empty.');
            return;
        }
        setIsSubmitting(true);
        setError('');

        await createBlogApi({ title, content })
            .then(() => {
                setTitle('');
                setContent('');
                alert('Blog post created successfully!');
                if (onBlogCreated) onBlogCreated();
            })
            .catch((err) => {
                console.error('Failed to create blog post:', err);
                setError('An error occurred. Please try again.');
            })
            .finally(() => {
                setIsSubmitting(false);
            });
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Create a New Blog Post</h2>
            {error && <p className="text-red-500 bg-red-100 p-3 rounded-md">{error}</p>}
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Blog Title
                </label>
                <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Your amazing blog title"
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Content
                </label>
                <ReactQuill
                    theme="snow"
                    value={content}
                    onChange={setContent}
                    modules={modules}
                    formats={formats}
                    className="bg-white"
                    placeholder="Start writing your masterpiece..."
                />
            </div>
            <div>
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-colors"
                >
                    {isSubmitting ? 'Publishing...' : 'Publish Post'}
                </button>
            </div>
        </div>
    );
}