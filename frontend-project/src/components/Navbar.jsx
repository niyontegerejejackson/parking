import { Link, useLocation, useNavigate } from 'react-router-dom';

const NAV_LINKS = [
  { path: '/cars',    label: 'Cars',    icon: '🚗' },
  { path: '/slots',   label: 'Slots',   icon: '🅿️' },
  { path: '/records', label: 'Records', icon: '📋' },
  { path: '/bill',    label: 'Billing', icon: '💳' },
  { path: '/reports', label: 'Reports', icon: '📊' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-dark-600 bg-dark-900/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/cars" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-sm font-bold text-dark-900 group-hover:bg-brand-400 transition-colors">
            P
          </div>
          <span className="font-display font-700 text-white text-lg tracking-tight">
            Smart<span className="text-brand-400">Park</span>
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ path, label, icon }) => {
            const active = pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-brand-500/15 text-brand-400'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-dark-700'
                }`}
              >
                <span className="text-xs">{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
              <span className="text-brand-400 text-xs font-bold uppercase">
                {user.username?.[0] || 'U'}
              </span>
            </div>
            <span className="text-sm text-gray-400">{user.username}</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs font-medium text-gray-500 hover:text-red-400 transition-colors px-3 py-2 rounded-lg hover:bg-red-500/10"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex overflow-x-auto px-4 pb-2 gap-1">
        {NAV_LINKS.map(({ path, label, icon }) => {
          const active = pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                active
                  ? 'bg-brand-500/15 text-brand-400'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-dark-700'
              }`}
            >
              {icon} {label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
