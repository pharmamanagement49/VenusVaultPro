import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';

function BatchManagement() {
  const [batches, setBatches] = useState([]);
  const [form, setForm] = useState({batch_name:'',product_name:'',quantity:'',expiry_date:'2028-12-31'});

  const fetchBatches = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5001/api/batches', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setBatches(res.data);
  };

  useEffect(() => { fetchBatches(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:5001/api/batches', form, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      alert('Batch created successfully! Serials generated.');
      setForm({batch_name:'',product_name:'',quantity:'',expiry_date:'2028-12-31'});
      fetchBatches();
    } catch (err) {
      alert('Error creating batch: ' + err.message);
    }
  };

  const downloadEMVO = async (id, batchName) => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`http://localhost:5001/api/batch/${id}/export-emvo`, {
      headers: { 'Authorization': `Bearer ${token}` }, responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url; 
    link.setAttribute('download', `${batchName}_EMVO.xml`); 
    document.body.appendChild(link); 
    link.click();
    link.remove();
  };

  const printPDF = async (id, batchName) => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`http://localhost:5001/api/batch/${id}/print`, {
      headers: { 'Authorization': `Bearer ${token}` }, responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    window.open(url);
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: '20px' }}>
        <h2>Batch Management - Core Module</h2>
        <div style={{border:'1px solid #ccc',padding:'15px',marginBottom:'20px'}}>
          <h3>Create New Batch</h3>
          <form onSubmit={handleCreate} style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr 1fr', gap:'10px' }}>
            <input placeholder="Batch Name" value={form.batch_name} onChange={(e)=>setForm({...form,batch_name:e.target.value})} required />
            <input placeholder="Product Name" value={form.product_name} onChange={(e)=>setForm({...form,product_name:e.target.value})} required />
            <input type="number" placeholder="Quantity" value={form.quantity} onChange={(e)=>setForm({...form,quantity:e.target.value})} required />
            <input type="date" value={form.expiry_date} onChange={(e)=>setForm({...form,expiry_date:e.target.value})} />
            <button type="submit" style={{background:'#28a745',color:'white',border:'none'}}>Generate Batch</button>
          </form>
        </div>
        
        <h3>All Batches</h3>
        <table border="1" style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr style={{background:'#007bff',color:'white'}}>
            <th style={{padding:'10px'}}>ID</th>
            <th style={{padding:'10px'}}>Batch Name</th>
            <th style={{padding:'10px'}}>Product</th>
            <th style={{padding:'10px'}}>Qty</th>
            <th style={{padding:'10px'}}>Expiry</th>
            <th style={{padding:'10px'}}>Status</th>
            <th style={{padding:'10px'}}>Actions</th>
          </tr></thead>
          <tbody>
            {batches.map(b => (
              <tr key={b.id}>
                <td style={{padding:'8px'}}>{b.id}</td>
                <td style={{padding:'8px'}}>{b.batch_name}</td>
                <td style={{padding:'8px'}}>{b.product_name}</td>
                <td style={{padding:'8px'}}>{b.quantity}</td>
                <td style={{padding:'8px'}}>{b.expiry_date}</td>
                <td style={{padding:'8px'}}>{b.status}</td>
                <td style={{padding:'8px'}}>
                  <button onClick={()=>downloadEMVO(b.id, b.batch_name)} style={{margin:'2px',background:'#17a2b8',color:'white',border:'none',padding:'5px 10px',cursor:'pointer'}}>
                    EMVO XML
                  </button>
                  <button onClick={()=>printPDF(b.id, b.batch_name)} style={{margin:'2px',background:'#ffc107',color:'black',border:'none',padding:'5px 10px',cursor:'pointer'}}>
                    Print Labels
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default BatchManagement;