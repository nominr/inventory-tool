import React, { useState, useEffect } from 'react';
import axios from '../services/axios';
import { useNavigate, useParams } from 'react-router-dom';
import './EditItem.css'; // ✅ Import the CSS

const EditItem = () => {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`/inventory/${id}`)
      .then(res => {
        const { name, type, stock, threshold, status, store } = res.data;
        setForm({ name, type, stock, threshold, status, store });
      })
      .catch(() => setError('Failed to load item'));
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.put(`/inventory/${id}`, form);
      navigate('/inventory');
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating item');
    }
  };

  if (!form) return <p>Loading...</p>;

  return (
    <div className="edit-item-container">
      <h2>Edit Item</h2>
      <form onSubmit={handleSubmit}>
        {error && <p className="error-message">{error}</p>}

        <div className="form-group">
          <label>Name:</label>
          <input name="name" value={form.name} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Type:</label>
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="syrup">Syrup</option>
            <option value="jelly">Jelly</option>
            <option value="boba">Boba</option>
            <option value="powder">Powder</option>
            <option value="creamer">Creamer</option>
            <option value="sugar">Sugar</option>
            <option value="tea">Tea</option>
            <option value="snacks">Snacks</option>
            <option value="ops">Ops</option>
          </select>
        </div>

        <div className="form-group">
          <label>Stock:</label>
          <input
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label>Threshold:</label>
          <input
            name="threshold"
            type="number"
            value={form.threshold}
            onChange={handleChange}
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label>Status:</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="in stock">In Stock</option>
            <option value="pending delivery">Pending Delivery</option>
            <option value="re-stock needed">Re-stock Needed</option>
          </select>
        </div>

        <div className="form-group">
          <label>Store:</label>
          <select name="store" value={form.store} onChange={handleChange}>
            <option value="webstauraunt">Webstauraunt</option>
            <option value="suns">Suns</option>
            <option value="GBT">GBT</option>
            <option value="web/suns">Web/Suns</option>
            <option value="amazon">Amazon</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit">Update</button>
          <button type="button" onClick={() => navigate('/inventory')}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export { EditItem };
