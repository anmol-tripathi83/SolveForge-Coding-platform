import { NavLink } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../authSlice';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <div className="navbar bg-base-100 border-b">
      <div className="flex-1">
        <NavLink to="/" className="btn btn-ghost text-xl">
          SolveForge
        </NavLink>
      </div>
      
      <div className="flex-none gap-2">
        <ThemeToggle />
        
        {user?.role === 'admin' && (
          <NavLink to="/admin" className="btn btn-ghost">
            Admin
          </NavLink>
        )}
        
        {user ? (
          <div className="dropdown dropdown-end">
            <div tabIndex={0} className="btn btn-ghost">
              {user?.firstName}
            </div>
            <ul tabIndex={0} className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52">
              <li><button onClick={handleLogout}>Logout</button></li>
            </ul>
          </div>
        ) : (
          <NavLink to="/login" className="btn btn-primary">
            Login
          </NavLink>
        )}
      </div>
    </div>
  );
};

export default Navbar;