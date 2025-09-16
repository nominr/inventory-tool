import React, { useState, useEffect, useContext } from 'react';
import axios from '../services/axios';
import { AuthContext } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { formatHistoryEntry } from '../utils/formatHistoryEntry';
import './ItemDetail.css'; 

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const role = user?.user.role;
  const userId = user?.user.id;

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const [status, setStatus] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get(`/inventory/${id}`);
        setItem(res.data);
        setStatus(res.data.status);
      } catch (err) {
        setError('Failed to load item');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleStatusChange = async () => {
    try {
      await axios.patch(`/inventory/${id}/status`, { status });
      setItem(prev => ({ ...prev, status }));
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const handleAddNote = async () => {
    if (!noteContent.trim()) return;
    try {
      const res = await axios.patch(`/inventory/${id}/notes`, { content: noteContent });
      setItem(res.data);
      setNoteContent('');
    } catch (err) {
      setError('Failed to add note');
    }
  };

  const startEditNote = note => {
    setEditingNoteId(note._id);
    setEditingContent(note.content);
  };

  const cancelEdit = () => {
    setEditingNoteId(null);
    setEditingContent('');
  };

  const handleEditNote = async () => {
    if (!editingContent.trim()) return;
    try {
      await axios.put(`/inventory/${id}/notes/${editingNoteId}`, {
        content: editingContent,
      });
      const updated = await axios.get(`/inventory/${id}`);
      setItem(updated.data);
      cancelEdit();
    } catch (err) {
      setError('Failed to edit note');
    }
  };

  const handleDeleteNote = async noteId => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await axios.delete(`/inventory/${id}/notes/${noteId}`);
      const updated = await axios.get(`/inventory/${id}`);
      setItem(updated.data);
    } catch (err) {
      setError('Failed to delete note');
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!item) return <p>Item not found</p>;

  return (
    <div className="item-detail-container">
      <button className="toggle-history-btn" onClick={() => navigate('/inventory')}>
        Back to Inventory
      </button>

      <h2>{item.name}</h2>

      <p className="item-meta"><strong>Type:</strong> {item.type}</p>
      <p className="item-meta"><strong>Stock:</strong> {item.stock}</p>
      <p className="item-meta"><strong>Threshold:</strong> {item.threshold}</p>
      <p className="item-meta"><strong>Store:</strong> {item.store}</p>

      <p className="item-meta">
        <strong>Status:</strong>{' '}
        {(role === 'admin' || role === 'manager' || role === 'barista') ? (
          <>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="in stock">In Stock</option>
              <option value="pending delivery">Pending Delivery</option>
              <option value="re-stock needed">Re-stock Needed</option>
            </select>
            <button className="update-btn" onClick={handleStatusChange}>Update</button>
          </>
        ) : (
          item.status
        )}
      </p>

      <hr />
      <div className="notes-section">
        <h3>Notes</h3>
        {item.notes?.length === 0 && <p>No notes yet.</p>}
        <ul className="notes-list">
          {item.notes?.map(note => (
            <li key={note._id} className="note-entry">
              {editingNoteId === note._id ? (
                <>
                  <textarea
                    value={editingContent}
                    onChange={e => setEditingContent(e.target.value)}
                  />
                  <br />
                  <button className="update-btn" onClick={handleEditNote}>Save</button>
                  <button className="delete-btn" onClick={cancelEdit}>Cancel</button>
                </>
              ) : (
                <>
                  <p>{note.content}</p>
                  <p className="note-meta">
                    By: {typeof note.user === 'object' ? note.user.name : note.user} on{' '}
                    {new Date(note.date).toLocaleString()}
                  </p>
                  {(note.user === userId || (typeof note.user === 'object' && note.user._id === userId) || role === 'admin') && (
                    <>
                      <button className="edit-btn" onClick={() => startEditNote(note)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDeleteNote(note._id)}>Delete</button>
                    </>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      </div>

      {(role === 'admin' || role === 'manager' || role === 'barista') && (
        <div className="add-note-section">
          <h4>Add a Note</h4>
          <textarea
            value={noteContent}
            onChange={e => setNoteContent(e.target.value)}
          />
          <br />
          <button className="update-btn" onClick={handleAddNote}>Add Note</button>
        </div>
      )}

      <button className="toggle-history-btn" onClick={() => setShowHistory(prev => !prev)}>
        {showHistory ? 'Hide History' : 'Show History'}
      </button>

      {showHistory && (
        <div className="history-section">
          <h3>Change History</h3>
          <ul>
            {item.history.map((h, idx) => (
              <li key={idx}>{formatHistoryEntry(h)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ItemDetail;
