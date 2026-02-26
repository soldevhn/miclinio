'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Protección de rutas
  useEffect(() => {
    // No hacer nada mientras está cargando
    if (isLoading) return;

    // Si no está autenticado y no está en login, redirigir a login
    if (!isAuthenticated && pathname !== '/login') {
      router.replace('/login');
      return;
    }

    // Si está autenticado y está en login, redirigir a dashboard
    if (isAuthenticated && pathname === '/login') {
      router.replace('/dashboard');
      return;
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  // Cerrar sidebar al cambiar de ruta en móviles
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  // Layout completo para usuarios autenticados
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              {/* Botón hamburguesa para móviles */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden mr-3 p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                aria-label="Toggle menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {sidebarOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
              <Link href="/dashboard" className="flex items-center space-x-2 sm:space-x-3">
                <Image
                  src="/logo.jpeg"
                  alt="Logo"
                  width={40}
                  height={40}
                  className="rounded"
                />
                <span className="text-lg sm:text-xl font-semibold text-gray-900">
                  <span className="hidden sm:inline">Sistema Médico</span>
                  <span className="sm:hidden">Sistema</span>
                </span>
              </Link>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <span className="text-xs sm:text-sm text-gray-700 hidden sm:inline">
                {user?.email}
              </span>
              <button
                onClick={logout}
                className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                <span className="hidden sm:inline">Cerrar Sesión</span>
                <span className="sm:hidden">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Overlay para móviles - muy sutil para que se vea claramente el contenido de la página */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-800 bg-opacity-5 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex gap-4 lg:gap-8">
          {/* Sidebar */}
          <aside
            className={`fixed lg:static top-0 left-0 bottom-0 lg:inset-auto z-50 lg:z-auto w-64 bg-white lg:rounded-lg shadow-lg lg:shadow-sm p-4 lg:h-fit transform transition-transform duration-300 ease-in-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}
          >
            <nav className="space-y-2">
              <Link
                href="/dashboard"
                className={`block px-4 py-2 rounded-md transition-colors ${
                  pathname === '/dashboard'
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Dashboard
              </Link>
              
              {user?.role === 'admin' && (
                <>
                  <Link
                    href="/doctors"
                    className={`block px-4 py-2 rounded-md transition-colors ${
                      pathname === '/doctors'
                        ? 'bg-blue-100 text-blue-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Médicos
                  </Link>
                  <Link
                    href="/consultorios"
                    className={`block px-4 py-2 rounded-md transition-colors ${
                      pathname === '/consultorios'
                        ? 'bg-blue-100 text-blue-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Consultorios
                  </Link>
                </>
              )}
              
              <Link
                href="/patients"
                className={`block px-4 py-2 rounded-md transition-colors ${
                  pathname === '/patients'
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Pacientes
              </Link>
              
              {user?.role === 'doctor' && (
                <Link
                  href="/consultas"
                  className={`block px-4 py-2 rounded-md transition-colors ${
                    pathname === '/consultas'
                      ? 'bg-blue-100 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Mis Consultas
                </Link>
              )}
            </nav>
          </aside>

          <main className="flex-1 w-full lg:w-auto">{children}</main>
        </div>
      </div>
    </div>
  );
}
