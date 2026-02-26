'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Doctor, Consulta } from '@/lib/types';
import Link from 'next/link';

export default function DoctorDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const id = params.id as string;
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [doctorPhotoBlobUrl, setDoctorPhotoBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    return () => {
      if (doctorPhotoBlobUrl) {
        URL.revokeObjectURL(doctorPhotoBlobUrl);
      }
    };
  }, [doctorPhotoBlobUrl]);

  const loadData = async () => {
    try {
      const doctorData = await api.getDoctor(id);
      setDoctor(doctorData);
      
      // Cargar foto del doctor si existe
      if (doctorData.fotoUrl) {
        await loadDoctorPhoto(doctorData.fotoUrl);
      }

      // Cargar consultas del doctor (solo si es admin)
      if (user?.role === 'admin') {
        try {
          const doctorConsultas = await api.getDoctorConsultas(id);
          setConsultas(doctorConsultas);
        } catch (error) {
          console.error('Error loading consultas:', error);
          // Si no puede cargar consultas, continuar sin ellas
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadDoctorPhoto = async (photoPath: string) => {
    try {
      const filename = photoPath.split('/').pop();
      if (!filename) return;
      
      const blob = await api.getFileBlob(filename);
      const blobUrl = URL.createObjectURL(blob);
      setDoctorPhotoBlobUrl(blobUrl);
    } catch (error) {
      console.error(`Error loading doctor photo:`, error);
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

  if (!doctor) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Médico no encontrado</p>
        <Link href="/doctors" className="text-blue-600 hover:underline mt-4 inline-block">
          Volver a médicos
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            href="/doctors"
            className="text-sm sm:text-base text-blue-600 hover:underline mb-2 inline-block"
          >
            ← Volver a médicos
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Dr. {doctor.nombre} {doctor.apellido}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Información Personal</h2>
          
          {/* Foto del doctor */}
          {doctor.fotoUrl && (
            <div className="mb-6 flex justify-center">
              {doctorPhotoBlobUrl ? (
                <img
                  src={doctorPhotoBlobUrl}
                  alt={`Dr. ${doctor.nombre} ${doctor.apellido}`}
                  className="w-40 h-40 rounded-full object-cover border-4 border-gray-200 shadow-lg"
                />
              ) : (
                <div className="w-40 h-40 rounded-full bg-gray-200 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-gray-400 border-t-blue-600 rounded-full animate-spin"></div>
                </div>
              )}
            </div>
          )}

          <dl className="space-y-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Cédula Profesional</dt>
              <dd className="text-sm text-gray-900">{doctor.cedula}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Especialidad</dt>
              <dd className="text-sm text-gray-900">{doctor.especialidad}</dd>
            </div>
            {doctor.telefono && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Teléfono</dt>
                <dd className="text-sm text-gray-900">{doctor.telefono}</dd>
              </div>
            )}
            {doctor.user?.email && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Email</dt>
                <dd className="text-sm text-gray-900">{doctor.user.email}</dd>
              </div>
            )}
            {doctor.direccion && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Dirección</dt>
                <dd className="text-sm text-gray-900">{doctor.direccion}</dd>
              </div>
            )}
            {doctor.consultorio && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Consultorio</dt>
                <dd className="text-sm text-gray-900">{doctor.consultorio.nombre}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Información Adicional</h2>
          <dl className="space-y-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Fecha de Registro</dt>
              <dd className="text-sm text-gray-900">
                {new Date(doctor.createdAt).toLocaleDateString()}
              </dd>
            </div>
            {doctor.updatedAt && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Última Actualización</dt>
                <dd className="text-sm text-gray-900">
                  {new Date(doctor.updatedAt).toLocaleDateString()}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Consultas Realizadas</h2>
        {consultas.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No hay consultas registradas para este médico
          </p>
        ) : (
          <div className="space-y-4">
            {consultas.map((consulta) => (
              <div
                key={consulta.id}
                className="border-l-4 border-blue-500 pl-3 sm:pl-4 py-3 hover:bg-gray-50 rounded"
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-2">
                      <span className="text-xs sm:text-sm font-medium text-gray-900">
                        {new Date(consulta.fechaConsulta).toLocaleDateString()}
                      </span>
                      {consulta.patient && (
                        <span className="text-xs sm:text-sm text-gray-500">
                          - {consulta.patient.nombre} {consulta.patient.apellido}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div>
                        <span className="text-xs font-medium text-gray-500">Diagnóstico:</span>
                        <p className="text-xs sm:text-sm text-gray-900">{consulta.diagnostico}</p>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-gray-500">Tratamiento:</span>
                        <p className="text-xs sm:text-sm text-gray-900">{consulta.tratamiento}</p>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/consultas/${consulta.id}`}
                    className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium sm:ml-4 text-center sm:text-left"
                  >
                    Ver detalles →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
