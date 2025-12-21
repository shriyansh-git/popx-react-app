import { useState, useEffect } from 'react';
import axios from 'axios';
import NoteCard from '../components/NoteCard';
import { useNavigate } from 'react-router-dom';
import { Crown, LogOut, Plus } from 'lucide-react';

const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState(null); // For editing
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: { Authorization: `Bearer ${token}` }
  });

  useEffect(() => {
    fetchNotes();
    fetchUser();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await api.get('/notes');
      setNotes(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const fetchUser = async () => {
    try {
      const res = await api.get('/user/me');
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
    } catch (err) {
      console.error("Failed to fetch user");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/auth');
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (currentNote) {
        await api.put(`/notes/${currentNote.id}`, formData);
      } else {
        await api.post('/notes', formData);
      }
      setIsModalOpen(false);
      setCurrentNote(null);
      setFormData({ title: '', content: '' });
      fetchNotes();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save note");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await api.delete(`/notes/${id}`);
      fetchNotes();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete");
    }
  };

  const handleUpgrade = async () => {
    try {
      const res = await api.post('/user/upgrade');
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      alert("Upgraded to Premium! Enjoy unlimited features.");
    } catch (err) {
      alert("Upgrade failed");
    }
  };

  const openModal = (note = null) => {
    if (note) {
      setCurrentNote(note);
      setFormData({ title: note.title, content: note.content });
    } else {
      setCurrentNote(null);
      setFormData({ title: '', content: '' });
    }
    setIsModalOpen(true);
  };

  const isPremium = user.plan === 'premium';
  const canAddNote = isPremium || notes.length < 5;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, background: 'linear-gradient(to right, var(--accent), #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          TeamNotes
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {!isPremium && (
            <button
              onClick={handleUpgrade}
              style={{ background: 'linear-gradient(45deg, #fbbf24, #d97706)', color: 'black', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Crown size={18} /> Upgrade to Premium
            </button>
          )}
          {isPremium && <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Crown size={18} /> Premium</span>}

          <button onClick={handleLogout} style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && <div style={{ background: 'var(--danger)', color: 'white', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

      {/* Actions */}
      <div style={{ marginBottom: '2rem' }}>
        <button
          onClick={() => openModal()}
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: canAddNote ? 1 : 0.5, cursor: canAddNote ? 'pointer' : 'not-allowed' }}
          disabled={!canAddNote}
          title={canAddNote ? "Create Note" : "Upgrade to create more notes"}
        >
          <Plus size={20} /> Create Note
        </button>
        {!isPremium && <span style={{ marginLeft: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{notes.length} / 5 notes used</span>}
      </div>

      {/* Notes Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {notes.map(note => (
          <NoteCard
            key={note.id}
            note={note}
            onDelete={handleDelete}
            onUpdate={openModal}
            isPremium={isPremium}
          />
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
            <h2 style={{ marginTop: 0 }}>{currentNote ? 'Edit Note' : 'New Note'}</h2>
            <form onSubmit={handleSaveNote}>
              <input
                className="input"
                placeholder="Title"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <textarea
                className="input"
                placeholder="Content"
                rows={5}
                value={formData.content}
                onChange={e => setFormData({ ...formData, content: e.target.value })}
                style={{ fontFamily: 'inherit', resize: 'vertical' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-secondary)' }}>Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
