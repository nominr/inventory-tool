import React, { useState, useEffect, useContext } from 'react';
import axios from '../services/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Inventory.css';

const Inventory = () => {
  const [items, setItems] = useState([]);
  const { user } = useContext(AuthContext);
  const role = user?.user.role;
  const navigate = useNavigate();

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await axios.get('/inventory');
      setItems(res.data);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`/inventory/${id}`);
        fetchItems();
      } catch (err) {
        console.error('Failed to delete item:', err);
      }
    }
  };

  return (
    <div className="inventory-container">
      <div className="inventory-header">
        <h1>Inventory</h1>
        {(role === 'admin' || role === 'manager') && (
          <button className="add-button" onClick={() => navigate('/inventory/add')}>
            Add Item
          </button>
        )}
      </div>

      <table className="inventory-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Stock</th>
            <th>Threshold</th>
            <th>Status</th>
            <th>Store</th>
            <th>Last Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
          <tbody>
            {items.map((item) => {
              const isLowStock = item.stock <= item.threshold;
          
              return (
                <tr key={item._id} className={isLowStock ? 'low-stock-row' : ''}>
                  <td data-label="Name">{item.name}</td>
                  <td data-label="Type">{item.type}</td>
                  <td data-label="Stock">{item.stock}</td>
                  <td data-label="Threshold">{item.threshold}</td>
                  <td data-label="Status">{item.status}</td>
                  <td data-label="Store">{item.store}</td>
                  <td data-label="Last Updated">{new Date(item.dateUpdated).toLocaleString()}</td>
                  <td data-label="Actions" className="action-buttons">
                    <button style={{ backgroundColor: '#bed9b8' }} className="view-btn" onClick={() => navigate(`/inventory/${item._id}`)}>
                      View
                    </button>

                    {role === 'admin' || role === 'manager' ? (
                      <button style={{ backgroundColor: '#d4d4a1', color: 'black' }} className="edit-btn" onClick={() => navigate(`/inventory/edit/${item._id}`)}>
                        Edit
                      </button>
                    ) : null}

                    {role === 'admin' || role === 'manager' ? (
                      <button className="delete-btn" onClick={() => handleDelete(item._id)}>
                        Delete
                      </button>
                    ) : null}
                  </td>
                </tr>
              );
      })}
          </tbody>
      </table>
    </div>
  );
};

export default Inventory;
