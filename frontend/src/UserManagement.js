import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({username:'',password:'',role:'Operator',full_name:''});

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5001/api/users', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setUsers(res.data);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post('http://localhost:5001/api/users', form, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    alert('User created!');
    setForm({username:'',password:'',role:'Operator',full_name:''});
    fetchUsers();
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: '20px' }}>
        <h2>User Management - Admin Only</h2>
        <form onSubmit={handleCreate} style={{ marginBottom: '20px', display:'flex', gap:'10px' }}>
          <input placeholder="Username" value={form.username} onChange={(e)=>setForm({...form,username:e.target.value})} required />
          <input type="password" placeholder="Password" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} required />
          <input placeholder="Full Name" value={form.full_name} onChange={(e)=>setForm({...form,full_name:e.target.value})} />
          <select value={form.role} onChange={(e)=>setForm({...form,role:e.target.value})}>
            <option>Operator</option><option>Manager</option><option>Admin</option>
          </select>
          <button type="submit">Add User</button>
        </form>
        <table border="1" style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr style={{background:'#f0f0f0'}}>
            <th>ID</th><th>Username</th><th>Full Name</th><th>Role</th>
          </tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}><td>{u.id}</td><td>{u.username}</td><td>{u.full_name}</td><td>{u.role}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default UserManagement;