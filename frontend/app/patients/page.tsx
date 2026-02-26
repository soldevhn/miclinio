'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Patient, Consultorio } from '@/lib/types';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { HiPencil, HiEye } from 'react-icons/hi';

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [consultorios, setConsultorios] = useState<Consultorio[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    identificacion: '',
    edad: 0,
    telefono: '',
    email: '',
    direccion: '',
    sexo: '',
    fechaNacimiento: '',
    apd: '',
    alergias: '',
    fotoUrl: '',
    consultorioId: '',
  });

  useEffect(() => {
    loadPatients();
    loadConsultorios();
  }, []);

  useEffect(() => {
    // Limpiar blob URL cuando se cierra el modal
    if (!showModal && photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
    }
  }, [showModal]);

  useEffect(() => {
    if (searchQuery) {
      searchPatients();
    } else {
      loadPatients();
    }
  }, [searchQuery]);

  const loadPatients = async () => {
    try {
      // Pequeño delay para asegurar que el token esté disponible
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const data = await api.getPatients();
      setPatients(data);
    } catch (error: any) {
      console.error('Error loading patients:', error);
      // Si es un error de sesión, el api.ts ya manejará la redirección
      if (error.message?.includes('sesión') || error.message?.includes('expirado')) {
        // No hacer nada, el api.ts ya limpiará el token si es necesario
        return;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadConsultorios = async () => {
    try {
      const data = await api.getConsultorios();
      setConsultorios(data);
    } catch (error) {
      console.error('Error loading consultorios:', error);
    }
  };

  const searchPatients = async () => {
    try {
      const data = await api.searchPatients(searchQuery);
      setPatients(data);
    } catch (error) {
      console.error('Error searching patients:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPatient) {
        const updateData = {
          nombre: formData.nombre,
          ...(formData.apellido && { apellido: formData.apellido }),
          edad: formData.edad,
          ...(formData.telefono && { telefono: formData.telefono }),
          ...(formData.email && { email: formData.email }),
          ...(formData.direccion && { direccion: formData.direccion }),
          ...(formData.sexo && { sexo: formData.sexo }),
          ...(formData.fechaNacimiento && { fechaNacimiento: formData.fechaNacimiento }),
          ...(formData.apd && { apd: formData.apd }),
          ...(formData.alergias && { alergias: formData.alergias }),
          ...(formData.fotoUrl && { fotoUrl: formData.fotoUrl }),
          ...(formData.consultorioId && { consultorioId: formData.consultorioId }),
        };
        await api.updatePatient(editingPatient.id, updateData);
      } else {
        await api.createPatient(formData);
      }
      setShowModal(false);
      setEditingPatient(null);
      resetForm();
      loadPatients();
      toast.success(editingPatient ? 'Paciente actualizado exitosamente' : 'Paciente creado exitosamente');
    } catch (error: any) {
      const errorMessage = error?.message || 'Error al guardar paciente';
      toast.error(errorMessage);
      console.error('Error al guardar paciente:', error);
    }
  };

  const handleEdit = async (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({
      nombre: patient.nombre,
      apellido: patient.apellido || '',
      identificacion: patient.identificacion,
      edad: patient.edad,
      telefono: patient.telefono || '',
      email: patient.email || '',
      direccion: patient.direccion || '',
      sexo: patient.sexo || '',
      fechaNacimiento: patient.fechaNacimiento || '',
      apd: patient.apd || '',
      alergias: patient.alergias || '',
      fotoUrl: patient.fotoUrl || '',
      consultorioId: patient.consultorioId || '',
    });
    
    // Cargar foto del paciente si existe
    if (patient.fotoUrl) {
      try {
        const filename = patient.fotoUrl.split('/').pop();
        if (filename) {
          const blob = await api.getFileBlob(filename);
          const blobUrl = URL.createObjectURL(blob);
          setPhotoPreviewUrl(blobUrl);
        }
      } catch (error) {
        console.error('Error loading patient photo:', error);
      }
    }
    
    setShowModal(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor selecciona una imagen válida');
      return;
    }

    setUploadingPhoto(true);
    try {
      const result = await api.uploadFile(file);
      // El servidor devuelve 'path' en lugar de 'url'
      const photoPath = result.path || result.url;
      setFormData({ ...formData, fotoUrl: photoPath });
      
      // Crear blob URL local para preview
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
      const blobUrl = URL.createObjectURL(file);
      setPhotoPreviewUrl(blobUrl);
      
      toast.success('Foto subida exitosamente');
    } catch (error: any) {
      toast.error(error.message || 'Error al subir la foto');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este paciente?')) return;
    try {
      await api.deletePatient(id);
      loadPatients();
      toast.success('Paciente eliminado exitosamente');
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar paciente');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      apellido: '',
      identificacion: '',
      edad: 0,
      telefono: '',
      email: '',
      direccion: '',
      sexo: '',
      fechaNacimiento: '',
      apd: '',
      alergias: '',
      fotoUrl: '',
      consultorioId: '',
    });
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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Pacientes</h1>
        <button
          onClick={() => {
            setEditingPatient(null);
            resetForm();
            setShowModal(true);
          }}
          className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
        >
          + Nuevo Paciente
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4">
        <input
          type="text"
          placeholder="Buscar por nombre o identificación..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
        />
      </div>

      {/* Vista de tabla para desktop */}
      <div className="hidden md:block bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Identificación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Edad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Teléfono
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {patients.map((patient) => (
                <tr key={patient.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {patient.nombre} {patient.apellido}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.identificacion}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.edad} años
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.telefono || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <Link
                      href={`/patients/${patient.id}`}
                      className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      title="Ver"
                    >
                      <HiEye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleEdit(patient)}
                      className="inline-flex items-center px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                      title="Editar"
                    >
                      <HiPencil className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vista de cards para móviles */}
      <div className="md:hidden space-y-3">
        {patients.map((patient) => (
          <div key={patient.id} className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  {patient.nombre} {patient.apellido}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  ID: {patient.identificacion}
                </p>
              </div>
            </div>
            <div className="space-y-2 mb-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Edad:</span>
                <span className="text-gray-900">{patient.edad} años</span>
              </div>
              {patient.telefono && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Teléfono:</span>
                  <span className="text-gray-900">{patient.telefono}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2 pt-3 border-t border-gray-200">
              <Link
                href={`/patients/${patient.id}`}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                <HiEye className="w-4 h-4 mr-1" />
                Ver
              </Link>
              <button
                onClick={() => handleEdit(patient)}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm"
              >
                <HiPencil className="w-4 h-4 mr-1" />
                Editar
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-200 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 text-gray-900">
              {editingPatient ? 'Editar Paciente' : 'Nuevo Paciente'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) =>
                      setFormData({ ...formData, nombre: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Apellido
                  </label>
                  <input
                    type="text"
                    value={formData.apellido}
                    onChange={(e) =>
                      setFormData({ ...formData, apellido: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Identificación *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.identificacion}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        identificacion: e.target.value,
                      })
                    }
                    disabled={!!editingPatient}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Edad *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="150"
                    value={formData.edad}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        edad: parseInt(e.target.value) || 0,
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={formData.telefono}
                    onChange={(e) =>
                      setFormData({ ...formData, telefono: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Sexo
                  </label>
                  <select
                    value={formData.sexo}
                    onChange={(e) =>
                      setFormData({ ...formData, sexo: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  >
                    <option value="">Seleccionar</option>
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                    <option value="O">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Fecha de Nacimiento
                  </label>
                  <input
                    type="date"
                    value={formData.fechaNacimiento}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fechaNacimiento: e.target.value,
                      })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Consultorio
                  </label>
                  <select
                    value={formData.consultorioId}
                    onChange={(e) =>
                      setFormData({ ...formData, consultorioId: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  >
                    <option value="">Seleccionar</option>
                    {consultorios.map((consultorio) => (
                      <option key={consultorio.id} value={consultorio.id}>
                        {consultorio.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Foto del Paciente
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                  {uploadingPhoto && (
                    <p className="text-sm text-blue-600 mt-1">Subiendo...</p>
                  )}
                  {photoPreviewUrl && (
                    <div className="mt-2">
                      <img
                        src={photoPreviewUrl}
                        alt="Preview"
                        className="w-24 h-24 object-cover rounded-full border-2 border-gray-300"
                      />
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900">
                  Dirección
                </label>
                <input
                  type="text"
                  value={formData.direccion}
                  onChange={(e) =>
                    setFormData({ ...formData, direccion: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-red-700">
                  APD (Antecedentes Patológicos)
                </label>
                <textarea
                  value={formData.apd}
                  onChange={(e) =>
                    setFormData({ ...formData, apd: e.target.value })
                  }
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  placeholder="Enfermedades previas del paciente"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-red-700">
                  Alergias
                </label>
                <textarea
                  value={formData.alergias}
                  onChange={(e) =>
                    setFormData({ ...formData, alergias: e.target.value })
                  }
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  placeholder="Alergias conocidas"
                />
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingPatient(null);
                    resetForm();
                  }}
                  className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-sm sm:text-base"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm sm:text-base"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
