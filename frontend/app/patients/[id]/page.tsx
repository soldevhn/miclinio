'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Patient, Consulta } from '@/lib/types';
import Link from 'next/link';

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = params.id as string;
  const [patient, setPatient] = useState<Patient | null>(null);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [patientPhotoBlobUrl, setPatientPhotoBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    return () => {
      if (patientPhotoBlobUrl) {
        URL.revokeObjectURL(patientPhotoBlobUrl);
      }
    };
  }, [patientPhotoBlobUrl]);

  const loadData = async () => {
    try {
      const [patientData, consultasData] = await Promise.all([
        api.getPatient(id),
        api.getPatientConsultas(id),
      ]);
      setPatient(patientData);
      setConsultas(consultasData);
      
      // Cargar foto del paciente si existe
      if (patientData.fotoUrl) {
        await loadPatientPhoto(patientData.fotoUrl);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPatientPhoto = async (photoPath: string) => {
    try {
      const filename = photoPath.split('/').pop();
      if (!filename) return;
      
      const blob = await api.getFileBlob(filename);
      const blobUrl = URL.createObjectURL(blob);
      setPatientPhotoBlobUrl(blobUrl);
    } catch (error) {
      console.error(`Error loading patient photo:`, error);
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

  if (!patient) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Paciente no encontrado</p>
        <Link href="/patients" className="text-blue-600 hover:underline mt-4 inline-block">
          Volver a pacientes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            href="/patients"
            className="text-sm sm:text-base text-blue-600 hover:underline mb-2 inline-block"
          >
            ← Volver a pacientes
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {patient.nombre} {patient.apellido}
          </h1>
        </div>
        {user?.role === 'doctor' && (
          <Link
            href={`/consultas/new?patientId=${patient.id}`}
            className="w-full sm:w-auto text-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
          >
            Nueva Consulta
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Información Personal</h2>
          
          {/* Foto del paciente */}
          {patient.fotoUrl && (
            <div className="mb-6 flex justify-center">
              {patientPhotoBlobUrl ? (
                <img
                  src={patientPhotoBlobUrl}
                  alt={`${patient.nombre} ${patient.apellido}`}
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
              <dt className="text-sm font-medium text-gray-500">Identificación</dt>
              <dd className="text-sm text-gray-900">{patient.identificacion}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Edad</dt>
              <dd className="text-sm text-gray-900">{patient.edad} años</dd>
            </div>
            {patient.telefono && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Teléfono</dt>
                <dd className="text-sm text-gray-900">{patient.telefono}</dd>
              </div>
            )}
            {patient.email && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Email</dt>
                <dd className="text-sm text-gray-900">{patient.email}</dd>
              </div>
            )}
            {patient.direccion && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Dirección</dt>
                <dd className="text-sm text-gray-900">{patient.direccion}</dd>
              </div>
            )}
            {patient.sexo && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Sexo</dt>
                <dd className="text-sm text-gray-900">{patient.sexo}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-red-700">
            Información Médica Importante
          </h2>
          <div className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-red-700 mb-1">
                APD (Antecedentes Patológicos)
              </dt>
              <dd className="text-sm text-gray-900 bg-red-50 p-3 rounded border border-red-200">
                {patient.apd || 'No registrado'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-red-700 mb-1">Alergias</dt>
              <dd className="text-sm text-gray-900 bg-red-50 p-3 rounded border border-red-200">
                {patient.alergias || 'No registrado'}
              </dd>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Historial de Consultas</h2>
        {consultas.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No hay consultas registradas para este paciente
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
                      {consulta.doctor && (
                        <span className="text-xs sm:text-sm text-gray-500">
                          - Dr. {consulta.doctor.nombre} {consulta.doctor.apellido}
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
