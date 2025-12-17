import React, { useState, useRef } from 'react';
import { User } from '../types';
import { Camera, Save, User as UserIcon } from 'lucide-react';

interface ProfileProps {
  user: User;
  onUpdate: (updatedUser: User) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      ...user,
      name,
      avatar
    });
    alert('Perfil atualizado com sucesso!');
  };

  return (
    <div className="p-8 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="mb-8">
        <h2 className="text-2xl font-bold text-corp-dark">Meu Perfil</h2>
        <p className="text-sm text-gray-500 mt-1">Gerencie suas informações pessoais.</p>
      </div>

      <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
        <form onSubmit={handleSave} className="space-y-8">
            
            {/* Avatar Section */}
            <div className="flex flex-col items-center gap-4">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-50 shadow-inner bg-gray-100 flex items-center justify-center">
                        {avatar ? (
                            <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <UserIcon size={48} className="text-gray-300" />
                        )}
                    </div>
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="text-white" size={24} />
                    </div>
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange}
                />
                <p className="text-xs text-gray-400">Clique na foto para alterar</p>
            </div>

            {/* Inputs */}
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-corp-dark uppercase tracking-wider mb-2">Nome Completo</label>
                    <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-corp-primary focus:bg-white transition-all"
                    />
                </div>
                
                <div>
                    <label className="block text-xs font-bold text-corp-dark uppercase tracking-wider mb-2">Email</label>
                    <input 
                        type="email" 
                        value={user.email}
                        disabled
                        className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-500 cursor-not-allowed"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">O email não pode ser alterado.</p>
                </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
                <button 
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 bg-corp-primary text-white rounded-lg font-bold text-sm shadow-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                    <Save size={18} />
                    Salvar Alterações
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};