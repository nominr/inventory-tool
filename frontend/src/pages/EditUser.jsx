import React, { useState, useEffect } from 'react';
import axios from '../services/axios';
import { useNavigate, useParams } from 'react-router-dom';
import './EditUser.css'; // ✅ Import the CSS

const EditUser = () => {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`/users/${id}`)
      .then(res => setForm(res.data))
      .catch(() => setError('Failed to load user'));
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.put(`/users/${id}`, {
        name: form.name,
        email: form.email,
        role: form.role
      });
      navigate('/users');
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating user');
    }
  };

  if (!form) return <p>Loading...</p>;

  return (
    <div className="edit-user-container">
      <h2>Edit User</h2>
      <form onSubmit={handleSubmit}>
        {error && <p className="error-message">{error}</p>}

        <div className="form-group">
          <label>Username:</label>
          <input
            name="username"
            value={form.username}
            readOnly
          />
        </div>

        <div className="form-group">
          <label>Name:</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Email:</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Role:</label>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="barista">Barista</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit">Update</button>
          <button type="button" onClick={() => navigate('/users')}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export { EditUser };
