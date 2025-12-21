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
import { Ticket, User, LogOut, LayoutDashboard, Gavel, Wallet } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
            <Ticket className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl text-slate-900">1EuroWunder</span>
        </Link>

        {/* Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <Link 
            to="/auctions" 
            className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            data-testid="nav-auctions"
          >
            Auktionen
          </Link>
          {user && (
            <Link 
              to="/create" 
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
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
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full">
                <Wallet className="w-4 h-4 text-blue-600" />
                <span className="font-mono font-semibold text-slate-900" data-testid="nav-balance">
                  {user.balance.toFixed(2)}€
                </span>
              </div>

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="rounded-full h-10 px-4 border-slate-200"
                    data-testid="user-menu-trigger"
                  >
                    <User className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="font-semibold text-slate-900">{user.name}</p>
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
              className="bg-blue-600 hover:bg-blue-700 rounded-full"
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
