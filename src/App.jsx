import React from 'react';
import { useAuth } from './contexts/AuthContext.jsx';
import LoginForm from './components/LoginForm.jsx';
import MainLayout from './components/MainLayout.jsx';
import './App.css';

const App = () => {
  const { currentUser } = useAuth();
  const [showRegister, setShowRegister] = React.useState(false);

  if (!currentUser) {
    return <LoginForm onShowRegister={() => setShowRegister(true)} />;
  }
  
  return <MainLayout />;
};

export default App;


