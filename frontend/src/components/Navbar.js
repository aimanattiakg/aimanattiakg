import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Logo } from './Logo';
import { User, LogOut, LayoutDashboard, Gavel, Wallet } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
          <Logo size="default" showText={true} />
        </Link>

        {/* Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <Link 
            to="/auctions" 
            className="text-slate-600 hover:text-[#1e2a3a] font-medium transition-colors"
            data-testid="nav-auctions"
          >
            Auktionen
          </Link>
          {user && (
            <Link 
              to="/create" 
              className="text-slate-600 hover:text-[#1e2a3a] font-medium transition-colors"
              data-testid="nav-create"
            >
              Erstellen
            </Link>
          )}
        </div>

        {/* User Menu */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Balance */}
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#1e2a3a]/5 rounded-full">
                <Wallet className="w-4 h-4 text-[#c9a962]" />
                <span className="font-mono font-semibold text-[#1e2a3a]" data-testid="nav-balance">
                  {user.balance.toFixed(2)}€
                </span>
              </div>

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="rounded-full h-10 px-4 border-slate-200 hover:border-[#c9a962] hover:bg-[#c9a962]/5"
                    data-testid="user-menu-trigger"
                  >
                    <User className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="font-semibold text-[#1e2a3a]">{user.name}</p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')} data-testid="menu-dashboard">
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/create')} data-testid="menu-create">
                    <Gavel className="w-4 h-4 mr-2" />
                    Auktion erstellen
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600" data-testid="menu-logout">
                    <LogOut className="w-4 h-4 mr-2" />
                    Abmelden
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button 
              onClick={() => navigate('/auth')}
              className="bg-[#1e2a3a] hover:bg-[#2a3a4e] text-white rounded-full"
              data-testid="nav-login"
            >
              Anmelden
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};
