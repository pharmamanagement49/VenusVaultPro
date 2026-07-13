import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';

function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('http://localhost:5001/api/dashboard', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => setData(res.data));
  }, []);

  if (!data) return <div><Navbar /><p style={{padding:'20px'}}>Loading...</p></div>;

  return (
    <div>
      <Navbar />
      <div style={{ padding: '20px' }}>
        <h2>Production Dashboard</h2>
        <div style={{ display: 'grid', gridTemplateColumns:'repeat(4,1fr)', gap: '20px', marginTop: '20px' }}>
          <div style={{ border: '1px solid #ccc', padding: '20px',textAlign:'center' }}>
            <h3>Active Batches</h3><h1>{data.active_batches}</h1>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '20px',textAlign:'center' }}>
            <h3>Total Batches</h3><h1>{data.total_batches}</h1>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '20px',textAlign:'center' }}>
            <h3>Serials Generated</h3><h1>{data.serials_generated}</h1>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '20px',textAlign:'center' }}>
            <h3>Total Users</h3><h1>{data.total_users}</h1>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Dashboard;