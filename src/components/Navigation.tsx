import { LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  return (
    <nav className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => onNavigate('home')}
              className={`px-4 py-2 transition-colors ${
                currentPage === 'home'
                  ? 'bg-gradient-to-r from-red-600 to-green-600 text-white'
                  : 'hover:text-green-500'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('book')}
              className={`px-4 py-2 transition-colors ${
                currentPage === 'book'
                  ? 'bg-gradient-to-r from-red-600 to-green-600 text-white'
                  : 'hover:text-green-500'
              }`}
            >
              Book Rental
            </button>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`px-4 py-2 flex items-center space-x-2 transition-colors ${
                    currentPage === 'dashboard'
                      ? 'bg-gradient-to-r from-red-600 to-green-600 text-white'
                      : 'hover:text-green-500'
                  }`}
                >
                  <User size={20} />
                  <span>Dashboard</span>
                </button>
                <button
                  onClick={handleSignOut}
                  className="px-4 py-2 flex items-center space-x-2 bg-red-600 hover:bg-red-700 transition-colors rounded"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('login')}
                  className={`px-6 py-2 transition-colors rounded ${
                    currentPage === 'login'
                      ? 'bg-gradient-to-r from-red-600 to-green-600 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => onNavigate('signup')}
                  className={`px-6 py-2 transition-colors rounded ${
                    currentPage === 'signup'
                      ? 'bg-gradient-to-r from-red-600 to-green-600 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
