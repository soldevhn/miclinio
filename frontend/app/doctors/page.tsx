'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Doctor, Consultorio } from '@/lib/types';
import toast from 'react-hot-toast';
import { HiPencil, HiTrash, HiEye } from 'react-icons/hi';
import Link from 'next/link';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [consultorios, setConsultorios] = useState<Consultorio[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    cedula: '',
    especialidad: '',
    telefono: '',
    direccion: '',
    email: '',
    password: '',
    fotoUrl: '',
    consultorioId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Limpiar blob URL cuando se cierra el modal
    if (!showModal && photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
    }
  }, [showModal]);

  const loadData = async () => {
    try {
      // Pequeño delay para asegurar que el token esté disponible
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const [doctorsData, consultoriosData] = await Promise.all([
        api.getDoctors().catch(err => {
          console.error('Error cargando doctores:', err);
          // Si es un error 401, podría ser temporal - no hacer nada agresivo
          if (err.message?.includes('sesión') || err.message?.includes('expirado')) {
            // El api.ts ya manejará la limpieza del token si es necesario
            throw err;
          }
          return [];
        }),
        api.getConsultorios().catch(err => {
          console.error('Error cargando consultorios:', err);
          return [];
        }),
      ]);
      setDoctors(doctorsData || []);
      setConsultorios(consultoriosData || []);
    } catch (error: any) {
      console.error('Error loading data:', error);
      // Si es un error de sesión, el api.ts ya manejará la redirección
      if (error.message?.includes('sesión') || error.message?.includes('expirado')) {
        // No hacer nada, el api.ts ya limpiará el token si es necesario
        return;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar que se haya seleccionado un consultorio al crear
    if (!editingDoctor && !formData.consultorioId) {
      toast.error('Debe seleccionar un consultorio para crear el médico');
      return;
    }
    
    // Validar que la contraseña sea superior a 6 caracteres al crear
    if (!editingDoctor && formData.password.length <= 6) {
      toast.error('La contraseña debe tener más de 6 caracteres');
      return;
    }
    
    try {
      if (editingDoctor) {
        // Solo enviar campos permitidos para actualización (sin email, password, cedula)
        // El backend solo acepta: nombre, apellido, especialidad, telefono, direccion, fotoUrl, consultorioId
        const updateData: any = {
          nombre: formData.nombre,
          apellido: formData.apellido,
          especialidad: formData.especialidad,
          telefono: formData.telefono,
          direccion: formData.direccion,
        };
        
        // Agregar fotoUrl si existe
        if (formData.fotoUrl) {
          updateData.fotoUrl = formData.fotoUrl;
        }
        
        // Manejar consultorioId explícitamente: convertir string vacío a null
        if (formData.consultorioId && formData.consultorioId.trim() !== '') {
          updateData.consultorioId = formData.consultorioId;
        } else {
          updateData.consultorioId = null;
        }
        
        await api.updateDoctor(editingDoctor.id, updateData);
      } else {
        await api.createDoctor({
          ...formData,
          ...(formData.fotoUrl && { fotoUrl: formData.fotoUrl }),
        });
      }
      setShowModal(false);
      setEditingDoctor(null);
      resetForm();
      loadData();
      toast.success(editingDoctor ? 'Médico actualizado exitosamente' : 'Médico creado exitosamente');
    } catch (error: any) {
      const errorMessage = error?.message || 'Error al guardar médico';
      toast.error(errorMessage);
      console.error('Error al guardar médico:', error);
    }
  };

  const handleEdit = async (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      nombre: doctor.nombre,
      apellido: doctor.apellido,
      cedula: doctor.cedula,
      especialidad: doctor.especialidad,
      telefono: doctor.telefono,
      direccion: doctor.direccion,
      email: doctor.user?.email || '',
      password: '',
      fotoUrl: doctor.fotoUrl || '',
      consultorioId: doctor.consultorioId || '',
    });
    
    // Cargar foto del doctor si existe
    if (doctor.fotoUrl) {
      try {
        const filename = doctor.fotoUrl.split('/').pop();
        if (filename) {
          const blob = await api.getFileBlob(filename);
          const blobUrl = URL.createObjectURL(blob);
          setPhotoPreviewUrl(blobUrl);
        }
      } catch (error) {
        console.error('Error loading doctor photo:', error);
      }
    }
    
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este médico?')) return;
    try {
      await api.deleteDoctor(id);
      loadData();
      toast.success('Médico eliminado exitosamente');
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar médico');
    }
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

  const resetForm = () => {
    setFormData({
      nombre: '',
      apellido: '',
      cedula: '',
      especialidad: '',
      telefono: '',
      direccion: '',
      email: '',
      password: '',
      fotoUrl: '',
      consultorioId: '',
    });
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Médicos</h1>
        <button
          onClick={() => {
            setEditingDoctor(null);
            resetForm();
            setShowModal(true);
          }}
          className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
        >
          + Nuevo Médico
        </button>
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
                  Cédula
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Especialidad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Consultorio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {doctors.map((doctor) => (
                <tr key={doctor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {doctor.nombre} {doctor.apellido}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {doctor.cedula}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {doctor.especialidad}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {doctor.consultorio?.nombre || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <Link
                      href={`/doctors/${doctor.id}`}
                      className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      title="Ver"
                    >
                      <HiEye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleEdit(doctor)}
                      className="inline-flex items-center px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                      title="Editar"
                    >
                      <HiPencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(doctor.id)}
                      className="inline-flex items-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                      title="Eliminar"
                    >
                      <HiTrash className="w-4 h-4" />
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
        {doctors.map((doctor) => (
          <div key={doctor.id} className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  {doctor.nombre} {doctor.apellido}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Cédula: {doctor.cedula}
                </p>
              </div>
            </div>
            <div className="space-y-2 mb-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Especialidad:</span>
                <span className="text-gray-900">{doctor.especialidad}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Consultorio:</span>
                <span className="text-gray-900">{doctor.consultorio?.nombre || '-'}</span>
              </div>
            </div>
            <div className="flex gap-2 pt-3 border-t border-gray-200">
              <Link
                href={`/doctors/${doctor.id}`}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                <HiEye className="w-4 h-4 mr-1" />
                Ver
              </Link>
              <button
                onClick={() => handleEdit(doctor)}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm"
              >
                <HiPencil className="w-4 h-4 mr-1" />
                Editar
              </button>
              <button
                onClick={() => handleDelete(doctor.id)}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
              >
                <HiTrash className="w-4 h-4 mr-1" />
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-200 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 text-gray-900">
              {editingDoctor ? 'Editar Médico' : 'Nuevo Médico'}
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
                    Apellido *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.apellido}
                    onChange={(e) =>
                      setFormData({ ...formData, apellido: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Cédula Profesional *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.cedula}
                    onChange={(e) =>
                      setFormData({ ...formData, cedula: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Especialidad *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.especialidad}
                    onChange={(e) =>
                      setFormData({ ...formData, especialidad: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Teléfono *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.telefono}
                    onChange={(e) =>
                      setFormData({ ...formData, telefono: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                    disabled={!!editingDoctor}
                    readOnly={!!editingDoctor}
                  />
                </div>
                {!editingDoctor && (
                  <div>
                    <label className="block text-sm font-medium text-gray-900">
                      Contraseña * (mínimo 7 caracteres)
                    </label>
                    <input
                      type="password"
                      required={!editingDoctor}
                      minLength={7}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    />
                    {formData.password.length > 0 && formData.password.length <= 6 && (
                      <p className="mt-1 text-sm text-red-600">
                        La contraseña debe tener más de 6 caracteres
                      </p>
                    )}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Consultorio {!editingDoctor && '*'}
                  </label>
                  <select
                    value={formData.consultorioId}
                    onChange={(e) =>
                      setFormData({ ...formData, consultorioId: e.target.value })
                    }
                    required={!editingDoctor}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                  >
                    <option value="">{editingDoctor ? 'Sin consultorio' : 'Seleccione un consultorio'}</option>
                    {consultorios.filter(c => c.isActive).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900">
                    Foto del Médico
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
                  Dirección *
                </label>
                <input
                  type="text"
                  required
                  value={formData.direccion}
                  onChange={(e) =>
                    setFormData({ ...formData, direccion: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingDoctor(null);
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
