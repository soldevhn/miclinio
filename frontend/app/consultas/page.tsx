'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Consulta } from '@/lib/types';
import Link from 'next/link';

export default function ConsultasPage() {
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadConsultas();
  }, []);

  const loadConsultas = async () => {
    try {
      const data = await api.getMyConsultas();
      setConsultas(data);
    } catch (error) {
      console.error('Error loading consultas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Mis Consultas</h1>
        <Link
          href="/consultas/new"
          className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base text-center"
        >
          + Nueva Consulta
        </Link>
      </div>

      {consultas.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 sm:p-12 text-center">
          <p className="text-gray-500 mb-4 text-sm sm:text-base">No tienes consultas registradas</p>
          <Link
            href="/consultas/new"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
          >
            Crear Primera Consulta
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {consultas.map((consulta) => (
            <div
              key={consulta.id}
              className="bg-white rounded-lg shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0">
                <div className="flex-1 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                      {consulta.patient?.nombre} {consulta.patient?.apellido}
                    </h3>
                    <span className="text-xs sm:text-sm text-gray-500">
                      {new Date(consulta.fechaConsulta).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs sm:text-sm font-medium text-gray-500">
                        Diagnóstico:
                      </span>
                      <p className="text-xs sm:text-sm text-gray-900">{consulta.diagnostico}</p>
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-medium text-gray-500">
                        Tratamiento:
                      </span>
                      <p className="text-xs sm:text-sm text-gray-900 line-clamp-2">
                        {consulta.tratamiento}
                      </p>
                    </div>
                  </div>
                </div>
                <Link
                  href={`/consultas/${consulta.id}`}
                  className="w-full sm:w-auto text-center px-4 py-2 text-xs sm:text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Ver Detalles
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
