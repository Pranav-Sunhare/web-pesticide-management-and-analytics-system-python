import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="btn btn-link nav-link p-2 text-decoration-none border-0 d-flex align-items-center justify-content-center"
      style={{ color: 'var(--text-main)' }}
      title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
    >
      {theme === 'light' ? (
        <Moon size={20} className="text-secondary" />
      ) : (
        <Sun size={20} className="text-warning" />
      )}
    </button>
  );
};

export default ThemeToggle;
