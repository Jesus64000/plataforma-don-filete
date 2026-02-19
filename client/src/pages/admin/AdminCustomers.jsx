import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaUser, FaEnvelope, FaHistory, FaChevronLeft, FaChevronRight, FaPhone, FaIdCard, FaSearch } from 'react-icons/fa';
import { usePagination } from '../../hooks/usePagination';

export const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        // Necesitas crear el endpoint GET /users en tu backend
        api.get('/users').then(res => setCustomers(res.data)).catch(console.error);
    }, []);

    // Filter customers based on search term
    const filteredCustomers = customers.filter(customer => {
        const term = searchTerm.toLowerCase();
        return (
            customer.full_name?.toLowerCase().includes(term) ||
            customer.email?.toLowerCase().includes(term) ||
            customer.phone?.toLowerCase().includes(term) ||
            customer.identification_id?.toLowerCase().includes(term)
        );
    });

    const { currentData, next, prev, currentPage, maxPage } = usePagination(filteredCustomers, 12);
    const currentCustomers = currentData();

    return (
        <div className="p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen">
            <h1 className="text-3xl font-display font-bold mb-8">Cartera de Clientes ({filteredCustomers.length})</h1>

            {/* SEARCH BAR */}
            <div className="mb-8 relative max-w-md">
                <input
                    type="text"
                    placeholder="Buscar por nombre, CI, teléfono o correo..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-brand-orange shadow-inner placeholder-brand-gray/50"
                />
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {currentCustomers.map(user => (
                    <div key={user.id} className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-lg hover:border-brand-orange/50 transition-all group">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full bg-brand-brown-dark flex items-center justify-center text-brand-orange border border-brand-brown-light/30 group-hover:bg-brand-orange group-hover:text-white transition-colors">
                                <FaUser size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-white leading-tight line-clamp-1" title={user.full_name}>{user.full_name}</h3>
                                <span className="text-xs text-brand-gray bg-brand-brown-dark px-2 py-0.5 rounded-full">Cliente</span>
                            </div>
                        </div>
                        
                        <div className="space-y-2 text-sm text-brand-gray">
                            <p className="flex items-center gap-2 hover:text-white transition-colors" title="Cédula">
                                <FaIdCard className="text-xs text-brand-orange" /> {user.identification_id || 'Sin Cédula'}
                            </p>
                            <p className="flex items-center gap-2 hover:text-white transition-colors" title="Teléfono">
                                <FaPhone className="text-xs text-brand-orange" /> {user.phone || 'Sin Teléfono'}
                            </p>
                            <p className="flex items-center gap-2 hover:text-white transition-colors truncate" title={user.email}>
                                <FaEnvelope className="text-xs text-brand-orange" /> {user.email}
                            </p>
                            <p className="flex items-center gap-2 hover:text-white transition-colors">
                                <FaHistory className="text-xs text-brand-orange" /> Reg: {new Date(user.created_at).toLocaleDateString()}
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
            
            {/* PAGINACIÓN */}
            {filteredCustomers.length > 0 && maxPage > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8">
                    <button 
                        onClick={prev} 
                        disabled={currentPage === 1}
                        className="p-3 bg-brand-brown border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-50 disabled:hover:bg-brand-brown-dark transition-colors text-white"
                    >
                        <FaChevronLeft />
                    </button>
                    <span className="text-lg font-bold text-brand-white">Página {currentPage} de {maxPage}</span>
                    <button 
                        onClick={next} 
                        disabled={currentPage === maxPage}
                        className="p-3 bg-brand-brown border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-50 disabled:hover:bg-brand-brown-dark transition-colors text-white"
                    >
                        <FaChevronRight />
                    </button>
                </div>
            )}

            {filteredCustomers.length === 0 && (
                <div className="flex flex-col items-center justify-center p-12 text-brand-gray opacity-50">
                   <FaUser size={48} className="mb-4" />
                   <p className="text-lg">No se encontraron clientes.</p>
                </div>
            )}
        </div>
    );
};
