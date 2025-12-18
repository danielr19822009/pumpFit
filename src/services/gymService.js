'use client';

const STORAGE_KEYS = {
    CLIENTS: 'pumpfit_clients',
    ATTENDANCE: 'pumpfit_attendance',
};

// Helper to get window object safely
const isBrowser = () => typeof window !== 'undefined';

export const gymService = {
    getClients: () => {
        if (!isBrowser()) return [];
        const data = localStorage.getItem(STORAGE_KEYS.CLIENTS);
        return data ? JSON.parse(data) : [];
    },

    saveClient: (client) => {
        const clients = gymService.getClients();
        // Check for duplicate ID
        if (clients.some(c => c.id === client.id)) {
            throw new Error('Ya existe un cliente con esta cédula.');
        }

        const now = new Date();
        const expirationDate = new Date(now);
        expirationDate.setDate(expirationDate.getDate() + 30); // 30 días de vigencia

        let price = 0;
        if (client.plan === 'student') price = 50000;
        if (client.plan === 'general') price = 65000;
        if (client.plan === 'duo') price = 120000;

        const newClient = {
            ...client,
            registeredAt: now.toISOString(),
            expirationDate: expirationDate.toISOString(),
            active: true,
            paymentHistory: [{
                date: now.toISOString(),
                plan: client.plan,
                amount: price,
                type: 'registration'
            }]
        };
        clients.push(newClient);
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
        return newClient;
    },

    checkIn: (clientId) => {
        if (!isBrowser()) return;
        const clients = gymService.getClients();
        const client = clients.find(c => c.id === clientId);
        if (!client) throw new Error('Cliente no encontrado');

        // Validar que el plan no esté vencido
        if (client.expirationDate) {
            const expDate = new Date(client.expirationDate);
            const now = new Date();
            if (expDate < now) {
                throw new Error('Plan vencido. El cliente debe renovar su suscripción.');
            }
        }

        const attendance = gymService.getAttendance();
        const today = new Date().toISOString().split('T')[0];

        // Check if already checked in today
        const alreadyCheckedIn = attendance.some(a => a.clientId === clientId && a.date === today);
        if (alreadyCheckedIn) {
            throw new Error('El cliente ya ingresó hoy');
        }

        const newRecord = {
            id: Date.now().toString(),
            clientId,
            clientName: client.name,
            plan: client.plan,
            date: today,
            timestamp: new Date().toISOString()
        };

        attendance.unshift(newRecord); // Add to top
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));

        // Update last check-in on client
        const updatedClients = clients.map(c =>
            c.id === clientId ? { ...c, lastCheckIn: new Date().toISOString() } : c
        );
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(updatedClients));

        return newRecord;
    },

    getAttendance: () => {
        if (!isBrowser()) return [];
        const data = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
        return data ? JSON.parse(data) : [];
    },

    getStats: () => {
        const clients = gymService.getClients();
        const attendance = gymService.getAttendance();
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();

        // Calcular clientes por estado
        let activeClients = 0;
        let expiredClients = 0;
        let expiringClients = 0;

        clients.forEach(client => {
            if (client.expirationDate) {
                const expDate = new Date(client.expirationDate);
                const daysUntilExpiration = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));

                if (daysUntilExpiration < 0) {
                    expiredClients++;
                } else if (daysUntilExpiration <= 7) {
                    expiringClients++;
                    activeClients++;
                } else {
                    activeClients++;
                }
            } else {
                // Clientes sin fecha de vencimiento (legacy)
                activeClients++;
            }
        });

        const todayCheckIns = attendance.filter(a => a.date === today).length;

        // Calculate revenue (monthly approximation from active clients only)
        const revenue = clients.reduce((total, client) => {
            if (client.expirationDate) {
                const expDate = new Date(client.expirationDate);
                if (expDate < now) return total; // No contar vencidos
            }

            let price = 0;
            if (client.plan === 'student') price = 50000;
            if (client.plan === 'general') price = 65000;
            if (client.plan === 'duo') price = 120000;
            return total + price;
        }, 0);

        return {
            activeClients,
            todayCheckIns,
            revenue,
            expiredClients,
            expiringClients
        };
    },

    getExpiredClients: () => {
        const clients = gymService.getClients();
        const now = new Date();

        return clients.filter(client => {
            if (!client.expirationDate) return false;
            return new Date(client.expirationDate) < now;
        }).map(client => ({
            ...client,
            daysExpired: Math.abs(Math.floor((new Date(client.expirationDate) - now) / (1000 * 60 * 60 * 24)))
        }));
    },

    getExpiringClients: (daysThreshold = 7) => {
        const clients = gymService.getClients();
        const now = new Date();

        return clients.filter(client => {
            if (!client.expirationDate) return false;
            const expDate = new Date(client.expirationDate);
            const daysUntilExpiration = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));
            return daysUntilExpiration > 0 && daysUntilExpiration <= daysThreshold;
        }).map(client => ({
            ...client,
            daysRemaining: Math.ceil((new Date(client.expirationDate) - now) / (1000 * 60 * 60 * 24))
        }));
    },

    renewClient: (clientId, plan) => {
        if (!isBrowser()) return;
        const clients = gymService.getClients();
        const clientIndex = clients.findIndex(c => c.id === clientId);

        if (clientIndex === -1) {
            throw new Error('Cliente no encontrado');
        }

        const client = clients[clientIndex];
        const now = new Date();
        const newExpirationDate = new Date(now);
        newExpirationDate.setDate(newExpirationDate.getDate() + 30);

        let price = 0;
        if (plan === 'student') price = 50000;
        if (plan === 'general') price = 65000;
        if (plan === 'duo') price = 120000;

        const payment = {
            date: now.toISOString(),
            plan: plan,
            amount: price,
            type: 'renewal'
        };

        const updatedClient = {
            ...client,
            plan: plan,
            expirationDate: newExpirationDate.toISOString(),
            paymentHistory: [...(client.paymentHistory || []), payment]
        };

        clients[clientIndex] = updatedClient;
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));

        return updatedClient;
    },

    migrateExistingClients: () => {
        if (!isBrowser()) return { migrated: 0, total: 0 };

        const clients = gymService.getClients();
        let migratedCount = 0;

        const updatedClients = clients.map(client => {
            if (!client.expirationDate) {
                migratedCount++;
                const registeredDate = client.registeredAt ? new Date(client.registeredAt) : new Date();
                const expirationDate = new Date(registeredDate);
                expirationDate.setDate(expirationDate.getDate() + 30);

                let price = 0;
                if (client.plan === 'student') price = 50000;
                if (client.plan === 'general') price = 65000;
                if (client.plan === 'duo') price = 120000;

                return {
                    ...client,
                    expirationDate: expirationDate.toISOString(),
                    paymentHistory: client.paymentHistory || [{
                        date: registeredDate.toISOString(),
                        plan: client.plan,
                        amount: price,
                        type: 'registration'
                    }]
                };
            }
            return client;
        });

        if (migratedCount > 0) {
            localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(updatedClients));
        }

        return { migrated: migratedCount, total: clients.length };
    },

    updateClient: (clientId, updates) => {
        if (!isBrowser()) return;
        const clients = gymService.getClients();
        const clientIndex = clients.findIndex(c => c.id === clientId);

        if (clientIndex === -1) {
            throw new Error('Cliente no encontrado');
        }

        // Si se está cambiando la cédula, verificar que no exista
        if (updates.id && updates.id !== clientId) {
            const idExists = clients.some(c => c.id === updates.id);
            if (idExists) {
                throw new Error('Ya existe un cliente con esa cédula');
            }
        }

        const updatedClient = {
            ...clients[clientIndex],
            ...updates,
            // Preservar campos importantes
            registeredAt: clients[clientIndex].registeredAt,
            paymentHistory: clients[clientIndex].paymentHistory,
            expirationDate: clients[clientIndex].expirationDate
        };

        clients[clientIndex] = updatedClient;
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));

        return updatedClient;
    },

    deleteClient: (clientId) => {
        if (!isBrowser()) return;
        const clients = gymService.getClients();
        const filteredClients = clients.filter(c => c.id !== clientId);

        if (filteredClients.length === clients.length) {
            throw new Error('Cliente no encontrado');
        }

        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(filteredClients));
        return true;
    }
};
