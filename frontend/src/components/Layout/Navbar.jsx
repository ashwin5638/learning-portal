import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Video, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex items-center justify-between select-none">
      <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Video className="w-5 h-5 text-white" />
        </div>
        <span className="text-md font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
          VIBE Learning
        </span>
      </Link>

      {user && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs">
            <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
              <User className="w-3 h-3" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-200">{user.name}</span>
              {user.role === 'admin' ? (
                <span className="flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-bold text-amber-400 bg-amber-950/40 rounded border border-amber-900/30">
                  <Shield className="w-2.5 h-2.5" /> Admin
                </span>
              ) : (
                <span className="px-1.5 py-0.5 text-[9px] font-bold text-blue-400 bg-blue-950/40 rounded border border-blue-900/30">
                  Student
                </span>
              )}
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-350 hover:text-white bg-slate-900/40 hover:bg-red-950/20 border border-slate-800 hover:border-red-900/30 rounded-lg cursor-pointer transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
