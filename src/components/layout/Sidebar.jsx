import { Link, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useEffect } from 'react';
import { 
  LayoutDashboard, 
  Timer, 
  CheckSquare, 
  FileText, 
  Target, 
  Clock,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/pomodoro', icon: Timer, label: 'Pomodoro' },
  { path: '/todo', icon: CheckSquare, label: 'Todo' },
  { path: '/notes', icon: FileText, label: 'Notes' },
  { path: '/habits', icon: Target, label: 'Habitudes' },
  { path: '/timetracker', icon: Clock, label: 'Temps' },
];

export default function Sidebar() {
  const location = useLocation();
  const { sidebarCollapsed, toggleSidebar, mobileMenuOpen, closeMobileMenu } = useAppStore();
  
  // Fermer le menu mobile lors de la navigation
  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, closeMobileMenu]);
  
  const handleLinkClick = () => {
    closeMobileMenu();
  };
  
  return (
    <>
      {/* Overlay pour mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 z-50 ${
        // Desktop: toujours visible, largeur selon collapsed
        // Mobile: overlay, visible seulement si mobileMenuOpen
        sidebarCollapsed ? 'w-20' : 'w-64'
      } ${
        // Sur mobile, cacher par défaut, montrer si menu ouvert
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          {!sidebarCollapsed && (
            <h1 className="text-xl font-bold text-gradient">Productivity Hub</h1>
          )}
          <div className="flex items-center gap-2">
            {/* Bouton fermer sur mobile */}
            <button
              onClick={closeMobileMenu}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg lg:hidden"
            >
              <X size={20} />
            </button>
            {/* Bouton collapse sur desktop */}
            <button
              onClick={toggleSidebar}
              className="hidden lg:block p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
          </div>
        </div>
        
        {/* Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleLinkClick}
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                title={sidebarCollapsed ? item.label : ''}
              >
                <Icon size={20} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
    </>
  );
}

