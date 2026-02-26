'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { Consulta } from '@/lib/types';
import Link from 'next/link';

export default function ConsultaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [consulta, setConsulta] = useState<Consulta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ url: string; isPdf: boolean; fileName: string } | null>(null);
  const [fileBlobUrls, setFileBlobUrls] = useState<Record<string, string>>({});
  const [patientPhotoBlobUrl, setPatientPhotoBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    loadConsulta();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Limpiar blob URLs SOLO cuando el componente se desmonte
    return () => {
      Object.values(fileBlobUrls).forEach(url => URL.revokeObjectURL(url));
      if (patientPhotoBlobUrl) {
        URL.revokeObjectURL(patientPhotoBlobUrl);
      }
    };
  }, []); // Array vacío para que solo se ejecute al desmontar

  const loadConsulta = async () => {
    try {
      const data = await api.getConsulta(id);
      setConsulta(data);
      
      // Cargar archivos como blobs
      if (data.examenes && data.examenes.length > 0) {
        await loadFileBlobs(data.examenes);
      }

      // Cargar foto del paciente si existe
      if (data.patient?.fotoUrl) {
        await loadPatientPhoto(data.patient.fotoUrl);
      }
    } catch (error) {
      console.error('Error loading consulta:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFileBlobs = async (examenes: string[]) => {
    const urls: Record<string, string> = {};
    
    for (const path of examenes) {
      if (!path) continue;
      
      try {
        const filename = path.split('/').pop();
        if (!filename) continue;
        
        const blob = await api.getFileBlob(filename);
        const blobUrl = URL.createObjectURL(blob);
        urls[path] = blobUrl;
      } catch (error) {
        console.error(`Error loading file ${path}:`, error);
      }
    }
    
    setFileBlobUrls(urls);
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

  if (!consulta) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Consulta no encontrada</p>
        <Link href="/consultas" className="text-blue-600 hover:underline mt-4 inline-block">
          Volver a consultas
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            href="/consultas"
            className="text-sm sm:text-base text-blue-600 hover:underline mb-2 inline-block"
          >
            ← Volver a consultas
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Consulta Médica</h1>
          <p className="text-sm sm:text-base text-gray-600">
            {new Date(consulta.fechaConsulta).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Información del Paciente</h2>
          
          {/* Foto del paciente */}
          {consulta.patient?.fotoUrl && (
            <div className="mb-4 flex justify-center">
              {patientPhotoBlobUrl ? (
                <img
                  src={patientPhotoBlobUrl}
                  alt={`${consulta.patient.nombre} ${consulta.patient.apellido}`}
                  className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 shadow-md"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-gray-400 border-t-blue-600 rounded-full animate-spin"></div>
                </div>
              )}
            </div>
          )}

          <dl className="space-y-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Nombre</dt>
              <dd className="text-sm text-gray-900">
                {consulta.patient?.nombre} {consulta.patient?.apellido}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Identificación</dt>
              <dd className="text-sm text-gray-900">
                {consulta.patient?.identificacion}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Edad</dt>
              <dd className="text-sm text-gray-900">{consulta.patient?.edad} años</dd>
            </div>
            {consulta.patient?.apd && (
              <div>
                <dt className="text-sm font-medium text-red-700">APD</dt>
                <dd className="text-sm text-gray-900 bg-red-50 p-2 rounded">
                  {consulta.patient.apd}
                </dd>
              </div>
            )}
            {consulta.patient?.alergias && (
              <div>
                <dt className="text-sm font-medium text-red-700">Alergias</dt>
                <dd className="text-sm text-gray-900 bg-red-50 p-2 rounded">
                  {consulta.patient.alergias}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Información del Médico</h2>
          <dl className="space-y-2">
            {consulta.doctor && (
              <>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Médico</dt>
                  <dd className="text-sm text-gray-900">
                    Dr. {consulta.doctor.nombre} {consulta.doctor.apellido}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Especialidad</dt>
                  <dd className="text-sm text-gray-900">{consulta.doctor.especialidad}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Cédula</dt>
                  <dd className="text-sm text-gray-900">{consulta.doctor.cedula}</dd>
                </div>
              </>
            )}
          </dl>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Datos de la Consulta</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              HEA (Historia de Enfermedad Actual)
            </label>
            <div className="bg-gray-50 p-4 rounded-md text-sm text-gray-900 whitespace-pre-wrap">
              {consulta.hea}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Examen Físico
            </label>
            <div className="bg-gray-50 p-4 rounded-md text-sm text-gray-900 whitespace-pre-wrap">
              {consulta.examenFisico}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Diagnóstico (Dx)
            </label>
            <div className="bg-gray-50 p-4 rounded-md text-sm text-gray-900">
              {consulta.diagnostico}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tratamiento (Tx)
            </label>
            <div className="bg-gray-50 p-4 rounded-md text-sm text-gray-900 whitespace-pre-wrap">
              {consulta.tratamiento}
            </div>
          </div>

          {consulta.observaciones && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Observaciones
              </label>
              <div className="bg-gray-50 p-4 rounded-md text-sm text-gray-900 whitespace-pre-wrap">
                {consulta.observaciones}
              </div>
            </div>
          )}
        </div>
      </div>

      {(consulta.temperatura ||
        consulta.presionSistolica ||
        consulta.frecuenciaCardiaca ||
        consulta.peso) && (
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Signos Vitales</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {consulta.temperatura && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Temperatura</dt>
                <dd className="text-sm text-gray-900">{consulta.temperatura} °C</dd>
              </div>
            )}
            {consulta.presionSistolica && consulta.presionDiastolica && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Presión Arterial</dt>
                <dd className="text-sm text-gray-900">
                  {consulta.presionSistolica}/{consulta.presionDiastolica} mmHg
                </dd>
              </div>
            )}
            {consulta.frecuenciaCardiaca && (
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Frecuencia Cardíaca
                </dt>
                <dd className="text-sm text-gray-900">{consulta.frecuenciaCardiaca} lpm</dd>
              </div>
            )}
            {consulta.frecuenciaRespiratoria && (
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Frecuencia Respiratoria
                </dt>
                <dd className="text-sm text-gray-900">
                  {consulta.frecuenciaRespiratoria} rpm
                </dd>
              </div>
            )}
            {consulta.peso && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Peso</dt>
                <dd className="text-sm text-gray-900">{consulta.peso} kg</dd>
              </div>
            )}
            {consulta.talla && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Talla</dt>
                <dd className="text-sm text-gray-900">{consulta.talla} m</dd>
              </div>
            )}
          </div>
        </div>
      )}

      {consulta.examenes && consulta.examenes.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Exámenes Médicos</h2>
          <div className="space-y-2">
            {consulta.examenes.map((url, index) => {
              if (!url) return null;
              
              const fileName = url.split('/').pop() || `Archivo ${index + 1}`;
              const isPdf = url.toLowerCase().endsWith('.pdf');
              const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
              const blobUrl = fileBlobUrls[url];
              
              if (!blobUrl) {
                return (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                      <span className="text-sm text-gray-500">Cargando {fileName}...</span>
                    </div>
                  </div>
                );
              }
              
              return (
                <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-gray-50 p-3 rounded-md">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    {isPdf && (
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M4 18h12V6h-4V2H4v16zm-2 1V0h10l4 4v16H2v-1z"/>
                      </svg>
                    )}
                    {isImage && (
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd"/>
                      </svg>
                    )}
                    <span className="text-xs sm:text-sm text-gray-900 truncate">{fileName}</span>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        setSelectedFile({ url: blobUrl, isPdf, fileName });
                        setModalOpen(true);
                      }}
                      className="flex-1 sm:flex-none px-3 py-1 bg-blue-600 text-white text-xs sm:text-sm rounded hover:bg-blue-700 transition-colors"
                    >
                      Ver
                    </button>
                    <a
                      href={blobUrl}
                      download={fileName}
                      className="flex-1 sm:flex-none px-3 py-1 bg-gray-600 text-white text-xs sm:text-sm rounded hover:bg-gray-700 transition-colors inline-flex items-center justify-center"
                      title="Descargar"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal para visualizar exámenes */}
      {modalOpen && selectedFile && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div 
            className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className="flex items-center justify-between p-3 sm:p-4 border-b">
              <h3 className="text-sm sm:text-lg font-semibold text-gray-900 truncate pr-2">{selectedFile.fileName}</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Contenido del modal */}
            <div className="p-2 sm:p-4 overflow-auto max-h-[calc(90vh-8rem)]">
              {selectedFile.isPdf ? (
                <iframe
                  src={selectedFile.url}
                  className="w-full h-[60vh] sm:h-[70vh] border-0"
                  title={selectedFile.fileName}
                />
              ) : (
                <img
                  src={selectedFile.url}
                  alt={selectedFile.fileName}
                  className="max-w-full h-auto mx-auto"
                />
              )}
            </div>

            {/* Footer del modal */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 p-3 sm:p-4 border-t">
              <a
                href={selectedFile.url}
                download={selectedFile.fileName}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Descargar
              </a>
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
