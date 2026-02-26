'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { Consultorio, Doctor } from '@/lib/types';
import toast from 'react-hot-toast';
import { HiPencil, HiTrash } from 'react-icons/hi';

export default function ConsultoriosPage() {
  const [consultorios, setConsultorios] = useState<Consultorio[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingConsultorio, setEditingConsultorio] = useState<Consultorio | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    descripcion: '',
    isActive: true,
  });

  useEffect(() => {
    loadConsultorios();
  }, []);

  const loadConsultorios = async () => {
    try {
      // Pequeño delay para asegurar que el token esté disponible
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const data = await api.getConsultorios();
      setConsultorios(data);
    } catch (error: any) {
      console.error('Error loading consultorios:', error);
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
    try {
      if (editingConsultorio) {
        // Para edición, incluir isActive
        await api.updateConsultorio(editingConsultorio.id, formData);
      } else {
        // Para creación, no incluir isActive (el backend lo crea como true por defecto)
        const { isActive, ...createData } = formData;
        await api.createConsultorio(createData);
      }
      setShowModal(false);
      setEditingConsultorio(null);
      resetForm();
      loadConsultorios();
      toast.success(editingConsultorio ? 'Consultorio actualizado exitosamente' : 'Consultorio creado exitosamente');
    } catch (error: any) {
      const errorMessage = error?.message || 'Error al guardar consultorio';
      toast.error(errorMessage);
      console.error('Error al guardar consultorio:', error);
    }
  };

  const handleEdit = (consultorio: Consultorio) => {
    setEditingConsultorio(consultorio);
    setFormData({
      nombre: consultorio.nombre,
      direccion: consultorio.direccion,
      telefono: consultorio.telefono,
      descripcion: consultorio.descripcion,
      isActive: consultorio.isActive,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este consultorio?')) return;
    try {
      await api.deleteConsultorio(id);
      loadConsultorios();
      toast.success('Consultorio eliminado exitosamente');
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar consultorio');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      direccion: '',
      telefono: '',
      descripcion: '',
      isActive: true,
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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Consultorios</h1>
        <button
          onClick={() => {
            setEditingConsultorio(null);
            resetForm();
            setShowModal(true);
          }}
          className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
        >
          + Nuevo Consultorio
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {consultorios.map((consultorio) => (
          <div
            key={consultorio.id}
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {consultorio.nombre}
                </h3>
                <span
                  className={`inline-block mt-1 px-2 py-1 text-xs rounded-full ${
                    consultorio.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {consultorio.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p>
                <span className="font-medium">Dirección:</span> {consultorio.direccion}
              </p>
              <p>
                <span className="font-medium">Teléfono:</span> {consultorio.telefono}
              </p>
              {consultorio.descripcion && (
                <p>
                  <span className="font-medium">Descripción:</span>{' '}
                  {consultorio.descripcion}
                </p>
              )}
              {consultorio.doctors && consultorio.doctors.length > 0 && (
                <p>
                  <span className="font-medium">Médicos:</span>{' '}
                  {consultorio.doctors.length}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => handleEdit(consultorio)}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm"
                title="Editar"
              >
                <HiPencil className="w-4 h-4 mr-2" />
                Editar
              </button>
              <button
                onClick={() => handleDelete(consultorio.id)}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                title="Eliminar"
              >
                <HiTrash className="w-4 h-4 mr-2" />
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
              {editingConsultorio ? 'Editar Consultorio' : 'Nuevo Consultorio'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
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
                  Dirección *
                </label>
                <input
                  type="text"
                  required
                  value={formData.direccion}
                  onChange={(e) =>
                    setFormData({ ...formData, direccion: e.target.value })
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
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                />
              </div>
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-900">Activo</span>
                </label>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingConsultorio(null);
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
