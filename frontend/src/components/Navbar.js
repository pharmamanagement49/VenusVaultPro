import React from 'react';

function Navbar() {
  const role = localStorage.getItem('role');
  const logout = () => {
    localStorage.clear();
    window.location.href = '/';
  };
  
  return (
    <div style={{background:'#343a40',color:'white',padding:'15px',display:'flex',justifyContent:'space-between'}}>
      <h3>Venus Vault Pro v1.0</h3>
      <div>
        <button onClick={()=>window.location.href='/dashboard'} style={{margin:'0 5px'}}>Dashboard</button>
        <button onClick={()=>window.location.href='/batches'} style={{margin:'0 5px'}}>Batches</button>
        {role === 'Admin' && <button onClick={()=>window.location.href='/users'} style={{margin:'0 5px'}}>Users</button>}
        <button onClick={logout} style={{margin:'0 5px',background:'red',color:'white'}}>Logout</button>
      </div>
    </div>
  );
}
export default Navbar;