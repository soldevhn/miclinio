'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import type { Doctor, Consulta, Patient, Consultorio } from '@/lib/types';
import Link from 'next/link';
import { HiUserGroup, HiOfficeBuilding, HiUsers, HiChartBar, HiDocumentText, HiSearch, HiPlus } from 'react-icons/hi';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    doctors: 0,
    patients: 0,
    consultas: 0,
    consultorios: 0,
  });
  const [recentConsultas, setRecentConsultas] = useState<Consulta[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Solo cargar datos si el usuario está disponible y el token está listo
    if (!user) return;

    // Dar un pequeño delay para asegurar que el token esté completamente guardado
    const loadData = async () => {
      
      try {
        if (user.role === 'admin') {
          const [doctors, patients, consultorios] = await Promise.all([
            api.getDoctors().catch(err => {
              console.warn('Error cargando doctores:', err);
              return [];
            }),
            api.getPatients().catch(err => {
              console.warn('Error cargando pacientes:', err);
              return [];
            }),
            api.getConsultorios().catch(err => {
              console.warn('Error cargando consultorios:', err);
              return [];
            }),
          ]);
          setStats({
            doctors: doctors.length || 0,
            patients: patients.length || 0,
            consultas: 0,
            consultorios: consultorios.length || 0,
          });
        } else {
          const [consultas, patients] = await Promise.all([
            api.getMyConsultas().catch(err => {
              console.warn('Error cargando consultas:', err);
              return [];
            }),
            api.getPatients().catch(err => {
              console.warn('Error cargando pacientes:', err);
              return [];
            }),
          ]);
          setStats({
            doctors: 0,
            patients: patients.length || 0,
            consultas: consultas.length || 0,
            consultorios: 0,
          });
          setRecentConsultas((consultas || []).slice(0, 5));
        }
      } catch (error: any) {
        console.error('Error loading dashboard:', error);
        // No hacer nada agresivo aquí, solo loggear el error
        // El Layout manejará la autenticación
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [user]);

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
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Bienvenido, {user?.role === 'admin' ? 'Administrador' : 'Doctor'}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-gray-600">
          Panel de control del sistema de gestión médica
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {user?.role === 'admin' ? (
          <>
            <StatCard
              title="Médicos"
              value={stats.doctors}
              icon={<HiUserGroup className="w-10 h-10 text-indigo-600" />}
              link="/doctors"
            />
            <StatCard
              title="Consultorios"
              value={stats.consultorios}
              icon={<HiOfficeBuilding className="w-10 h-10 text-blue-600" />}
              link="/consultorios"
            />
            <StatCard
              title="Pacientes"
              value={stats.patients}
              icon={<HiUsers className="w-10 h-10 text-green-600" />}
              link="/patients"
            />
            <StatCard
              title="Total"
              value={stats.doctors + stats.consultorios + stats.patients}
              icon={<HiChartBar className="w-10 h-10 text-purple-600" />}
            />
          </>
        ) : (
          <>
            <StatCard
              title="Mis Consultas"
              value={stats.consultas}
              icon={<HiDocumentText className="w-10 h-10 text-blue-600" />}
              link="/consultas"
            />
            <StatCard
              title="Pacientes"
              value={stats.patients}
              icon={<HiUsers className="w-10 h-10 text-green-600" />}
              link="/patients"
            />
          </>
        )}
      </div>

      {user?.role === 'doctor' && recentConsultas.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">
            Consultas Recientes
          </h2>
          <div className="space-y-3">
            {recentConsultas.map((consulta) => (
              <div
                key={consulta.id}
                className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50 rounded"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">
                      {consulta.patient?.nombre} {consulta.patient?.apellido}
                    </p>
                    <p className="text-sm text-gray-600">
                      {consulta.diagnostico}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(consulta.fechaConsulta).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">
          Accesos Rápidos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {user?.role === 'admin' ? (
            <>
              <QuickLink href="/doctors" title="Gestionar Médicos" icon={<HiUserGroup className="w-6 h-6" />} />
              <QuickLink href="/consultorios" title="Gestionar Consultorios" icon={<HiOfficeBuilding className="w-6 h-6" />} />
            </>
          ) : (
            <QuickLink href="/consultas/new" title="Nueva Consulta" icon={<HiPlus className="w-6 h-6" />} />
          )}
          <QuickLink href="/patients" title="Buscar Paciente" icon={<HiSearch className="w-6 h-6" />} />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  link,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  link?: string;
}) {
  const content = (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs sm:text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className="scale-75 sm:scale-100">{icon}</div>
      </div>
    </div>
  );

  if (link) {
    return <Link href={link}>{content}</Link>;
  }

  return content;
}

function QuickLink({
  href,
  title,
  icon,
}: {
  href: string;
  title: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center space-x-3 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
    >
      <span className="text-indigo-600 scale-75 sm:scale-100">{icon}</span>
      <span className="text-sm sm:text-base font-medium text-gray-900">{title}</span>
    </Link>
  );
}
