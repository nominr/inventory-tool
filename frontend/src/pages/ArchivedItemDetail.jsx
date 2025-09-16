import React, { useState, useEffect } from 'react';
import axios from '../services/axios';
import { useParams, useNavigate } from 'react-router-dom';
import { formatHistoryEntry } from '../utils/formatHistoryEntry';
import './ArchivedItemDetail.css'; // ✅ Import the CSS

const ArchivedItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`/inventory/archived/${id}`)
      .then(res => setItem(res.data))
      .catch(() => setError('Failed to load archived item'));
  }, [id]);

  if (error) return <p className="error-message">{error}</p>;
  if (!item) return <p>Loading...</p>;

  return (
    <div className="archived-detail-container">
      <button className="back-button" onClick={() => navigate('/inventory/archived')}>
        Back
      </button>

      <h2>{item.name} (Archived)</h2>
      <p><strong>Type:</strong> {item.type}</p>
      <p><strong>Stock:</strong> {item.stock}</p>
      <p><strong>Status:</strong> {item.status}</p>
      <p><strong>Store:</strong> {item.store}</p>

      <h3>Change History</h3>
      <ul className="change-history">
        {item.history.map((h, idx) => (
          <li key={idx}>{formatHistoryEntry(h)}</li>
        ))}
      </ul>

      <p><strong>Deleted By:</strong> {item.deletedBy.name}</p>
      <p><strong>Deleted At:</strong> {new Date(item.deletedAt).toLocaleString()}</p>
    </div>
  );
};

export default ArchivedItemDetail;
