import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { MessageSquare, Heart, Send, Tag, Trash2, Plus, Sparkles, Filter } from 'lucide-react';

const StudentForum = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Post inputs
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [image, setImage] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  
  // Comment inputs (keyed by post ID)
  const [commentInputs, setCommentInputs] = useState({});
  const [activeCommentsPostId, setActiveCommentsPostId] = useState(null);
  
  // Selected tag filter
  const [selectedTag, setSelectedTag] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchPosts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/forum/posts?audience=student', {
        headers: {
          Authorization: `Bearer ${token || ''}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (err) {
      console.error('Error fetching forum posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [token]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setImage(data.url);
      } else {
        setErrorMsg(data.message || 'Image upload failed');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate('/login');
      return;
    }

    if (!newTitle || !newContent) {
      setErrorMsg('Title and Content are required.');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/forum/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          audience: 'student',
          tags: newTags ? newTags.split(',').map(t => t.trim()) : [],
          image: image,
        }),
      });

      if (response.ok) {
        setNewTitle('');
        setNewContent('');
        setNewTags('');
        setImage('');
        setShowAddForm(false);
        setErrorMsg('');
        fetchPosts();
      } else {
        const data = await response.json();
        setErrorMsg(data.message || 'Failed to create post');
      }
    } catch (err) {
      console.error('Error creating post:', err);
    }
  };

  const handleLike = async (postId) => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/forum/posts/${postId}/like`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchPosts();
      }
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  const handleAddComment = async (postId) => {
    if (!token) {
      navigate('/login');
      return;
    }

    const content = commentInputs[postId];
    if (!content) return;

    try {
      const response = await fetch(`http://localhost:5000/api/forum/posts/${postId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (response.ok) {
        setCommentInputs({ ...commentInputs, [postId]: '' });
        fetchPosts();
      }
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      const response = await fetch(`http://localhost:5000/api/forum/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchPosts();
      }
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  const allTags = Array.from(new Set(posts.flatMap(p => p.tags || [])));
  const filteredPosts = selectedTag ? posts.filter(p => p.tags.includes(selectedTag)) : posts;

  return (
    <main style={{ minHeight: '85vh', paddingTop: '100px', paddingBottom: '60px' }}>
      <div className="container">
        
        {/* Guest Read-Only Banner */}
        {!user && (
          <div style={{ background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: 'var(--radius-md)', padding: '14px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <span style={{ fontSize: '0.88rem', color: '#93C5FD', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🔒 <strong>Read-Only Mode:</strong> You are viewing the community forum as a guest. Log in to start threads, post comments, or like discussions.
            </span>
            <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ padding: '6px 16px', fontSize: '0.8rem', fontWeight: 800 }}>
              Log In to Participate
            </button>
          </div>
        )}

        {/* Forum Banner Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="section-title" style={{ margin: 0, textAlign: 'left' }}>Student <span>Forum</span></h1>
            <p className="section-subtitle" style={{ margin: '8px 0 0 0', textAlign: 'left' }}>Collaborate with peers, ask questions, and download worksheets.</p>
          </div>
          <button 
            onClick={() => {
              if (!user) navigate('/login');
              else setShowAddForm(!showAddForm);
            }} 
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} /> Create Thread
          </button>
        </div>

        {/* Tag Filters */}
        {allTags.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '24px', padding: '16px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-light)' }}>
              <Filter size={14} /> Filter Tag:
            </span>
            <button 
              onClick={() => setSelectedTag('')} 
              style={{ padding: '6px 12px', background: !selectedTag ? 'var(--secondary-color)' : 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-full)', color: 'var(--text-main)', cursor: 'pointer', fontSize: '0.8rem' }}
            >
              All Topics
            </button>
            {allTags.map(tag => (
              <button 
                key={tag}
                onClick={() => setSelectedTag(tag)} 
                style={{ padding: '6px 12px', background: selectedTag === tag ? 'var(--secondary-color)' : 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-full)', color: 'var(--text-main)', cursor: 'pointer', fontSize: '0.8rem' }}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Add Thread Form */}
        {showAddForm && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '32px', boxShadow: 'var(--shadow-glow-emerald)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
              <Sparkles size={18} style={{ color: 'var(--secondary-color)' }} /> Start a Discussion
            </h3>

            {errorMsg && (
              <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', color: '#f87171', fontSize: '0.85rem', marginBottom: '16px' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreatePost} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Thread Title</label>
                <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="e.g. How to solve quadratic shortcuts?" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Discussion Description</label>
                <textarea rows="4" value={newContent} onChange={(e) => setNewContent(e.target.value)} required style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none', resize: 'vertical' }} placeholder="Explain your question or feedback..." />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Tags (comma-separated)</label>
                <input type="text" value={newTags} onChange={(e) => setNewTags(e.target.value)} style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="e.g. math, brac, shortcuts" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Attach Image (Optional)</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.9rem' }} />
                {uploadingImage && <small style={{ color: 'var(--secondary-color)', display: 'block', marginTop: '4px' }}>Uploading to Cloudinary...</small>}
                {image && (
                  <div style={{ marginTop: '12px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)', maxWidth: '200px', maxHeight: '150px' }}>
                    <img src={image} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowAddForm(false)} className="btn btn-secondary" style={{ padding: '10px 20px' }}>Cancel</button>
                <button type="submit" disabled={uploadingImage} className="btn btn-primary" style={{ padding: '10px 20px' }}>Post Thread</button>
              </div>
            </form>
          </div>
        )}

        {/* Thread lists */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>Loading discussion threads...</div>
        ) : filteredPosts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No discussion threads found. Be the first to start a conversation!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {filteredPosts.map(post => (
              <div 
                key={post._id} 
                style={{ 
                  background: 'var(--bg-card)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: 'var(--radius-lg)', 
                  padding: '24px', 
                  position: 'relative',
                  transition: 'border var(--transition-fast)'
                }}
                className="forum-post-card"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary-color)', fontWeight: 'bold', fontSize: '1rem' }}>
                      {post.author?.name ? post.author.name[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                      <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>{post.author?.name || 'Deleted User'}</strong>
                      <span style={{ fontSize: '0.75rem', background: post.author?.role === 'student' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)', color: post.author?.role === 'student' ? 'var(--secondary-color)' : 'var(--cta-color)', padding: '2px 8px', borderRadius: 'var(--radius-full)', marginLeft: '8px', border: '1px solid currentColor' }}>
                        {post.author?.role || 'user'}
                      </span>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '2px' }}>
                        {new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>

                  {user && (user._id === post.author?._id || user.role === 'admin' || user.role === 'teacher') && (
                    <button 
                      onClick={() => handleDelete(post._id)} 
                      style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', transition: 'color var(--transition-fast)' }}
                      title="Delete thread"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 8px 0', color: 'var(--text-main)' }}>{post.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 16px 0', whiteSpace: 'pre-wrap' }}>{post.content}</p>

                {post.image && (
                  <div style={{ marginBottom: '16px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-color)', maxWidth: '100%', maxHeight: '400px', display: 'flex', justifyContent: 'center', background: 'rgba(0,0,0,0.03)' }}>
                    <img src={post.image} alt="Attachment" style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
                  </div>
                )}

                {/* Post Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {post.tags.map(tag => (
                      <span key={tag} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--accent-color)', background: 'rgba(34, 197, 94, 0.05)', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(34,197,94,0.1)' }}>
                        <Tag size={10} /> {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer Controls */}
                <div style={{ display: 'flex', gap: '24px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px', fontSize: '0.85rem' }}>
                  <button 
                    onClick={() => handleLike(post._id)} 
                    style={{ background: 'none', border: 'none', color: post.likes?.includes(user?._id) ? 'var(--secondary-color)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem' }}
                  >
                    <Heart size={16} fill={post.likes?.includes(user?._id) ? 'var(--secondary-color)' : 'none'} />
                    <span>{post.likes?.length || 0} Likes</span>
                  </button>

                  <button 
                    onClick={() => setActiveCommentsPostId(activeCommentsPostId === post._id ? null : post._id)} 
                    style={{ background: 'none', border: 'none', color: activeCommentsPostId === post._id ? 'var(--secondary-color)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem' }}
                  >
                    <MessageSquare size={16} />
                    <span>{post.comments?.length || 0} Comments</span>
                  </button>
                </div>

                {/* Comments Block */}
                {activeCommentsPostId === post._id && (
                  <div style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                    {/* Comments List */}
                    {post.comments && post.comments.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                        {post.comments.map((comment, cIndex) => (
                          <div key={cIndex} style={{ display: 'flex', gap: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 'bold' }}>
                              {comment.author?.name ? comment.author.name[0].toUpperCase() : 'U'}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <div>
                                  <strong style={{ color: 'var(--text-main)', fontSize: '0.88rem' }}>{comment.author?.name || 'Deleted User'}</strong>
                                  <span style={{ fontSize: '0.7rem', color: comment.author?.role === 'student' ? 'var(--secondary-color)' : 'var(--cta-color)', marginLeft: '6px' }}>({comment.author?.role || 'user'})</span>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5' }}>{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Comment input */}
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <input 
                        type="text" 
                        value={commentInputs[post._id] || ''} 
                        onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                        onClick={() => {
                          if (!user) navigate('/login');
                        }}
                        style={{ flex: 1, padding: '10px 14px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none', fontSize: '0.88rem', cursor: !user ? 'pointer' : 'text' }}
                        placeholder={user ? "Write a response..." : "Click here to Log In & respond..."}
                        readOnly={!user}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post._id);
                        }}
                      />
                      <button 
                        onClick={() => {
                          if (!user) navigate('/login');
                          else handleAddComment(post._id);
                        }}
                        disabled={user && !commentInputs[post._id]}
                        className="btn btn-primary"
                        style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)' }}
                      >
                        <Send size={14} />
                      </button>
                    </div>
                  </div>
                )}

              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
};

export default StudentForum;
