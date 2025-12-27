import { NavLink } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../authSlice';
import ThemeToggle from './ThemeToggle';
import { Code, Settings, User, LogOut, ChevronDown, Sparkles } from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <nav className="sticky top-0 z-50 bg-base-100 border-b border-base-300 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="navbar min-h-16">
          {/* Logo/Brand */}
          <div className="navbar-start">
            <NavLink to="/" className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-10 h-10 bg-linear-to-br from-primary to-secondary rounded-lg flex items-center justify-center shadow-lg">
                    <Code className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                    SolveForge
                  </span>
                  <span className="text-xs text-base-content/50">Code. Solve. Excel.</span>
                </div>
              </div>
            </NavLink>
          </div>

          {/* Right Side */}
          <div className="navbar-end gap-4">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Admin Panel */}
            {user?.role === 'admin' && (
              <NavLink 
                to="/admin" 
                className="btn btn-outline btn-sm hidden sm:flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden md:inline">Admin</span>
              </NavLink>
            )}

            {/* User Section */}
            {user ? (
              <div className="dropdown dropdown-end">
                <div 
                  tabIndex={0} 
                  className="flex items-center gap-3 cursor-pointer hover:bg-base-200 px-3 py-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="avatar placeholder">
                      <div className="bg-linear-to-br from-primary to-secondary text-white rounded-full w-9 h-9 flex items-center justify-center shadow">
                        <span className="font-medium">
                          {user?.firstName?.charAt(0).toUpperCase()}
                          {user?.lastName?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="hidden sm:block text-left">
                      <div className="font-medium text-sm">{user?.firstName} {user?.lastName}</div>
                      <div className="text-xs text-base-content/70 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {user?.role === 'admin' ? 'Admin' : 'Coder'}
                      </div>
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-base-content/50" />
                </div>
                
                <ul 
                  tabIndex={0} 
                  className="dropdown-content menu mt-2 p-2 shadow-lg bg-base-100 rounded-box w-56 border border-base-300"
                >
                  <li className="px-3 py-2 border-b border-base-300">
                    <div className="flex items-center gap-2">
                      <div className="avatar placeholder">
                        <div className="bg-linear-to-br from-primary to-secondary text-white rounded-full w-8 h-8 flex items-center justify-center shadow">
                          <span className="text-xs">
                            {user?.firstName?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="font-medium">{user?.firstName}</div>
                        <div className="text-xs text-base-content/70">{user?.email}</div>
                      </div>
                    </div>
                  </li>
                  
                  <li className="mt-1">
                    <NavLink to="/profile" className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </NavLink>
                  </li>
                  
                  <li>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-error hover:bg-error/10"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </NavLink>
                <NavLink to="/register" className="btn btn-primary btn-sm shadow">
                  Get Started
                </NavLink>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar (Optional - could show coding streak or progress) */}
        <div className="h-1 w-full bg-linear-to-r from-primary/20 via-secondary/20 to-accent/20 rounded-full overflow-hidden">
          <div className="h-full bg-linear-to-r from-primary to-secondary w-1/3"></div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;