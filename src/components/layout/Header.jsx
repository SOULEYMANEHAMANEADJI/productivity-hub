import { Menu } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import ThemeToggle from '../common/ThemeToggle';
import NotificationCenter from '../common/NotificationCenter';

export default function Header() {
  const { toggleMobileMenu } = useAppStore();
  
  return (
    <header className="sticky top-0 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 md:px-8 py-4">
      <div className="flex items-center justify-between">
        {/* Menu hamburger pour mobile */}
        <button
          onClick={toggleMobileMenu}
          className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          aria-label="Menu"
        >
          <Menu size={24} />
        </button>
        
        {/* Espace vide sur mobile pour centrer les boutons */}
        <div className="lg:hidden flex-1" />
        
        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <NotificationCenter />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

