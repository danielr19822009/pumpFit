'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { gymService } from '@/services/gymService';

export default function Register() {
    const router = useRouter();
    const [form, setForm] = useState({
        name: '',
        id: '',
        plan: 'general'
    });
    const [error, setError] = useState('');

    const plans = {
        student: { label: 'Plan Estudiante', price: '$50.000' },
        general: { label: 'Plan General', price: '$65.000' },
        duo: { label: 'Plan Pareja', price: '$120.000 (2 Personas)' }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        try {
            gymService.saveClient({
                id: form.id,
                name: form.name,
                plan: form.plan
            });
            alert('Cliente registrado con éxito');
            router.push('/');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem' }}>Registrar Cliente</h1>

            <form onSubmit={handleSubmit} className="card">
                {error && (
                    <div style={{ padding: '1rem', background: '#ff444420', color: '#ff4444', borderRadius: '8px', marginBottom: '1.5rem' }}>
                        {error}
                    </div>
                )}

                <div className="input-group">
                    <label className="label">Nombre Completo</label>
                    <input
                        type="text"
                        className="input"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                        placeholder="Ej. Juan Pérez"
                    />
                </div>

                <div className="input-group">
                    <label className="label">Número de Cédula</label>
                    <input
                        type="text"
                        className="input"
                        value={form.id}
                        onChange={(e) => setForm({ ...form, id: e.target.value })}
                        required
                        placeholder="Ej. 123456789"
                    />
                </div>

                <div className="input-group">
                    <label className="label">Plan Seleccionado</label>
                    <select
                        className="input"
                        value={form.plan}
                        onChange={(e) => setForm({ ...form, plan: e.target.value })}
                    >
                        <option value="student">Estudiante</option>
                        <option value="general">General</option>
                        <option value="duo">Pareja</option>
                    </select>
                </div>

                <div style={{ marginBottom: '2rem', padding: '1rem', background: 'var(--secondary)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.9rem', color: '#888' }}>Tarifa a pagar:</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                        {plans[form.plan].price}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#888', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                        📅 Vigencia: 30 días
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>
                        Vence el: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Registrar Cliente
                </button>
            </form>
        </div>
    );
}
