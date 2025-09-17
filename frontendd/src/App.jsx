import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export default function App() {
  const token = localStorage.getItem('token');

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-xl font-bold">Store Ratings</Link>
          <nav className="flex items-center space-x-3">
            {!token ? (
              <>
                <Link to="/login" className="px-3 py-1 rounded bg-blue-600 text-white">Login</Link>
                <Link to="/signup" className="px-3 py-1 rounded bg-green-600 text-white">Signup</Link>
              </>
            ) : (
              <button onClick={logout} className="px-3 py-1 rounded bg-red-500 text-white">Logout</button>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 w-full flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t">
        <div className="max-w-5xl mx-auto px-4 py-4 text-sm text-gray-500">
          Built with React + Tailwind
        </div>
      </footer>
    </div>
  );
}
