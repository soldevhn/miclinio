// Servicio API para comunicarse con el backend

import type {
  Doctor,
  Consultorio,
  Patient,
  Consulta,
  CreateDoctorDto,
  CreateConsultorioDto,
  CreatePatientDto,
  CreateConsultaDto,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class ApiService {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    
    // Construir headers como Record para poder acceder a ellos de forma segura
    const headersObj: Record<string, string> = {};
    
    // Convertir HeadersInit a objeto si es necesario
    if (options.headers) {
      if (options.headers instanceof Headers) {
        options.headers.forEach((value, key) => {
          headersObj[key] = value;
        });
      } else if (Array.isArray(options.headers)) {
        options.headers.forEach(([key, value]) => {
          headersObj[key] = value;
        });
      } else {
        Object.assign(headersObj, options.headers);
      }
    }

    // Solo agregar Content-Type si no está definido y hay body
    const hasContentType = headersObj['Content-Type'] || headersObj['content-type'];
    if (!hasContentType && options.body) {
      headersObj['Content-Type'] = 'application/json';
    }

    // Incluir token de autorización para todos los endpoints excepto login
    if (token && !endpoint.includes('/auth/login')) {
      headersObj['Authorization'] = `Bearer ${token}`;
    }
    
    // Log para debugging en desarrollo
    if (process.env.NODE_ENV === 'development') {
      console.log('API Request:', {
        endpoint,
        hasToken: !!token,
        tokenPreview: token ? `${token.substring(0, 20)}...` : 'none',
        method: options.method || 'GET',
        authHeader: headersObj['Authorization'] ? 'Present' : 'Missing',
      });
    }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: headersObj,
      });

      // Log para debugging (solo en desarrollo)
      if (process.env.NODE_ENV === 'development' && !response.ok) {
        console.log('API Error:', {
          endpoint,
          status: response.status,
          statusText: response.statusText,
          hasToken: !!token,
        });
      }

      if (!response.ok) {
        let error: any;
        try {
          const text = await response.text();
          if (text) {
            error = JSON.parse(text);
          } else {
            error = { message: `HTTP ${response.status}`, error: response.statusText };
          }
        } catch {
          error = { message: 'Error desconocido', error: `HTTP ${response.status}` };
        }
        
        // Manejo específico de errores de autorización
        if (response.status === 401) {
          const currentToken = this.getToken();
          
          // Si hay token y recibimos 401, el token es inválido o expirado
          if (currentToken) {
            // Limpiar sesión
            if (typeof window !== 'undefined') {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              // Solo redirigir si no estamos ya en login
              if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
              }
            }
            throw new Error('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
          }
          
          // Si no hay token, solo mostrar error
          const errorMsg = error.message || error.error || 'No estás autenticado. Por favor, inicia sesión.';
          throw new Error(errorMsg);
        }
        
        if (response.status === 403) {
          const errorMsg = error.message || error.error || 'No tienes permisos para realizar esta acción';
          throw new Error(errorMsg);
        }
        
        const errorMsg = error.message || error.error || `Error ${response.status}: ${response.statusText}`;
        throw new Error(errorMsg);
      }

      // Manejar respuestas vacías
      const text = await response.text();
      if (!text) {
        return {} as T;
      }
      
      return JSON.parse(text);
    } catch (error: any) {
      // Si es un error de red o conexión, no limpiar el token
      if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
        throw new Error('Error de conexión. Verifica que el servidor esté en ejecución.');
      }
      // Re-lanzar otros errores
      throw error;
    }
  }

  // Auth
  async login(email: string, password: string) {
    // El login no debe incluir el header Authorization
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        let error: any;
        try {
          const text = await response.text();
          if (text) {
            error = JSON.parse(text);
          } else {
            error = { message: `HTTP ${response.status}`, error: response.statusText };
          }
        } catch {
          error = { message: 'Error al iniciar sesión', error: `HTTP ${response.status}` };
        }
        
        const errorMsg = error.message || error.error || 'Credenciales inválidas';
        throw new Error(errorMsg);
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      // Si es un error de red o conexión
      if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
        throw new Error('Error de conexión. Verifica que el servidor esté en ejecución.');
      }
      // Re-lanzar otros errores
      throw error;
    }
  }

  // Doctors
  async getDoctors() {
    return this.request<Doctor[]>('/doctors');
  }

  async getDoctor(id: string) {
    return this.request<Doctor>(`/doctors/${id}`);
  }

  async getMyProfile() {
    return this.request<Doctor>('/doctors/me');
  }

  async createDoctor(data: CreateDoctorDto) {
    return this.request<Doctor>('/doctors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDoctor(id: string, data: Partial<CreateDoctorDto>) {
    return this.request<Doctor>(`/doctors/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteDoctor(id: string) {
    return this.request(`/doctors/${id}`, {
      method: 'DELETE',
    });
  }

  // Consultorios
  async getConsultorios() {
    return this.request<Consultorio[]>('/consultorios');
  }

  async getConsultorio(id: string) {
    return this.request<Consultorio>(`/consultorios/${id}`);
  }

  async createConsultorio(data: CreateConsultorioDto) {
    return this.request<Consultorio>('/consultorios', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateConsultorio(id: string, data: Partial<CreateConsultorioDto>) {
    return this.request<Consultorio>(`/consultorios/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteConsultorio(id: string) {
    return this.request(`/consultorios/${id}`, {
      method: 'DELETE',
    });
  }

  async getConsultorioPatients(id: string) {
    return this.request<Patient[]>(`/consultorios/${id}/patients`);
  }

  // Patients
  async getPatients() {
    return this.request<Patient[]>('/patients');
  }

  async searchPatients(query: string) {
    return this.request<Patient[]>(`/patients/search?q=${encodeURIComponent(query)}`);
  }

  async getPatient(id: string) {
    return this.request<Patient>(`/patients/${id}`);
  }

  async createPatient(data: CreatePatientDto) {
    return this.request<Patient>('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePatient(id: string, data: Partial<CreatePatientDto>) {
    return this.request<Patient>(`/patients/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deletePatient(id: string) {
    return this.request(`/patients/${id}`, {
      method: 'DELETE',
    });
  }

  // Consultas
  async getMyConsultas() {
    return this.request<Consulta[]>('/consultas/my-consultas');
  }

  async getConsulta(id: string) {
    return this.request<Consulta>(`/consultas/${id}`);
  }

  async getPatientConsultas(patientId: string) {
    return this.request<Consulta[]>(`/consultas/patient/${patientId}`);
  }

  async getDoctorConsultas(doctorId: string) {
    return this.request<Consulta[]>(`/consultas/doctor/${doctorId}`);
  }

  async createConsulta(data: CreateConsultaDto) {
    return this.request<Consulta>('/consultas', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateConsulta(id: string, data: Partial<CreateConsultaDto>) {
    return this.request<Consulta>(`/consultas/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteConsulta(id: string) {
    return this.request(`/consultas/${id}`, {
      method: 'DELETE',
    });
  }

  // Uploads
  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = this.getToken();
    if (!token) {
      throw new Error('No estás autenticado. Por favor, inicia sesión.');
    }

    try {
      const response = await fetch(`${API_URL}/uploads/file`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // No incluir Content-Type, el navegador lo establecerá automáticamente con el boundary para FormData
        },
        body: formData,
      });

      if (!response.ok) {
        let error: any;
        try {
          const text = await response.text();
          if (text) {
            error = JSON.parse(text);
          } else {
            error = { message: `HTTP ${response.status}`, error: response.statusText };
          }
        } catch {
          error = { message: 'Error al subir archivo', error: `HTTP ${response.status}` };
        }
        
        if (response.status === 401) {
          // Limpiar sesión si el token es inválido
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (!window.location.pathname.includes('/login')) {
              window.location.href = '/login';
            }
          }
          throw new Error('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
        }
        
        const errorMsg = error.message || error.error || 'Error al subir archivo';
        throw new Error(errorMsg);
      }

      return response.json();
    } catch (error: any) {
      if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
        throw new Error('Error de conexión. Verifica que el servidor esté en ejecución.');
      }
      throw error;
    }
  }

  async getFileBlob(filename: string): Promise<Blob> {
    const token = this.getToken();
    if (!token) throw new Error('No estás autenticado');

    const response = await fetch(`${API_URL}/uploads/${filename}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Error al obtener el archivo');
    }

    return response.blob();
  }
}

export const api = new ApiService();
