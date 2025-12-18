'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { gymService } from '@/services/gymService';

export default function Home() {
    const [stats, setStats] = useState({
        activeClients: 0,
        todayCheckIns: 0,
        revenue: 0,
        expiredClients: 0,
        expiringClients: 0
    });
    const [expiredList, setExpiredList] = useState([]);
    const [expiringList, setExpiringList] = useState([]);

    useEffect(() => {
        // Migrate existing clients on first load
        gymService.migrateExistingClients();

        // Load stats on mount
        setStats(gymService.getStats());
        setExpiredList(gymService.getExpiredClients());
        setExpiringList(gymService.getExpiringClients());
    }, []);

    return (
        <div style={{ padding: '2rem 0' }}>
            <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem', background: 'linear-gradient(to right, #fff, #999)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Panel de Control
                </h1>
                <p style={{ color: '#888' }}>Bienvenido al sistema de administración de PumpFit</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <StatCard
                    title="Clientes Activos"
                    value={stats.activeClients}
                    icon="👥"
                    color="var(--primary)"
                />
                <StatCard
                    title="Ingresos Hoy"
                    value={stats.todayCheckIns}
                    icon="✅"
                    color="#4dabf7"
                />
                <StatCard
                    title="Ingresos Estimados"
                    value={`$${stats.revenue.toLocaleString()}`}
                    icon="💰"
                    color="#ffd43b"
                />
                <StatCard
                    title="Por Vencer (7 días)"
                    value={stats.expiringClients}
                    icon="📅"
                    color="#ff922b"
                />
                <StatCard
                    title="Clientes Vencidos"
                    value={stats.expiredClients}
                    icon="⚠️"
                    color="#ff6b6b"
                />
            </div>

            {/* Alertas de vencimiento */}
            {(expiredList.length > 0 || expiringList.length > 0) && (
                <div style={{ marginBottom: '3rem' }}>
                    <h2 style={{ marginBottom: '1.5rem', color: '#ff6b6b' }}>⚠️ Alertas de Vencimiento</h2>

                    {expiredList.length > 0 && (
                        <div className="card" style={{ marginBottom: '1.5rem', background: '#ff6b6b10', border: '1px solid #ff6b6b' }}>
                            <h3 style={{ color: '#ff6b6b', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                Clientes Vencidos ({expiredList.length})
                            </h3>
                            <div style={{ display: 'grid', gap: '0.5rem' }}>
                                {expiredList.slice(0, 5).map(client => (
                                    <div key={client.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.75rem',
                                        background: 'var(--background)',
                                        borderRadius: '6px'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>{client.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#888' }}>
                                                Vencido hace {client.daysExpired} día{client.daysExpired !== 1 ? 's' : ''}
                                            </div>
                                        </div>
                                        <Link href="/renewals" className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem', textDecoration: 'none' }}>
                                            Renovar
                                        </Link>
                                    </div>
                                ))}
                            </div>
                            {expiredList.length > 5 && (
                                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                    <Link href="/renewals" style={{ color: '#ff6b6b', textDecoration: 'none' }}>
                                        Ver todos los {expiredList.length} clientes vencidos →
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {expiringList.length > 0 && (
                        <div className="card" style={{ background: '#ff922b10', border: '1px solid #ff922b' }}>
                            <h3 style={{ color: '#ff922b', marginBottom: '1rem', fontSize: '1.1rem' }}>
                                Por Vencer Pronto ({expiringList.length})
                            </h3>
                            <div style={{ display: 'grid', gap: '0.5rem' }}>
                                {expiringList.slice(0, 5).map(client => (
                                    <div key={client.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.75rem',
                                        background: 'var(--background)',
                                        borderRadius: '6px'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>{client.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#888' }}>
                                                Vence en {client.daysRemaining} día{client.daysRemaining !== 1 ? 's' : ''}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {expiringList.length > 5 && (
                                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                                    <Link href="/renewals" style={{ color: '#ff922b', textDecoration: 'none' }}>
                                        Ver todos →
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            <h2 style={{ marginBottom: '1.5rem' }}>Acciones Rápidas</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <ActionCard
                    href="/register"
                    title="Registrar Nuevo Cliente"
                    description="Inscribir un nuevo miembro y asignar un plan."
                    cta="Registrar"
                />
                <ActionCard
                    href="/attendance"
                    title="Marcar Asistencia"
                    description="Registrar el ingreso diario de los clientes."
                    cta="Ir a Asistencia"
                />
                <ActionCard
                    href="/renewals"
                    title="Renovar Suscripciones"
                    description="Gestionar renovaciones y pagos de clientes."
                    cta="Ir a Renovaciones"
                />
                <ActionCard
                    href="/clients"
                    title="Gestionar Clientes"
                    description="Ver, editar y administrar información de clientes."
                    cta="Ver Clientes"
                />
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    return (
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
                width: '50px', height: '50px', borderRadius: '12px',
                background: `${color}20`, color: color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem'
            }}>
                {icon}
            </div>
            <div>
                <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.2rem' }}>{title}</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{value}</div>
            </div>
        </div>
    );
}

function ActionCard({ href, title, description, cta }) {
    return (
        <Link href={href} className="card" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem', color: 'var(--foreground)' }}>{title}</h3>
            <p style={{ color: '#888', marginBottom: '1.5rem', flex: 1 }}>{description}</p>
            <span className="btn btn-primary" style={{ width: '100%' }}>
                {cta}
            </span>
        </Link>
    );
}
