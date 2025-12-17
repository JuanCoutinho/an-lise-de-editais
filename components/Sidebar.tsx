import React from 'react';
import { User } from '../types';
import { UploadCloud, History, User as UserIcon, LogOut, ChevronLeft, ChevronRight, Menu } from 'lucide-react';

interface SidebarProps {
  user: User;
  currentView: string;
  isCollapsed: boolean;
  toggleSidebar: () => void;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  user, 
  currentView, 
  isCollapsed, 
  toggleSidebar, 
  onNavigate, 
  onLogout 
}) => {
  const menuItems = [
    { id: 'upload', label: 'Nova Análise', icon: UploadCloud },
    { id: 'history', label: 'Histórico', icon: History },
    { id: 'profile', label: 'Perfil', icon: UserIcon },
  ];

  return (
    <div 
      className={`
        bg-corp-dark text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-50 transition-all duration-300
        ${isCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Brand & Toggle */}
      <div className={`flex items-center ${isCollapsed ? 'justify-center p-4' : 'justify-between p-6'} border-b border-white/10 h-20`}>
        {!isCollapsed && (
            <div>
                <h1 className="text-sm font-bold tracking-wider leading-tight whitespace-nowrap">Análise de Editais</h1>
                <p className="text-[10px] text-gray-400 tracking-widest uppercase mt-1">Brasil</p>
            </div>
        )}
        <button 
            onClick={toggleSidebar} 
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-md hover:bg-white/10"
            title={isCollapsed ? "Expandir Menu" : "Recolher Menu"}
        >
            {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-8 px-3 space-y-2 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = currentView === item.id || (item.id === 'upload' && currentView === 'dashboard');
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative
                ${isActive 
                  ? 'bg-white/10 text-white' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'}
                ${isCollapsed ? 'justify-center' : ''}
              `}
              title={isCollapsed ? item.label : ''}
            >
              <item.icon size={22} className={`${isActive ? 'text-corp-accent' : ''}`} />
              
              {!isCollapsed && <span>{item.label}</span>}
              
              {isActive && !isCollapsed && (
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-corp-accent rounded-l-full"></div>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className={`p-4 border-t border-white/10 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
        <div className={`flex items-center gap-3 mb-6 ${isCollapsed ? 'justify-center px-0' : 'px-2'}`}>
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border-2 border-corp-accent" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-lime-500 text-corp-dark font-bold flex items-center justify-center border-2 border-corp-dark shrink-0">
              {user.name.substring(0, 2).toUpperCase()}
            </div>
          )}
          {!isCollapsed && (
            <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold truncate">{user.name}</span>
                <span className="text-[10px] text-gray-400 truncate">{user.email}</span>
            </div>
          )}
        </div>
        
        <button 
          onClick={onLogout}
          className={`
            flex items-center gap-2 text-xs text-red-300 hover:text-red-100 transition-colors
            ${isCollapsed ? 'justify-center w-full p-2 hover:bg-white/5 rounded-lg' : 'w-full px-4 py-2'}
          `}
          title={isCollapsed ? "Sair do Sistema" : ""}
        >
          <LogOut size={18} />
          {!isCollapsed && "Sair do Sistema"}
        </button>
      </div>
    </div>
  );
};