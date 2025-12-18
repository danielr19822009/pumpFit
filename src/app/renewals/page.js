'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { gymService } from '@/services/gymService';

export default function Renewals() {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [clients, setClients] = useState([]);
    const [filteredClients, setFilteredClients] = useState([]);
    const [selectedClient, setSelectedClient] = useState(null);
    const [renewalPlan, setRenewalPlan] = useState('');
    const [message, setMessage] = useState(null);
    const [view, setView] = useState('expired'); // 'expired', 'all', 'search'

    const plans = {
        student: { label: 'Plan Estudiante', price: 50000 },
        general: { label: 'Plan General', price: 65000 },
        duo: { label: 'Plan Pareja', price: 120000 }
    };

    useEffect(() => {
        loadClients();
    }, []);

    const loadClients = () => {
        const allClients = gymService.getClients();
        setClients(allClients);
    };

    useEffect(() => {
        if (!query) {
            setFilteredClients([]);
            return;
        }
        const lower = query.toLowerCase();
        const results = clients.filter(c =>
            c.name.toLowerCase().includes(lower) ||
            c.id.includes(lower)
        );
        setFilteredClients(results);
    }, [query, clients]);

    const handleSelectClient = (client) => {
        setSelectedClient(client);
        setRenewalPlan(client.plan);
        setView('search');
    };

    const handleRenew = () => {
        if (!selectedClient) return;

        try {
            gymService.renewClient(selectedClient.id, renewalPlan);
            setMessage({ type: 'success', text: `¡Renovación exitosa! ${selectedClient.name} ahora tiene 30 días más.` });
            setSelectedClient(null);
            setQuery('');
            loadClients();

            setTimeout(() => {
                setMessage(null);
                router.push('/');
            }, 2000);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const expiredClients = gymService.getExpiredClients();
    const expiringClients = gymService.getExpiringClients();

    const getClientStatus = (client) => {
        if (!client.expirationDate) return { status: 'unknown', color: '#888', text: 'Sin fecha', days: 0 };

        const expDate = new Date(client.expirationDate);
        const now = new Date();
        const daysUntilExpiration = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiration < 0) {
            return {
                status: 'expired',
                color: '#ff6b6b',
                text: 'Vencido',
                days: Math.abs(daysUntilExpiration),
                info: `Hace ${Math.abs(daysUntilExpiration)} día${Math.abs(daysUntilExpiration) !== 1 ? 's' : ''}`
            };
        } else if (daysUntilExpiration <= 7) {
            return {
                status: 'expiring',
                color: '#ff922b',
                text: 'Por vencer',
                days: daysUntilExpiration,
                info: `${daysUntilExpiration} día${daysUntilExpiration !== 1 ? 's' : ''} restante${daysUntilExpiration !== 1 ? 's' : ''}`
            };
        } else {
            return {
                status: 'active',
                color: '#00ff88',
                text: 'Activo',
                days: daysUntilExpiration,
                info: `Vence ${expDate.toLocaleDateString()}`
            };
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem' }}>Renovaciones y Pagos</h1>

            {message && (
                <div style={{
                    padding: '1rem',
                    background: message.type === 'success' ? '#00ff8820' : '#ff444420',
                    color: message.type === 'success' ? '#00ff88' : '#ff4444',
                    borderRadius: '8px',
                    marginBottom: '1.5rem',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    border: `1px solid ${message.type === 'success' ? '#00ff88' : '#ff4444'}`
                }}>
                    {message.text}
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid var(--border)' }}>
                <button
                    onClick={() => setView('expired')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: 'none',
                        border: 'none',
                        borderBottom: view === 'expired' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: view === 'expired' ? 'var(--primary)' : '#888',
                        fontWeight: view === 'expired' ? 'bold' : 'normal',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    ⚠️ Vencidos ({expiredClients.length})
                </button>
                <button
                    onClick={() => setView('expiring')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: 'none',
                        border: 'none',
                        borderBottom: view === 'expiring' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: view === 'expiring' ? 'var(--primary)' : '#888',
                        fontWeight: view === 'expiring' ? 'bold' : 'normal',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    📅 Por Vencer ({expiringClients.length})
                </button>
                <button
                    onClick={() => setView('all')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: 'none',
                        border: 'none',
                        borderBottom: view === 'all' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: view === 'all' ? 'var(--primary)' : '#888',
                        fontWeight: view === 'all' ? 'bold' : 'normal',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    📋 Todos ({clients.length})
                </button>
                <button
                    onClick={() => { setView('search'); setSelectedClient(null); }}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: 'none',
                        border: 'none',
                        borderBottom: view === 'search' ? '2px solid var(--primary)' : '2px solid transparent',
                        color: view === 'search' ? 'var(--primary)' : '#888',
                        fontWeight: view === 'search' ? 'bold' : 'normal',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    🔍 Buscar
                </button>
            </div>

            {/* Search View */}
            {view === 'search' && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="input-group">
                        <label className="label">Buscar Cliente (Nombre o Cédula)</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="Escribe para buscar..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoFocus
                        />
                    </div>

                    {filteredClients.length > 0 && (
                        <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
                            {filteredClients.map(client => {
                                const status = getClientStatus(client);
                                return (
                                    <div
                                        key={client.id}
                                        onClick={() => handleSelectClient(client)}
                                        style={{
                                            padding: '1rem',
                                            background: 'var(--secondary)',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            border: '2px solid transparent',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{client.name}</div>
                                                <div style={{ fontSize: '0.85rem', color: '#888' }}>ID: {client.id} • Plan: {plans[client.plan].label}</div>
                                                <div style={{ fontSize: '0.85rem', color: status.color, marginTop: '0.25rem' }}>
                                                    {status.info}
                                                </div>
                                            </div>
                                            <span style={{
                                                padding: '0.3rem 0.7rem',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                background: `${status.color}20`,
                                                color: status.color,
                                                border: `1px solid ${status.color}`
                                            }}>
                                                {status.text}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Expired Clients View */}
            {view === 'expired' && (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {expiredClients.length === 0 ? (
                        <div className="card" style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
                            ✅ ¡No hay clientes vencidos!
                        </div>
                    ) : (
                        expiredClients.map(client => {
                            const status = getClientStatus(client);
                            return (
                                <div key={client.id} className="card" style={{ padding: '1rem', background: '#ff6b6b10', border: '1px solid #ff6b6b' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{client.name}</div>
                                            <div style={{ fontSize: '0.9rem', color: '#888' }}>
                                                ID: {client.id} • Plan: {plans[client.plan].label}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#ff6b6b', marginTop: '0.3rem', fontWeight: 'bold' }}>
                                                ⚠️ {status.info}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleSelectClient(client)}
                                            className="btn btn-primary"
                                            style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                                        >
                                            Renovar Ahora
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* Expiring Clients View */}
            {view === 'expiring' && (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {expiringClients.length === 0 ? (
                        <div className="card" style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
                            ✅ No hay clientes próximos a vencer
                        </div>
                    ) : (
                        expiringClients.map(client => {
                            const status = getClientStatus(client);
                            return (
                                <div key={client.id} className="card" style={{ padding: '1rem', background: '#ff922b10', border: '1px solid #ff922b' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{client.name}</div>
                                            <div style={{ fontSize: '0.9rem', color: '#888' }}>
                                                ID: {client.id} • Plan: {plans[client.plan].label}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#ff922b', marginTop: '0.3rem', fontWeight: 'bold' }}>
                                                📅 {status.info}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleSelectClient(client)}
                                            className="btn btn-primary"
                                            style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                                        >
                                            Renovar
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* All Clients View */}
            {view === 'all' && (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'var(--secondary)' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Cliente</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Plan</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Estado</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients
                                .sort((a, b) => {
                                    const aDate = a.expirationDate ? new Date(a.expirationDate) : new Date();
                                    const bDate = b.expirationDate ? new Date(b.expirationDate) : new Date();
                                    return aDate - bDate;
                                })
                                .map(client => {
                                    const status = getClientStatus(client);
                                    return (
                                        <tr key={client.id} style={{ borderTop: '1px solid var(--border)' }}>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ fontWeight: 'bold' }}>{client.name}</div>
                                                <div style={{ fontSize: '0.85rem', color: '#888' }}>ID: {client.id}</div>
                                            </td>
                                            <td style={{ padding: '1rem' }}>{plans[client.plan].label}</td>
                                            <td style={{ padding: '1rem' }}>
                                                <div>
                                                    <span style={{
                                                        padding: '0.2rem 0.6rem',
                                                        borderRadius: '12px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold',
                                                        background: `${status.color}20`,
                                                        color: status.color,
                                                        border: `1px solid ${status.color}`
                                                    }}>
                                                        {status.text}
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '0.25rem' }}>
                                                    {status.info}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                <button
                                                    onClick={() => handleSelectClient(client)}
                                                    className="btn btn-primary"
                                                    style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                                                >
                                                    Renovar
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Renewal Form Modal */}
            {selectedClient && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1rem'
                }}>
                    <div className="card" style={{ maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Renovar Suscripción</h2>

                        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--secondary)', borderRadius: '8px' }}>
                            <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>{selectedClient.name}</div>
                            <div style={{ fontSize: '0.9rem', color: '#888' }}>ID: {selectedClient.id}</div>
                            {selectedClient.expirationDate && (
                                <div style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.5rem' }}>
                                    Vencimiento actual: {new Date(selectedClient.expirationDate).toLocaleDateString()}
                                </div>
                            )}
                        </div>

                        <div className="input-group">
                            <label className="label">Seleccionar Plan</label>
                            <select
                                className="input"
                                value={renewalPlan}
                                onChange={(e) => setRenewalPlan(e.target.value)}
                            >
                                <option value="student">Estudiante</option>
                                <option value="general">General</option>
                                <option value="duo">Pareja</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--secondary)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.25rem' }}>Monto a pagar:</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                ${plans[renewalPlan].price.toLocaleString()}
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.5rem' }}>
                                Nuevo vencimiento: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                            </div>
                        </div>

                        {selectedClient.paymentHistory && selectedClient.paymentHistory.length > 0 && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: '#888' }}>Historial de Pagos</h3>
                                <div style={{ maxHeight: '150px', overflow: 'auto' }}>
                                    {selectedClient.paymentHistory.slice().reverse().map((payment, idx) => (
                                        <div key={idx} style={{
                                            padding: '0.5rem',
                                            background: 'var(--secondary)',
                                            borderRadius: '6px',
                                            marginBottom: '0.5rem',
                                            fontSize: '0.85rem'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span>{new Date(payment.date).toLocaleDateString()}</span>
                                                <span style={{ fontWeight: 'bold' }}>${payment.amount.toLocaleString()}</span>
                                            </div>
                                            <div style={{ color: '#888', fontSize: '0.8rem' }}>
                                                {payment.type === 'registration' ? 'Registro inicial' : 'Renovación'} - {plans[payment.plan].label}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setSelectedClient(null)}
                                className="btn"
                                style={{ flex: 1, background: 'var(--secondary)', color: 'var(--foreground)' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleRenew}
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                            >
                                Confirmar Renovación
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
