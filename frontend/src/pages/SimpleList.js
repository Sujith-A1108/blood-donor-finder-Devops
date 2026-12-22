import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/donors';
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

function SimpleList() {
  // State for donor list
  const [donors, setDonors] = useState([]);

  // State for registration form
  const [form, setForm] = useState({ name: '', bloodGroup: 'O+', city: '', phone: '' });

  // State for search filters
  const [searchGroup, setSearchGroup] = useState('');
  const [searchCity, setSearchCity] = useState('');

  // Fetch donors from backend
  const fetchDonors = async () => {
    const res = await axios.get(API_URL, {
      params: { bloodGroup: searchGroup, city: searchCity },
    });
    setDonors(res.data);
  };

  // Load donors on page load and whenever filters change
  useEffect(() => {
    fetchDonors();
  }, [searchGroup, searchCity]);

  // Handle donor registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post(API_URL, form);
    setForm({ name: '', bloodGroup: 'O+', city: '', phone: '' }); // Reset form
    fetchDonors(); // Refresh list
  };

  return (
    <div style={{ maxWidth: '650px', margin: '30px auto', fontFamily: 'sans-serif', padding: '0 15px' }}>
      <h2 style={{ color: '#c0392b' }}>🩸 Blood Donor Finder</h2>

      {/* REGISTER DONOR FORM */}
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '10px', marginBottom: '30px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h4 style={{ margin: 0 }}>Register as a Donor</h4>
        <input
          type="text"
          placeholder="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="City (e.g., Mysuru)"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          required
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
        />
        <button type="submit" style={{ background: '#c0392b', color: '#fff', padding: '10px', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          Add Donor
        </button>
      </form>

      {/* SEARCH FILTERS */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <select value={searchGroup} onChange={(e) => setSearchGroup(e.target.value)} style={{ padding: '8px' }}>
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Filter by city..."
          value={searchCity}
          onChange={(e) => setSearchCity(e.target.value)}
          style={{ flex: 1, padding: '8px' }}
        />
      </div>

      {/* DONOR LIST */}
      <div>
        <h4>Available Donors ({donors.length})</h4>
        {donors.length === 0 ? (
          <p style={{ color: '#777' }}>No matching donors found.</p>
        ) : (
          donors.map((donor) => (
            <div key={donor._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', borderBottom: '1px solid #eee' }}>
              <div>
                <strong>{donor.name}</strong> — <span>{donor.city}</span>
                <div style={{ fontSize: '14px', color: '#555' }}>📞 {donor.phone}</div>
              </div>
              <span style={{ background: '#fadbd8', color: '#c0392b', fontWeight: 'bold', padding: '6px 12px', borderRadius: '20px' }}>
                {donor.bloodGroup}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default SimpleList;