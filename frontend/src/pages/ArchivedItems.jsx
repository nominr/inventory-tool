import React, { useState, useEffect } from 'react';
import axios from '../services/axios';
import { useNavigate } from 'react-router-dom';
import './ArchivedItems.css'; // ✅ Import the stylesheet

const ArchivedItems = () => {
  const [archived, setArchived] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/inventory/archived')
      .then(res => setArchived(res.data))
      .catch(() => setError('Failed to load archived items'));
  }, []);

  return (
    <div className="archived-container">
      <h1>Archived Items</h1>
      {error && <p className="error-message">{error}</p>}
      <table className="archived-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Deleted By</th>
            <th>Deleted At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {archived.map(item => (
            <tr key={item._id}>
              <td data-label="Name">{item.name}</td>
              <td data-label="Deleted By">{item.deletedBy.name}</td>
              <td data-label="Deleted At">{new Date(item.deletedAt).toLocaleString()}</td>
              <td data-label="Actions">
                <button
                  className="view-button"
                  onClick={() => navigate(`/inventory/archived/${item.originalId}`)}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
};

export default ArchivedItems;
