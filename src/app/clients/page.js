'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { gymService } from '@/services/gymService';

export default function Clients() {
    const router = useRouter();
    const [clients, setClients] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingClient, setEditingClient] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', id: '', plan: '' });
    const [message, setMessage] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    const plans = {
        student: { label: 'Plan Estudiante', price: '$50.000' },
        general: { label: 'Plan General', price: '$65.000' },
        duo: { label: 'Plan Pareja', price: '$120.000' }
    };

    useEffect(() => {
        loadClients();
    }, []);

    const loadClients = () => {
        const allClients = gymService.getClients();
        setClients(allClients);
    };

    const filteredClients = searchQuery
        ? clients.filter(c =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.id.includes(searchQuery)
        )
        : clients;

    const handleEdit = (client) => {
        setEditingClient(client);
        setEditForm({
            name: client.name,
            id: client.id,
            plan: client.plan
        });
    };

    const handleUpdate = () => {
        try {
            gymService.updateClient(editingClient.id, editForm);
            setMessage({ type: 'success', text: 'Cliente actualizado exitosamente' });
            setEditingClient(null);
            loadClients();
            setTimeout(() => setMessage(null), 3000);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleDelete = (clientId) => {
        setDeleteConfirm(clientId);
    };

    const confirmDelete = () => {
        try {
            gymService.deleteClient(deleteConfirm);
            setMessage({ type: 'success', text: 'Cliente eliminado exitosamente' });
            setDeleteConfirm(null);
            loadClients();
            setTimeout(() => setMessage(null), 3000);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const getClientStatus = (client) => {
        if (!client.expirationDate) return { color: '#888', text: 'Sin fecha' };

        const expDate = new Date(client.expirationDate);
        const now = new Date();
        const daysUntilExpiration = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiration < 0) {
            return { color: '#ff6b6b', text: 'Vencido', icon: '⚠️' };
        } else if (daysUntilExpiration <= 7) {
            return { color: '#ff922b', text: 'Por vencer', icon: '📅' };
        } else {
            return { color: '#00ff88', text: 'Activo', icon: '✅' };
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Gestión de Clientes</h1>
                <button
                    onClick={() => router.push('/register')}
                    className="btn btn-primary"
                >
                    + Nuevo Cliente
                </button>
            </div>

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

            {/* Buscador */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="input-group" style={{ marginBottom: 0 }}>
                    <label className="label">🔍 Buscar Cliente</label>
                    <input
                        type="text"
                        className="input"
                        placeholder="Buscar por nombre o cédula..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Tabla de Clientes */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'var(--secondary)' }}>
                        <tr>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Cliente</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Plan</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Estado</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Registro</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClients.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
                                    {searchQuery ? 'No se encontraron clientes' : 'No hay clientes registrados'}
                                </td>
                            </tr>
                        ) : (
                            filteredClients.map(client => {
                                const status = getClientStatus(client);
                                return (
                                    <tr key={client.id} style={{ borderTop: '1px solid var(--border)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 'bold' }}>{client.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#888' }}>ID: {client.id}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.3rem 0.7rem',
                                                borderRadius: '6px',
                                                fontSize: '0.8rem',
                                                background: 'var(--secondary)',
                                                border: '1px solid var(--border)'
                                            }}>
                                                {plans[client.plan].label}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.3rem 0.7rem',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                background: `${status.color}20`,
                                                color: status.color,
                                                border: `1px solid ${status.color}`
                                            }}>
                                                {status.icon} {status.text}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.9rem', color: '#888' }}>
                                            {new Date(client.registeredAt).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                <button
                                                    onClick={() => handleEdit(client)}
                                                    className="btn"
                                                    style={{
                                                        padding: '0.4rem 0.8rem',
                                                        fontSize: '0.85rem',
                                                        background: 'var(--primary)',
                                                        color: '#fff'
                                                    }}
                                                >
                                                    ✏️ Editar
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(client.id)}
                                                    className="btn"
                                                    style={{
                                                        padding: '0.4rem 0.8rem',
                                                        fontSize: '0.85rem',
                                                        background: '#ff6b6b20',
                                                        color: '#ff6b6b',
                                                        border: '1px solid #ff6b6b'
                                                    }}
                                                >
                                                    🗑️ Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal de Edición */}
            {editingClient && (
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
                    <div className="card" style={{ maxWidth: '500px', width: '100%' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Editar Cliente</h2>

                        <div className="input-group">
                            <label className="label">Nombre Completo</label>
                            <input
                                type="text"
                                className="input"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            />
                        </div>

                        <div className="input-group">
                            <label className="label">Número de Cédula</label>
                            <input
                                type="text"
                                className="input"
                                value={editForm.id}
                                onChange={(e) => setEditForm({ ...editForm, id: e.target.value })}
                            />
                        </div>

                        <div className="input-group">
                            <label className="label">Plan</label>
                            <select
                                className="input"
                                value={editForm.plan}
                                onChange={(e) => setEditForm({ ...editForm, plan: e.target.value })}
                            >
                                <option value="student">Estudiante</option>
                                <option value="general">General</option>
                                <option value="duo">Pareja</option>
                            </select>
                        </div>

                        <div style={{
                            padding: '1rem',
                            background: 'rgba(255, 193, 7, 0.1)',
                            borderRadius: '8px',
                            border: '1px solid rgba(255, 193, 7, 0.3)',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{ fontSize: '0.85rem', color: '#ffc107' }}>
                                ⚠️ Nota: Esta acción solo edita la información básica. La fecha de vencimiento y el historial de pagos no se modificarán.
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setEditingClient(null)}
                                className="btn"
                                style={{ flex: 1, background: 'var(--secondary)', color: 'var(--foreground)' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleUpdate}
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                            >
                                Guardar Cambios
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación */}
            {deleteConfirm && (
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
                    <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
                        <h2 style={{ marginBottom: '1rem', color: '#ff6b6b' }}>⚠️ Confirmar Eliminación</h2>
                        <p style={{ marginBottom: '1.5rem', color: '#888' }}>
                            ¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer y se eliminarán todos sus datos incluido el historial de pagos y asistencias.
                        </p>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="btn"
                                style={{ flex: 1, background: 'var(--secondary)', color: 'var(--foreground)' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="btn"
                                style={{
                                    flex: 1,
                                    background: '#ff6b6b',
                                    color: '#fff'
                                }}
                            >
                                Sí, Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
