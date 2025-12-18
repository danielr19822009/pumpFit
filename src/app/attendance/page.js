'use client';

import { useState, useEffect } from 'react';
import { gymService } from '@/services/gymService';
import { QRCodeSVG } from 'qrcode.react';

export default function Attendance() {
    const [query, setQuery] = useState('');
    const [clients, setClients] = useState([]);
    const [filteredClients, setFilteredClients] = useState([]);
    const [recentLog, setRecentLog] = useState([]);
    const [message, setMessage] = useState(null);
    const [showQR, setShowQR] = useState(true);

    useEffect(() => {
        // Load initial data
        setClients(gymService.getClients());
        setRecentLog(gymService.getAttendance());
    }, []);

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

    const handleCheckIn = (client) => {
        try {
            const log = gymService.checkIn(client.id);
            setRecentLog([log, ...recentLog]);
            setMessage({ type: 'success', text: `¡Bienvenido ${client.name}!` });
            setQuery(''); // Reset search

            // Auto hide message
            setTimeout(() => setMessage(null), 3000);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
            setTimeout(() => setMessage(null), 3000);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem' }}>Control de Asistencia</h1>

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

            {/* QR Code Section */}
            <div className="card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem' }}>📱 Check-in Móvil</h3>
                    <button
                        onClick={() => setShowQR(!showQR)}
                        className="btn"
                        style={{
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.85rem',
                            background: 'var(--secondary)',
                            color: 'var(--foreground)'
                        }}
                    >
                        {showQR ? 'Ocultar QR' : 'Mostrar QR'}
                    </button>
                </div>

                {showQR && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'auto 1fr',
                        gap: '2rem',
                        alignItems: 'center'
                    }}>
                        <div style={{
                            padding: '1rem',
                            background: '#fff',
                            borderRadius: '12px',
                            display: 'inline-flex',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }}>
                            <QRCodeSVG
                                value={typeof window !== 'undefined' ? `${window.location.origin}/mobile-checkin` : 'https://pumpfit.com/mobile-checkin'}
                                size={180}
                                level="H"
                                includeMargin={true}
                                imageSettings={{
                                    src: "/logo.png",
                                    height: 40,
                                    width: 40,
                                    excavate: true
                                }}
                            />
                        </div>
                        <div>
                            <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem', color: 'var(--primary)' }}>
                                ¿Cómo usar el QR?
                            </h4>
                            <ol style={{ color: '#888', fontSize: '0.9rem', lineHeight: '1.8', paddingLeft: '1.3rem' }}>
                                <li>Escanea el código QR con tu celular</li>
                                <li>Busca tu nombre o número de cédula</li>
                                <li>Toca tu perfil para registrar tu entrada</li>
                            </ol>
                            <div style={{
                                marginTop: '1rem',
                                padding: '0.75rem',
                                background: 'rgba(167, 139, 250, 0.1)',
                                borderRadius: '8px',
                                border: '1px solid rgba(167, 139, 250, 0.2)'
                            }}>
                                <div style={{ fontSize: '0.85rem', color: '#a78bfa', fontWeight: '600' }}>
                                    💡 Tip: Los clientes pueden hacer check-in desde sus propios celulares
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <div className="input-group" style={{ marginBottom: 0 }}>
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
            </div>

            {filteredClients.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1rem', color: '#888' }}>Resultados de Búsqueda</h3>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {filteredClients.map(client => {
                            // Calcular estado del plan
                            let planStatus = 'active';
                            let statusColor = '#00ff88';
                            let statusText = 'Activo';
                            let daysInfo = '';
                            let isExpired = false;

                            if (client.expirationDate) {
                                const expDate = new Date(client.expirationDate);
                                const now = new Date();
                                const daysUntilExpiration = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));

                                if (daysUntilExpiration < 0) {
                                    planStatus = 'expired';
                                    statusColor = '#ff6b6b';
                                    statusText = 'Vencido';
                                    daysInfo = `Hace ${Math.abs(daysUntilExpiration)} día${Math.abs(daysUntilExpiration) !== 1 ? 's' : ''}`;
                                    isExpired = true;
                                } else if (daysUntilExpiration <= 7) {
                                    planStatus = 'expiring';
                                    statusColor = '#ff922b';
                                    statusText = 'Por vencer';
                                    daysInfo = `${daysUntilExpiration} día${daysUntilExpiration !== 1 ? 's' : ''} restante${daysUntilExpiration !== 1 ? 's' : ''}`;
                                } else {
                                    daysInfo = `Vence ${expDate.toLocaleDateString()}`;
                                }
                            }

                            return (
                                <div key={client.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{client.name}</div>
                                            <span style={{
                                                padding: '0.2rem 0.6rem',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                background: `${statusColor}20`,
                                                color: statusColor,
                                                border: `1px solid ${statusColor}`
                                            }}>
                                                {statusText}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#888' }}>
                                            ID: {client.id} • Plan: {client.plan.toUpperCase()}
                                        </div>
                                        {client.expirationDate && (
                                            <div style={{ fontSize: '0.85rem', color: statusColor, marginTop: '0.2rem' }}>
                                                {daysInfo}
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => handleCheckIn(client)}
                                        className="btn btn-primary"
                                        style={{
                                            padding: '0.5rem 1rem',
                                            fontSize: '0.9rem',
                                            opacity: isExpired ? 0.5 : 1,
                                            cursor: isExpired ? 'not-allowed' : 'pointer'
                                        }}
                                        disabled={isExpired}
                                        title={isExpired ? 'Cliente vencido - debe renovar' : 'Marcar entrada'}
                                    >
                                        {isExpired ? '🔒 Vencido' : 'Marcar Entrada'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <div>
                <h2 style={{ marginBottom: '1.5rem' }}>Ingresos Recientes (Hoy)</h2>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    {recentLog.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
                            No hay ingresos registrados hoy.
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: 'var(--secondary)' }}>
                                <tr>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Cliente</th>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Plan</th>
                                    <th style={{ padding: '1rem', textAlign: 'right' }}>Hora</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentLog.slice(0, 10).map((log) => (
                                    <tr key={log.id} style={{ borderTop: '1px solid var(--border)' }}>
                                        <td style={{ padding: '1rem' }}>{log.clientName}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.2rem 0.5rem',
                                                borderRadius: '4px',
                                                fontSize: '0.8rem',
                                                background: log.plan === 'student' ? '#4dabf720' : log.plan === 'general' ? '#ffd43b20' : '#ff6b6b20',
                                                color: log.plan === 'student' ? '#4dabf7' : log.plan === 'general' ? '#ffd43b' : '#ff6b6b',
                                            }}>
                                                {log.plan.toUpperCase()}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right', fontFamily: 'monospace' }}>
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
