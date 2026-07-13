import React, { useState } from 'react';
import axios from 'axios';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5001/api/login', { username, password });
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('role', res.data.role);
      window.location.href = '/dashboard';
    } catch (err) {
      alert('Login failed');
    }
  };

  return (
    <div style={{ padding: '50px', maxWidth: '400px', margin: '100px auto', border: '1px solid #ccc' }}>
      <h2>Venus Vault Pro v1.0</h2>
      <p>Baddi HP | eSSL Alternative</p>
      <form onSubmit={handleLogin}>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} 
               style={{display:'block',margin:'10px 0',padding:'10px',width:'100%'}} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} 
               style={{display:'block',margin:'10px 0',padding:'10px',width:'100%'}} />
        <button type="submit" style={{padding:'12px',width:'100%',background:'#007bff',color:'white',border:'none'}}>
          Login
        </button>
      </form>
      <p style={{fontSize:'12px',marginTop:'20px'}}>Default: admin / admin123</p>
    </div>
  );
}
export default Login;