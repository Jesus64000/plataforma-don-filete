import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaUser, FaEnvelope, FaHistory, FaChevronLeft, FaChevronRight, FaPhone, FaIdCard, FaSearch, FaTimes, FaMapMarkerAlt, FaShoppingBag, FaMoneyBillWave, FaCalendarAlt } from 'react-icons/fa';
import { usePagination } from '../../hooks/usePagination';
import { resolveImageUrl } from '../../utils/imageUrl';

export const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = () => {
        api.get('/users').then(res => setCustomers(res.data)).catch(console.error);
    };

    const handleViewHistory = async (userId) => {
        setIsLoadingDetails(true);
        try {
            const res = await api.get(`/users/${userId}`);
            setSelectedUser(res.data);
        } catch (error) {
            console.error("Error cargando detalles del usuario", error);
            // Aquí podrías poner una notificación de error
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const closeDetails = () => {
        setSelectedUser(null);
    };

    // Filter customers based on search term (sin cambios)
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
        <div className="p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen relative">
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
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-brand-brown-dark flex items-center justify-center text-brand-orange border border-brand-brown-light/30 group-hover:border-brand-orange transition-colors">
                                {user.profile_image_url ? (
                                    <img src={resolveImageUrl(user.profile_image_url)} alt={user.full_name} className="w-full h-full object-cover" />
                                ) : (
                                    <FaUser size={20} className="group-hover:text-white transition-colors" />
                                )}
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
                            <p className="flex items-center gap-2 hover:text-white transition-colors truncate max-w-full" title={user.email}>
                                <FaEnvelope className="text-xs text-brand-orange shrink-0" /> {user.email}
                            </p>
                            <p className="flex items-center gap-2 hover:text-white transition-colors">
                                <FaCalendarAlt className="text-xs text-brand-orange" /> Reg: {new Date(user.created_at).toLocaleDateString()}
                            </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-brand-brown-light/10 text-center">
                            <button 
                                onClick={() => handleViewHistory(user.id)}
                                disabled={isLoadingDetails}
                                className="text-xs font-bold text-brand-orange hover:underline uppercase tracking-widest disabled:opacity-50"
                            >
                                {isLoadingDetails ? 'Cargando...' : 'Ver Historial'}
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

            {/* MODAL DE DETALLE DE CLIENTE */}
            {selectedUser && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-brand-brown w-full max-w-4xl rounded-2xl border border-brand-orange/30 shadow-2xl relative flex flex-col max-h-[90vh]">
                        {/* Header Modal */}
                        <div className="p-6 border-b border-brand-brown-light/20 flex justify-between items-center bg-brand-brown-dark/50 rounded-t-2xl">
                            <h2 className="text-2xl font-bold font-display text-white flex items-center gap-3">
                                <FaUser className="text-brand-orange" /> 
                                Perfil del Cliente
                            </h2>
                            <button onClick={closeDetails} className="text-brand-gray hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors">
                                <FaTimes size={24} />
                            </button>
                        </div>

                        {/* Body Modal */}
                        <div className="p-8 overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                                {/* Columna Izquierda: Datos Personales */}
                                <div className="space-y-6 md:col-span-1">
                                    <div className="bg-brand-brown-dark/30 p-4 rounded-xl border border-brand-brown-light/10 relative">
                                        <div className="flex flex-col items-center mb-6">
                                            <div className="w-24 h-24 rounded-full overflow-hidden bg-brand-brown-dark border-4 border-brand-brown shadow-xl flex items-center justify-center text-brand-orange mb-3">
                                                {selectedUser.profile_image_url ? (
                                                    <img src={resolveImageUrl(selectedUser.profile_image_url)} alt="Avatar" className="w-full h-full object-cover" />
                                                ) : (
                                                    <FaUser size={40} />
                                                )}
                                            </div>
                                            <h3 className="text-brand-orange font-bold uppercase text-xs tracking-widest">Datos Personales</h3>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-xs text-brand-gray block">Nombre Completo</label>
                                                <p className="text-white font-medium text-lg">{selectedUser.full_name}</p>
                                            </div>
                                            <div className="max-w-full overflow-hidden">
                                                <label className="text-xs text-brand-gray block">Email</label>
                                                <p className="text-white font-light flex items-center gap-2 truncate" title={selectedUser.email}>
                                                    <FaEnvelope className="text-brand-orange/50 shrink-0"/> {selectedUser.email}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-xs text-brand-gray block">Cédula / RIF</label>
                                                <p className="text-white font-light flex items-center gap-2"><FaIdCard className="text-brand-orange/50"/> {selectedUser.ci || 'No registrada'}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs text-brand-gray block">Teléfono</label>
                                                <p className="text-white font-light flex items-center gap-2"><FaPhone className="text-brand-orange/50"/> {selectedUser.phone || 'No registrado'}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs text-brand-gray block">Dirección Principal</label>
                                                <p className="text-white font-light flex items-start gap-2"><FaMapMarkerAlt className="text-brand-orange/50 mt-1 flex-shrink-0"/> {selectedUser.address || 'No registrada'}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs text-brand-gray block">Fecha Registro</label>
                                                <p className="text-white font-light flex items-center gap-2"><FaCalendarAlt className="text-brand-orange/50"/> {new Date(selectedUser.created_at).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-brand-brown-dark/30 p-4 rounded-xl border border-brand-brown-light/10 text-center">
                                        <h3 
                                            className="text-brand-orange font-bold uppercase text-xs tracking-widest mb-2 flex items-center justify-center gap-2 cursor-help group" 
                                            title="El histórico de gastos se calcula netamente en USD ($) para evitar discrepancias por fluctuaciones de la moneda."
                                        >
                                            Total Gastado <span className="bg-brand-brown-light/20 text-brand-gray group-hover:bg-brand-orange group-hover:text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] transition-colors">?</span>
                                        </h3>
                                        <p className="text-3xl font-bold text-white">
                                            ${selectedUser.orders?.reduce((acc, order) => acc + Number(order.total_amount), 0).toFixed(2)}
                                        </p>
                                        <p className="text-xs text-brand-gray mt-1">en {selectedUser.orders?.length || 0} pedidos</p>
                                    </div>
                                </div>

                                {/* Columna Derecha: Historial de Pedidos */}
                                <div className="md:col-span-2">
                                    <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                                        <FaHistory className="text-brand-orange" /> Historial de Pedidos
                                    </h3>
                                    
                                    {(!selectedUser.orders || selectedUser.orders.length === 0) ? (
                                        <div className="bg-brand-brown-dark/30 rounded-xl p-8 text-center border border-dashed border-brand-gray/30">
                                            <FaShoppingBag size={40} className="text-brand-gray/30 mx-auto mb-3" />
                                            <p className="text-brand-gray">Este cliente aún no ha realizado pedidos.</p>
                                        </div>
                                    ) : (
                                        <div className="bg-brand-brown-dark/30 rounded-xl border border-brand-brown-light/10 overflow-hidden">
                                            <table className="w-full text-left">
                                                <thead className="bg-black/20 text-brand-gray text-xs uppercase tracking-wider">
                                                    <tr>
                                                        <th className="p-4">Pedido</th>
                                                        <th className="p-4">Fecha</th>
                                                        <th className="p-4">Estado</th>
                                                        <th className="p-4 text-right">Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-brand-brown-light/10">
                                                    {selectedUser.orders.slice(0, 10).map(order => (
                                                        <tr key={order.id} className="hover:bg-white/5 transition-colors">
                                                            <td className="p-4 font-mono text-sm text-brand-orange">#{order.order_code}</td>
                                                            <td className="p-4 text-sm text-brand-gray">{new Date(order.created_at).toLocaleDateString()}</td>
                                                            <td className="p-4">
                                                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                                                    order.status === 'COMPLETED' ? 'bg-green-500/20 text-green-400' :
                                                                    order.status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-400' :
                                                                    order.status === 'CANCELLED' ? 'bg-red-500/20 text-red-400' :
                                                                    'bg-brand-gray/20 text-brand-gray'
                                                                }`}>
                                                                    {order.status === 'COMPLETED' ? 'Entregado' : 
                                                                     order.status === 'PENDING' ? 'Pendiente' : 
                                                                     order.status === 'CANCELLED' ? 'Cancelado' : order.status}
                                                                </span>
                                                            </td>
                                                            <td className="p-4 text-right font-bold text-white">${Number(order.total_amount).toFixed(2)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {selectedUser.orders.length > 10 && (
                                                <div className="p-3 text-center text-xs text-brand-gray bg-black/20">
                                                    Mostrando los últimos 10 pedidos
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
