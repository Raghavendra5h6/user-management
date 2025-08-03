import React, { useState, useEffect } from 'react';

// Mock database for demonstration
let mockDatabase = [
  { id: 1, name: 'Admin User', email: 'admin@example.com', role: 'admin', status: 'active', createdAt: '2023-01-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'editor', status: 'active', createdAt: '2023-02-20' },
  { id: 3, name: 'John Doe', email: 'john@example.com', role: 'user', status: 'inactive', createdAt: '2023-03-10' }
];

const UserManagement = () => {
  const [users, setUsers] = useState(mockDatabase);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [view, setView] = useState('login');
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    role: 'user', 
    status: 'active' 
  });
  const [loginData, setLoginData] = useState({ 
    email: '', 
    password: '' 
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [editMode, setEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState(null);
  const [notification, setNotification] = useState({ 
    show: false, 
    message: '', 
    type: '' 
  });

  useEffect(() => {
    if (loggedInUser) {
      setView('dashboard');
    } else {
      setView('login');
    }
  }, [loggedInUser]);

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    return matchesSearch && user.status === activeTab;
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const user = mockDatabase.find(u => u.email === loginData.email);
    if (user) {
      setLoggedInUser(user);
      showNotification('Login successful', 'success');
    } else {
      showNotification('Invalid credentials', 'error');
    }
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    showNotification('Logged out successfully', 'success');
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    const newUser = {
      id: Math.max(...users.map(u => u.id)) + 1,
      ...formData,
      createdAt: new Date().toISOString().split('T')[0]
    };
    mockDatabase = [...mockDatabase, newUser];
    setUsers(mockDatabase);
    setFormData({ name: '', email: '', role: 'user', status: 'active' });
    showNotification('User created successfully', 'success');
  };

  const handleEditUser = (userId) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setFormData(user);
      setEditMode(true);
      setCurrentEditId(userId);
      setView('create-user');
    }
  };

  const handleUpdateUser = (e) => {
    e.preventDefault();
    mockDatabase = mockDatabase.map(user => 
      user.id === currentEditId ? { ...user, ...formData } : user
    );
    setUsers(mockDatabase);
    setFormData({ name: '', email: '', role: 'user', status: 'active' });
    setEditMode(false);
    setCurrentEditId(null);
    setView('dashboard');
    showNotification('User updated successfully', 'success');
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      mockDatabase = mockDatabase.filter(user => user.id !== userId);
      setUsers(mockDatabase);
      showNotification('User deleted successfully', 'success');
    }
  };

  return (
    <div className="user-management-system">
      {notification.show && (
        <Notification 
          message={notification.message} 
          type={notification.type} 
        />
      )}
      
      {view === 'login' && (
        <LoginForm 
          loginData={loginData}
          setLoginData={setLoginData}
          handleLogin={handleLogin}
          setView={setView}
        />
      )}
      
      {view === 'register' && (
        <RegisterForm 
          formData={formData}
          handleInputChange={handleInputChange}
          handleCreateUser={handleCreateUser}
          setView={setView}
        />
      )}
      
      {view === 'dashboard' && loggedInUser && (
        <Dashboard 
          users={users}
          filteredUsers={filteredUsers}
          loggedInUser={loggedInUser}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          handleLogout={handleLogout}
          setView={setView}
          handleEditUser={handleEditUser}
          handleDeleteUser={handleDeleteUser}
        />
      )}
      
      {view === 'create-user' && (
        <UserForm 
          formData={formData}
          handleInputChange={handleInputChange}
          handleSubmit={editMode ? handleUpdateUser : handleCreateUser}
          editMode={editMode}
          setView={setView}
        />
      )}
    </div>
  );
};

// Components
const Notification = ({ message, type }) => (
  <div className={`notification ${type}`}>
    {message}
  </div>
);

const LoginForm = ({ loginData, setLoginData, handleLogin, setView }) => (
  <div className="login-form">
    <h2>Welcome Back</h2>
    <form onSubmit={handleLogin}>
      <input
        type="email"
        name="email"
        value={loginData.email}
        onChange={(e) => setLoginData({...loginData, email: e.target.value})}
        placeholder="Email"
        required
      />
      <input
        type="password"
        name="password"
        value={loginData.password}
        onChange={(e) => setLoginData({...loginData, password: e.target.value})}
        placeholder="Password"
        required
      />
      <button type="submit">Log In</button>
    </form>
    <button onClick={() => setView('register')}>Register here</button>
  </div>
);

const RegisterForm = ({ formData, handleInputChange, handleCreateUser, setView }) => (
  <div className="register-form">
    <h2>Create Account</h2>
    <form onSubmit={handleCreateUser}>
      <input
        type="text"
        name="name"
        value={formData.name}
        onChange={handleInputChange}
        placeholder="Full Name"
        required
      />
      <input
        type="email"
        name="email"
        value={formData.email}
        onChange={handleInputChange}
        placeholder="Email"
        required
      />
      <select
        name="role"
        value={formData.role}
        onChange={handleInputChange}
      >
        <option value="user">User</option>
        <option value="editor">Editor</option>
        <option value="admin">Admin</option>
      </select>
      <select
        name="status"
        value={formData.status}
        onChange={handleInputChange}
      >
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      <button type="submit">Create Account</button>
    </form>
    <button onClick={() => setView('login')}>Log in here</button>
  </div>
);

const Dashboard = ({ 
  users, 
  filteredUsers, 
  loggedInUser, 
  searchTerm, 
  setSearchTerm, 
  activeTab, 
  setActiveTab, 
  handleLogout, 
  setView,
  handleEditUser,
  handleDeleteUser
}) => (
  <div className="dashboard">
    <div className="header">
      <h1>User Management Dashboard</h1>
      <div>
        <span>Welcome, {loggedInUser.name}</span>
        <button onClick={handleLogout}>Log Out</button>
      </div>
    </div>
    
    <div className="controls">
      <button onClick={() => setActiveTab('all')}>All Users</button>
      <button onClick={() => setView('create-user')}>+ Add New User</button>
    </div>
    
    <div className="stats">
      <div>Total Users: {users.length}</div>
      <div>Active: {users.filter(u => u.status === 'active').length}</div>
      <div>Admins: {users.filter(u => u.role === 'admin').length}</div>
      <div>Editors: {users.filter(u => u.role === 'editor').length}</div>
    </div>
    
    <UserProfile user={loggedInUser} />
    
    <UserTable 
      users={filteredUsers} 
      handleEditUser={handleEditUser}
      handleDeleteUser={handleDeleteUser}
    />
  </div>
);

const UserProfile = ({ user }) => (
  <div className="user-profile">
    <div className="avatar">
      {user.name.charAt(0).toUpperCase()}
    </div>
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <span className={`role ${user.role}`}>{user.role}</span>
      <span className={`status ${user.status}`}>{user.status}</span>
    </div>
    <div>
      <p>Member Since: {user.createdAt}</p>
    </div>
  </div>
);

const UserTable = ({ users, handleEditUser, handleDeleteUser }) => (
  <table className="user-table">
    <thead>
      <tr>
        <th>Name</th>
        <th>Email</th>
        <th>Role</th>
        <th>Status</th>
        <th>Created</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {users.map(user => (
        <tr key={user.id}>
          <td>{user.name}</td>
          <td>{user.email}</td>
          <td><span className={`role ${user.role}`}>{user.role}</span></td>
          <td><span className={`status ${user.status}`}>{user.status}</span></td>
          <td>{user.createdAt}</td>
          <td>
            <button onClick={() => handleEditUser(user.id)}>Edit</button>
            <button onClick={() => handleDeleteUser(user.id)}>Delete</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

const UserForm = ({ formData, handleInputChange, handleSubmit, editMode, setView }) => (
  <div className="user-form">
    <h2>{editMode ? 'Edit User' : 'Create New User'}</h2>
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="name"
        value={formData.name}
        onChange={handleInputChange}
        placeholder="Full Name"
        required
      />
      <input
        type="email"
        name="email"
        value={formData.email}
        onChange={handleInputChange}
        placeholder="Email"
        required
      />
      <select
        name="role"
        value={formData.role}
        onChange={handleInputChange}
      >
        <option value="user">User</option>
        <option value="editor">Editor</option>
        <option value="admin">Admin</option>
      </select>
      <select
        name="status"
        value={formData.status}
        onChange={handleInputChange}
      >
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      <button type="submit">{editMode ? 'Update User' : 'Create User'}</button>
      <button type="button" onClick={() => setView('dashboard')}>Cancel</button>
    </form>
  </div>
);

export default UserManagement;
