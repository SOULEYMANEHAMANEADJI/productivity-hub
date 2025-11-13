import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import DataLoader from '../common/DataLoader';
import { useAppStore } from '../../store/useAppStore';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';

export default function Layout() {
  const { sidebarCollapsed, theme } = useAppStore();

  // Appliquer le thème
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  return (
    <DataLoader>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Sidebar />
        <div className={`transition-all duration-300 ${
          // Sur mobile: pas de margin (sidebar en overlay)
          // Sur desktop: margin selon sidebar collapsed
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}>
          <Header />
          <main className="p-4 md:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
        <Toaster position="top-right" />
      </div>
    </DataLoader>
  );
}

