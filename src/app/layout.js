import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'PumpFit Gym',
    description: 'Gimnasio PumpFit - Administración de Clientes',
};

export default function RootLayout({ children }) {
    return (
        <html lang="es">
            <body className={inter.className}>
                <nav style={{ borderBottom: '1px solid var(--border)', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card-bg)' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '-1px' }}>
                        ⚡ PumpFit
                    </div>
                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <a href="/" style={{ fontWeight: '500' }}>Dashboard</a>
                        <a href="/register" style={{ fontWeight: '500' }}>Registrar</a>
                        <a href="/attendance" style={{ fontWeight: '500' }}>Asistencia</a>
                    </div>
                </nav>
                <main className="container">
                    {children}
                </main>
            </body>
        </html>
    );
}
