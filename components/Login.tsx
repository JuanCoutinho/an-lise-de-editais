import React, { useState } from 'react';
import { User } from '../types';
import { Lock, Mail, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded credentials updated
    if (email === 'admin@admin.com' && password === '123456') {
      onLogin({
        name: 'Admin User',
        email: 'admin@admin.com',
        avatar: '' // Empty string triggers default initial circle
      });
    } else {
      setError('Credenciais inválidas. Tente admin@admin.com / 123456');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-w-4xl w-full min-h-[500px]">
        
        {/* Left Side - Dark Blue */}
        <div className="md:w-1/2 bg-corp-dark text-white p-12 flex flex-col justify-center relative overflow-hidden">
          {/* Decorative Circles */}
          <div className="absolute top-[-50px] left-[-50px] w-40 h-40 rounded-full border border-white/10"></div>
          <div className="absolute bottom-[-20px] right-[-20px] w-60 h-60 rounded-full border border-white/10"></div>
          
          <div className="relative z-10">
            <h1 className="text-3xl font-bold mb-4">Bem-vindo de volta!</h1>
            <p className="text-gray-300 mb-8 leading-relaxed">
              Acesse o painel de inteligência de Análise de Editais Brasil para analisar suas cotações e fechamentos.
            </p>
            <div className="inline-block px-6 py-2 border border-white/30 rounded-full text-sm font-semibold tracking-wider">
              EDITAIS BRASIL
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="md:w-1/2 p-12 flex flex-col justify-center">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-corp-dark">Login</h2>
            <p className="text-sm text-gray-400 mt-1">Use suas credenciais de administrador</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-corp-dark mb-2">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-corp-primary focus:bg-white transition-all"
                  placeholder="admin@admin.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-corp-dark mb-2">Senha</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-corp-primary focus:bg-white transition-all"
                  placeholder="••••••"
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-xs font-medium text-center">{error}</p>}

            <button 
              type="submit" 
              className="w-full bg-corp-dark text-white py-3 rounded-full font-bold text-sm shadow-lg hover:bg-slate-800 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              ENTRAR
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
          
          <div className="mt-8 text-center">
             <p className="text-[10px] text-gray-400">© 2025 Análise de Editais Brasil. Todos os direitos reservados.</p>
          </div>
        </div>
      </div>
    </div>
  );
};