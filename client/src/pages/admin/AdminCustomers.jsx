import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaUser, FaEnvelope, FaHistory } from 'react-icons/fa';

export const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);

    useEffect(() => {
        // Necesitas crear el endpoint GET /users en tu backend
        api.get('/users').then(res => setCustomers(res.data)).catch(console.error);
    }, []);

    return (
        <div className="p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen">
            <h1 className="text-3xl font-display font-bold mb-8">Cartera de Clientes</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {customers.map(user => (
                    <div key={user.id} className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-lg hover:border-brand-orange/50 transition-all group">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full bg-brand-brown-dark flex items-center justify-center text-brand-orange border border-brand-brown-light/30 group-hover:bg-brand-orange group-hover:text-white transition-colors">
                                <FaUser size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-white leading-tight">{user.full_name}</h3>
                                <span className="text-xs text-brand-gray bg-brand-brown-dark px-2 py-0.5 rounded-full">Cliente Frecuente</span>
                            </div>
                        </div>
                        
                        <div className="space-y-2 text-sm text-brand-gray">
                            <p className="flex items-center gap-2 hover:text-white transition-colors">
                                <FaEnvelope className="text-xs" /> {user.email}
                            </p>
                            <p className="flex items-center gap-2 hover:text-white transition-colors">
                                <FaHistory className="text-xs" /> Registrado: {new Date(user.created_at).toLocaleDateString()}
                            </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-brand-brown-light/10 text-center">
                            <button className="text-xs font-bold text-brand-orange hover:underline uppercase tracking-widest">
                                Ver Historial
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            {customers.length === 0 && <p className="text-brand-gray">No hay clientes registrados.</p>}
        </div>
    );
};
