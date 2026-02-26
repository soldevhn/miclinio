'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Patient, Consulta } from '@/lib/types';
import toast from 'react-hot-toast';

function NewConsultaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientIdParam = searchParams.get('patientId');

  const [patient, setPatient] = useState<Patient | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [previousConsultas, setPreviousConsultas] = useState<Consulta[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [examenesFiles, setExamenesFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    patientId: patientIdParam || '',
    fechaConsulta: new Date().toISOString().split('T')[0],
    hea: '',
    examenFisico: '',
    diagnostico: '',
    tratamiento: '',
    observaciones: '',
    temperatura: '',
    presionSistolica: '',
    presionDiastolica: '',
    frecuenciaCardiaca: '',
    frecuenciaRespiratoria: '',
    peso: '',
    talla: '',
  });

  useEffect(() => {
    if (patientIdParam) {
      loadPatient(patientIdParam);
    }
  }, [patientIdParam]);

  useEffect(() => {
    if (formData.patientId) {
      loadPreviousConsultas(formData.patientId);
    }
  }, [formData.patientId]);

  const loadPatient = async (id: string) => {
    try {
      const data = await api.getPatient(id);
      setPatient(data);
      setFormData((prev) => ({ ...prev, patientId: id }));
    } catch (error) {
      console.error('Error loading patient:', error);
    }
  };

  const loadPreviousConsultas = async (id: string) => {
    try {
      const data = await api.getPatientConsultas(id);
      setPreviousConsultas(data);
    } catch (error) {
      console.error('Error loading previous consultas:', error);
    }
  };

  const searchPatients = async () => {
    if (!searchQuery) return;
    try {
      const data = await api.searchPatients(searchQuery);
      setPatients(data);
    } catch (error) {
      console.error('Error searching patients:', error);
    }
  };

  const handleSelectPatient = async (selectedPatient: Patient) => {
    setPatient(selectedPatient);
    setFormData((prev) => ({ ...prev, patientId: selectedPatient.id }));
    setPatients([]);
    setSearchQuery('');
    await loadPreviousConsultas(selectedPatient.id);
  };

  const handleExamUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo (PDF o imagen)
    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Solo se permiten archivos PDF o imágenes (JPG, PNG, GIF, WebP)');
      e.target.value = ''; // Limpiar el input
      return;
    }

    // Validar tamaño máximo (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error('El archivo no debe superar los 10MB');
      e.target.value = ''; // Limpiar el input
      return;
    }

    // Agregar archivo a la lista en memoria
    setExamenesFiles([...examenesFiles, file]);
    toast.success('Archivo agregado');
    // Limpiar el input
    e.target.value = '';
  };

  const handleRemoveExam = (index: number) => {
    setExamenesFiles(examenesFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patientId) {
      toast.error('Debes seleccionar un paciente');
      return;
    }

    setIsLoading(true);
    try {
      // Subir archivos primero si hay alguno
      let examenesUrls: string[] = [];
      if (examenesFiles.length > 0) {
        const toastId = toast.loading(`Subiendo ${examenesFiles.length} archivo(s)...`);
        for (let i = 0; i < examenesFiles.length; i++) {
          const file = examenesFiles[i];
          try {
            console.log(`Subiendo archivo ${i + 1}/${examenesFiles.length}:`, file.name);
            const result = await api.uploadFile(file);
            console.log('Resultado de subida:', result);
            
            // El servidor retorna 'path' en lugar de 'url'
            const url = result.path || result.url;
            if (url) {
              examenesUrls.push(url);
              console.log('URL agregada:', url);
            } else {
              console.error('No se recibió URL del servidor:', result);
              toast.error(`No se pudo subir ${file.name}`);
            }
          } catch (error: any) {
            console.error('Error al subir archivo:', error);
            toast.error(`Error al subir ${file.name}: ${error.message}`);
          }
        }
        toast.dismiss(toastId);
        
        if (examenesUrls.length > 0) {
          toast.success(`${examenesUrls.length} archivo(s) subido(s) exitosamente`);
          console.log('URLs de exámenes a enviar:', examenesUrls);
        }
      }
      console.log('Formulario de consulta:', formData);
      const dataToSend = {
        ...formData,
        temperatura: formData.temperatura ? parseFloat(formData.temperatura) : undefined,
        presionSistolica: formData.presionSistolica
          ? parseFloat(formData.presionSistolica)
          : undefined,
        presionDiastolica: formData.presionDiastolica
          ? parseFloat(formData.presionDiastolica)
          : undefined,
        frecuenciaCardiaca: formData.frecuenciaCardiaca
          ? parseFloat(formData.frecuenciaCardiaca)
          : undefined,
        frecuenciaRespiratoria: formData.frecuenciaRespiratoria
          ? parseFloat(formData.frecuenciaRespiratoria)
          : undefined,
        peso: formData.peso ? parseFloat(formData.peso) : undefined,
        talla: formData.talla ? parseFloat(formData.talla) : undefined,
        examenes: examenesUrls.length > 0 ? examenesUrls : undefined,
      };
      
      console.log('Datos a enviar:', dataToSend);
      await api.createConsulta(dataToSend);
      toast.success('Consulta creada exitosamente');
      router.push('/consultas');
    } catch (error: any) {
      console.error('Error completo:', error);
      toast.error(error.message || 'Error al crear consulta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Nueva Consulta Médica</h1>
        <p className="mt-2 text-sm sm:text-base text-gray-600">Registra una nueva consulta médica</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {/* Selección de Paciente */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Paciente</h2>
          {!patient ? (
            <div>
              <input
                type="text"
                placeholder="Buscar paciente por nombre o identificación..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value) {
                    searchPatients();
                  } else {
                    setPatients([]);
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {patients.length > 0 && (
                <div className="mt-2 border border-gray-200 rounded-md max-h-48 overflow-y-auto">
                  {patients.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPatient(p)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">
                        {p.nombre} {p.apellido}
                      </div>
                      <div className="text-sm text-gray-900">
                        ID: {p.identificacion} - Edad: {p.edad} años
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
              <div>
                <p className="font-medium text-gray-900">
                  {patient.nombre} {patient.apellido}
                </p>
                <p className="text-sm text-gray-500">
                  ID: {patient.identificacion} - Edad: {patient.edad} años
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPatient(null);
                  setFormData((prev) => ({ ...prev, patientId: '' }));
                  setPreviousConsultas([]);
                }}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Cambiar
              </button>
            </div>
          )}
        </div>

        {/* APD y Alergias - Siempre visibles en rojo */}
        {patient && (patient.apd || patient.alergias) && (
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 text-red-800">
              ⚠️ Información Médica Importante
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-red-700 mb-1">
                  APD (Antecedentes Patológicos)
                </label>
                <div className="bg-white p-3 rounded border border-red-200 text-gray-900">
                  {patient.apd || 'No registrado'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-red-700 mb-1">
                  Alergias
                </label>
                <div className="bg-white p-3 rounded border border-red-200 text-gray-900">
                  {patient.alergias || 'No registrado'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Datos de la Consulta */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Datos de la Consulta</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de Consulta *
            </label>
            <input
              type="date"
              required
              value={formData.fechaConsulta}
              onChange={(e) =>
                setFormData({ ...formData, fechaConsulta: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              HEA (Historia de Enfermedad Actual) *
            </label>
            <textarea
              required
              rows={5}
              value={formData.hea}
              onChange={(e) => setFormData({ ...formData, hea: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              placeholder="Descripción detallada del motivo de consulta y síntomas actuales"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Examen Físico *
            </label>
            <textarea
              required
              rows={5}
              value={formData.examenFisico}
              onChange={(e) =>
                setFormData({ ...formData, examenFisico: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              placeholder="Hallazgos del examen físico, signos vitales y observaciones"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dx (Diagnóstico) *
            </label>
            <input
              type="text"
              required
              value={formData.diagnostico}
              onChange={(e) =>
                setFormData({ ...formData, diagnostico: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              placeholder="Diagnóstico médico"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tx (Tratamiento) *
            </label>
            <textarea
              required
              rows={5}
              value={formData.tratamiento}
              onChange={(e) =>
                setFormData({ ...formData, tratamiento: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              placeholder="Plan de tratamiento completo, medicamentos, dosis y recomendaciones"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observaciones
            </label>
            <textarea
              rows={3}
              value={formData.observaciones}
              onChange={(e) =>
                setFormData({ ...formData, observaciones: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
            />
          </div>
        </div>

        {/* Signos Vitales */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Signos Vitales (Opcional)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Temperatura (°C)
              </label>
              <input
                type="number"
                step="0.1"
                min="30"
                max="45"
                value={formData.temperatura}
                onChange={(e) =>
                  setFormData({ ...formData, temperatura: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Presión Sistólica
              </label>
              <input
                type="number"
                min="50"
                max="250"
                value={formData.presionSistolica}
                onChange={(e) =>
                  setFormData({ ...formData, presionSistolica: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Presión Diastólica
              </label>
              <input
                type="number"
                min="30"
                max="150"
                value={formData.presionDiastolica}
                onChange={(e) =>
                  setFormData({ ...formData, presionDiastolica: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frecuencia Cardíaca (lpm)
              </label>
              <input
                type="number"
                min="40"
                max="200"
                value={formData.frecuenciaCardiaca}
                onChange={(e) =>
                  setFormData({ ...formData, frecuenciaCardiaca: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frecuencia Respiratoria (rpm)
              </label>
              <input
                type="number"
                min="8"
                max="40"
                value={formData.frecuenciaRespiratoria}
                onChange={(e) =>
                  setFormData({ ...formData, frecuenciaRespiratoria: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="300"
                value={formData.peso}
                onChange={(e) =>
                  setFormData({ ...formData, peso: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Talla (metros)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.3"
                max="2.5"
                value={formData.talla}
                onChange={(e) =>
                  setFormData({ ...formData, talla: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Exámenes Médicos */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">
            Exámenes Médicos (PDFs/Imágenes)
          </h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subir archivo de examen
            </label>
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={handleExamUpload}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
            />
            {examenesFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-gray-700">
                  Archivos seleccionados ({examenesFiles.length}):
                </p>
                {examenesFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm text-gray-900 flex-1">
                      {file.name} ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExam(index)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-800 text-sm ml-2"
                    >
                      Eliminar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Consultas Anteriores */}
        {previousConsultas.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-900">Consultas Anteriores</h2>
            <div className="space-y-4">
              {previousConsultas.map((consulta) => (
                <div
                  key={consulta.id}
                  className="border-l-4 border-blue-500 pl-4 py-3 bg-gray-50 rounded"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-sm font-medium text-gray-900">
                          {new Date(consulta.fechaConsulta).toLocaleDateString()}
                        </span>
                        {consulta.doctor && (
                          <span className="text-sm text-gray-500">
                            - Dr. {consulta.doctor.nombre} {consulta.doctor.apellido}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 text-sm">
                        <div>
                          <span className="font-medium text-gray-500">Dx:</span>{' '}
                          <span className="text-gray-900">{consulta.diagnostico}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-500">Tx:</span>{' '}
                          <span className="text-gray-900">{consulta.tratamiento}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-500">HEA:</span>{' '}
                          <span className="text-gray-900 line-clamp-2">
                            {consulta.hea}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full sm:w-auto px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-sm sm:text-base"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading || !formData.patientId}
            className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          >
            {isLoading ? 'Guardando...' : 'Guardar Consulta'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewConsultaPage() {
  return (
    <Suspense fallback={
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nueva Consulta Médica</h1>
          <p className="mt-2 text-gray-600">Cargando...</p>
        </div>
      </div>
    }>
      <NewConsultaContent />
    </Suspense>
  );
}
