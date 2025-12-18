'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { gymService } from '@/services/gymService';
import Image from 'next/image';

export default function MobileCheckin() {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [message, setMessage] = useState(null);
    const [searching, setSearching] = useState(false);

    const handleSearch = (value) => {
        setQuery(value);
        if (!value || value.length < 2) {
            setSearchResults([]);
            return;
        }

        const clients = gymService.getClients();
        const lower = value.toLowerCase();
        const results = clients.filter(c =>
            c.name.toLowerCase().includes(lower) ||
            c.id.includes(lower)
        ).slice(0, 5); // Limitar a 5 resultados

        setSearchResults(results);
    };

    const handleCheckIn = async (client) => {
        setSearching(true);
        try {
            // Validar estado del plan
            if (client.expirationDate) {
                const expDate = new Date(client.expirationDate);
                const now = new Date();
                if (expDate < now) {
                    throw new Error('Plan vencido. Debes renovar tu suscripción en recepción.');
                }
            }

            gymService.checkIn(client.id);
            setMessage({
                type: 'success',
                text: `✅ ¡Bienvenido/a ${client.name}!`,
                subtitle: 'Tu asistencia ha sido registrada exitosamente.'
            });
            setQuery('');
            setSearchResults([]);

            // Limpiar mensaje después de 4 segundos
            setTimeout(() => {
                setMessage(null);
            }, 4000);
        } catch (err) {
            setMessage({
                type: 'error',
                text: err.message,
                subtitle: 'Por favor, contacta con recepción.'
            });
            setTimeout(() => setMessage(null), 5000);
        }
        setSearching(false);
    };

    const getClientStatus = (client) => {
        if (!client.expirationDate) return { color: '#888', text: 'Sin fecha', days: 0 };

        const expDate = new Date(client.expirationDate);
        const now = new Date();
        const daysUntilExpiration = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiration < 0) {
            return {
                color: '#ff6b6b',
                text: 'Vencido',
                days: Math.abs(daysUntilExpiration)
            };
        } else if (daysUntilExpiration <= 7) {
            return {
                color: '#ff922b',
                text: `${daysUntilExpiration} día${daysUntilExpiration !== 1 ? 's' : ''} restante${daysUntilExpiration !== 1 ? 's' : ''}`,
                days: daysUntilExpiration
            };
        } else {
            return {
                color: '#00ff88',
                text: `Activo (${daysUntilExpiration} días)`,
                days: daysUntilExpiration
            };
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #1a1a2e 0%, #0f0f1e 100%)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        }}>
            {/* Logo */}
            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                <Image
                    src="/logo.png"
                    alt="PumpFit Logo"
                    width={120}
                    height={120}
                    style={{ marginBottom: '1rem' }}
                />
                <h1 style={{
                    fontSize: '2rem',
                    background: 'linear-gradient(to right, #a78bfa, #06b6d4)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    marginBottom: '0.5rem'
                }}>
                    Check-in PumpFit
                </h1>
                <p style={{ color: '#888', fontSize: '0.9rem' }}>Registra tu asistencia desde tu móvil</p>
            </div>

            {/* Success/Error Message */}
            {message && (
                <div style={{
                    width: '100%',
                    maxWidth: '500px',
                    padding: '1.5rem',
                    background: message.type === 'success'
                        ? 'linear-gradient(135deg, #00ff8820, #00ff8810)'
                        : 'linear-gradient(135deg, #ff6b6b20, #ff6b6b10)',
                    border: `2px solid ${message.type === 'success' ? '#00ff88' : '#ff6b6b'}`,
                    borderRadius: '16px',
                    marginBottom: '2rem',
                    textAlign: 'center',
                    animation: 'slideIn 0.3s ease-out'
                }}>
                    <div style={{
                        fontSize: '1.3rem',
                        fontWeight: 'bold',
                        color: message.type === 'success' ? '#00ff88' : '#ff6b6b',
                        marginBottom: '0.5rem'
                    }}>
                        {message.text}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#888' }}>
                        {message.subtitle}
                    </div>
                </div>
            )}

            {/* Search Box */}
            <div style={{
                width: '100%',
                maxWidth: '500px',
                marginBottom: '1.5rem'
            }}>
                <div style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <label style={{
                        display: 'block',
                        marginBottom: '0.75rem',
                        color: '#a78bfa',
                        fontWeight: '600',
                        fontSize: '0.95rem'
                    }}>
                        🔍 Buscar por Nombre o Cédula
                    </label>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Escribe tu nombre o cédula..."
                        autoFocus
                        style={{
                            width: '100%',
                            padding: '1rem',
                            fontSize: '1.1rem',
                            background: 'rgba(0, 0, 0, 0.3)',
                            border: '2px solid rgba(167, 139, 250, 0.3)',
                            borderRadius: '12px',
                            color: '#fff',
                            outline: 'none',
                            transition: 'all 0.3s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#a78bfa'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(167, 139, 250, 0.3)'}
                    />
                </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
                <div style={{
                    width: '100%',
                    maxWidth: '500px',
                    display: 'grid',
                    gap: '1rem'
                }}>
                    {searchResults.map(client => {
                        const status = getClientStatus(client);
                        const isExpired = status.color === '#ff6b6b';

                        return (
                            <div
                                key={client.id}
                                onClick={() => !isExpired && handleCheckIn(client)}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    borderRadius: '16px',
                                    padding: '1.25rem',
                                    backdropFilter: 'blur(10px)',
                                    border: `2px solid ${isExpired ? '#ff6b6b40' : 'rgba(255, 255, 255, 0.1)'}`,
                                    cursor: isExpired ? 'not-allowed' : 'pointer',
                                    transition: 'all 0.3s',
                                    opacity: isExpired ? 0.6 : 1
                                }}
                                onMouseEnter={(e) => {
                                    if (!isExpired) {
                                        e.currentTarget.style.borderColor = '#a78bfa';
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = '0 8px 24px rgba(167, 139, 250, 0.2)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!isExpired) {
                                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{
                                            fontSize: '1.2rem',
                                            fontWeight: 'bold',
                                            color: '#fff',
                                            marginBottom: '0.4rem'
                                        }}>
                                            {client.name}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '0.5rem' }}>
                                            ID: {client.id}
                                        </div>
                                        <div style={{
                                            fontSize: '0.8rem',
                                            color: status.color,
                                            fontWeight: '600'
                                        }}>
                                            {isExpired ? '⚠️ ' : ''}
                                            {status.text}
                                        </div>
                                    </div>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        background: isExpired ? 'rgba(255, 107, 107, 0.2)' : 'linear-gradient(135deg, #a78bfa, #06b6d4)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.5rem'
                                    }}>
                                        {isExpired ? '🔒' : '✅'}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Empty State */}
            {query && searchResults.length === 0 && (
                <div style={{
                    width: '100%',
                    maxWidth: '500px',
                    padding: '2rem',
                    textAlign: 'center',
                    color: '#888'
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
                    <div style={{ fontSize: '1.1rem' }}>No se encontraron resultados</div>
                    <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                        Intenta buscar por nombre completo o cédula
                    </div>
                </div>
            )}

            {/* Instructions */}
            {!query && (
                <div style={{
                    width: '100%',
                    maxWidth: '500px',
                    marginTop: '2rem',
                    padding: '1.5rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.05)'
                }}>
                    <h3 style={{
                        color: '#a78bfa',
                        fontSize: '1rem',
                        marginBottom: '1rem',
                        fontWeight: '600'
                    }}>
                        📱 Instrucciones
                    </h3>
                    <ol style={{
                        color: '#888',
                        fontSize: '0.9rem',
                        paddingLeft: '1.2rem',
                        lineHeight: '1.8'
                    }}>
                        <li>Escribe tu nombre o número de cédula</li>
                        <li>Selecciona tu perfil de la lista</li>
                        <li>¡Tu asistencia se registrará automáticamente!</li>
                    </ol>
                </div>
            )}

            <style jsx>{`
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    );
}
