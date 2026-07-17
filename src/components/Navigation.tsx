import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Compass, User, LogOut, Settings, Menu, X } from 'lucide-react';
import ChatWidget from './ChatWidget';

interface NavigationProps {
  user?: {
    id: string;
    username: string;
    email: string;
    role: 'student' | 'admin';
    isVerified: boolean;
  };
  onLogout?: () => void;
}

const Navigation = ({ user, onLogout }: NavigationProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  const handleAuthClick = () => {
    navigate('/auth');
  };

  const navLinks = user?.role === 'admin' 
    ? [
        { href: '/admin', label: 'Admin Panel' },
        { href: '/admin/questions', label: 'Questions' },
        { href: '/admin/careers', label: 'Careers' },
      ]
    : [
        { href: '/assessment', label: 'Take Assessment' },
        { href: '/results', label: 'My Results' },
        { href: '/careers', label: 'Explore Careers' },
      ];

  return (
    <>
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <nav className="nav-glass pointer-events-auto rounded-full px-4 md:px-6 h-16 shadow-2xl shadow-primary/8 border border-white/50 max-w-5xl w-full flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="p-2 rounded-full bg-gradient-primary group-hover:scale-110 transition-transform duration-300 shadow-md shadow-primary/20">
              <Compass className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-poppins font-extrabold text-gradient">
              APEX Arc
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {user && navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                  isActive(link.href)
                    ? 'text-primary bg-primary/10'
                    : 'text-gray-500 hover:text-primary hover:bg-primary/5'
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                )}
              </Link>
            ))}
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full ring-2 ring-primary/10 hover:ring-primary/30 transition-all">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="" alt={user.username} />
                      <AvatarFallback className="bg-gradient-primary text-white font-bold text-sm">
                        {user.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="glass-panel w-48 mt-2 rounded-2xl" align="end">
                  <DropdownMenuItem className="cursor-pointer hover:bg-primary/5 rounded-xl font-medium">
                    <User className="mr-2 h-4 w-4 text-primary" />
                    Profile
                  </DropdownMenuItem>
                  {user.role === 'admin' && (
                    <DropdownMenuItem onClick={() => navigate('/admin')} className="cursor-pointer hover:bg-primary/5 rounded-xl font-medium">
                      <Settings className="mr-2 h-4 w-4 text-primary" />
                      Admin Panel
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={onLogout} className="cursor-pointer hover:bg-red-50 text-red-600 rounded-xl font-medium">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  onClick={handleAuthClick}
                  className="hidden md:inline-flex text-gray-600 hover:text-primary hover:bg-primary/5 font-semibold rounded-full px-5"
                >
                  Login
                </Button>
                <Button 
                  onClick={handleAuthClick}
                  className="btn-primary hidden md:inline-flex px-6 rounded-full"
                >
                  Get Started
                </Button>
              </>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden hover:bg-primary/5 rounded-full"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5 text-gray-700" />
              ) : (
                <Menu className="h-5 w-5 text-gray-700" />
              )}
            </Button>
          </div>
        </nav>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed top-24 left-4 right-4 z-40 md:hidden p-4 rounded-3xl bg-white/92 backdrop-blur-2xl border border-white/60 shadow-2xl shadow-primary/8 animate-slide-up">
          <div className="flex flex-col space-y-1">
            {user && navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-4 py-3 rounded-xl transition-all duration-200 text-sm font-semibold ${
                  isActive(link.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-gray-500 hover:text-primary hover:bg-primary/5'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            {!user && (
              <div className="pt-2 space-y-2">
                <Button 
                  variant="ghost" 
                  onClick={handleAuthClick}
                  className="w-full justify-start text-gray-600 hover:text-primary rounded-xl font-semibold"
                >
                  Login
                </Button>
                <Button 
                  onClick={handleAuthClick}
                  className="btn-primary w-full rounded-xl"
                >
                  Get Started
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Spacer to push content down below the floating nav */}
      <div className="h-28"></div>

      {/* Mount the chat widget globally so it's available on every page */}
      <ChatWidget />
    </>
  );
};

export default Navigation;