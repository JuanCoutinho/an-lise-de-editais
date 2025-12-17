import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { History } from './components/History';
import { Profile } from './components/Profile';
import { SaleRecord, User, HistoryItem } from './types';

const App: React.FC = () => {
  // Authentication State
  const [user, setUser] = useState<User | null>(null);
  
  // Navigation State
  const [currentView, setCurrentView] = useState('upload'); // 'upload', 'dashboard', 'history', 'profile'
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // Data State
  const [data, setData] = useState<SaleRecord[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    // Load history from local storage on init
    const saved = localStorage.getItem('brx_analytics_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('brx_analytics_history', JSON.stringify(history));
  }, [history]);

  // Auth Handlers
  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentView('upload');
    setIsSidebarCollapsed(false);
  };

  const handleLogout = () => {
    setUser(null);
    setData([]);
    setCurrentView('upload');
    setIsSidebarCollapsed(false);
  };

  // Data Handlers
  const handleDataLoaded = (loadedData: SaleRecord[], fileName: string) => {
    setData(loadedData);
    setCurrentView('dashboard');
    setIsSidebarCollapsed(true); // Auto collapse sidebar for better view

    // Add to history
    const totalValue = loadedData.reduce((acc, curr) => acc + (Number(curr.Valor_Global) || 0), 0);
    const newHistoryItem: HistoryItem = {
      id: Date.now().toString(),
      fileName,
      date: new Date().toLocaleDateString('pt-BR'),
      recordCount: loadedData.length,
      totalValue,
      data: loadedData
    };

    setHistory(prev => [newHistoryItem, ...prev]);
  };

  const loadFromHistory = (item: HistoryItem) => {
    setData(item.data);
    setCurrentView('dashboard');
    setIsSidebarCollapsed(true); // Auto collapse sidebar for better view
  };

  const deleteHistoryItem = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este item do histórico?')) {
      setHistory(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // --- RENDER LOGIC ---

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex bg-corp-bg min-h-screen font-sans">
      <Sidebar 
        user={user} 
        currentView={currentView} 
        isCollapsed={isSidebarCollapsed}
        toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onNavigate={(view) => {
            if (view === 'upload') {
                setData([]); // Reset data when going to upload
                setIsSidebarCollapsed(false); // Expand sidebar when going back to upload
            }
            setCurrentView(view);
        }} 
        onLogout={handleLogout} 
      />

      <div className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
        {currentView === 'upload' && (
          <FileUpload onDataLoaded={handleDataLoaded} />
        )}

        {currentView === 'dashboard' && data.length > 0 && (
          <Dashboard data={data} onReset={() => {
              setCurrentView('upload');
              setIsSidebarCollapsed(false);
          }} />
        )}

        {currentView === 'history' && (
          <History 
            history={history} 
            onLoad={loadFromHistory} 
            onDelete={deleteHistoryItem} 
          />
        )}

        {currentView === 'profile' && (
            <Profile user={user} onUpdate={handleUpdateProfile} />
        )}
      </div>
    </div>
  );
};

export default App;