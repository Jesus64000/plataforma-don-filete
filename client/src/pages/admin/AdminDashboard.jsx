import React from 'react';
import { FaChartLine, FaBoxOpen, FaClipboardList, FaUsers, FaSignOutAlt, FaEye, FaStore } from 'react-icons/fa';

export const AdminDashboard = ({ user, onLogout, onGoToClientView, onNavigate }) => {
    return (
        <div className="text-brand-white">
            
            {/* 1. MÓVILES (Solo se ve en small screens) */}
            <div className="md:hidden pb-6">
                <p className="text-sm text-brand-gray mb-4">Bienvenido, {user?.name}</p>
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => onNavigate('products')} className="bg-brand-brown p-4 rounded-xl flex flex-col items-center gap-2 border border-brand-brown-light/20">
                        <FaBoxOpen className="text-2xl text-brand-orange" />
                        <span className="font-bold text-sm">Productos</span>
                    </button>
                    <button className="bg-brand-brown p-4 rounded-xl flex flex-col items-center gap-2 border border-brand-brown-light/20">
                        <FaClipboardList className="text-2xl text-blue-400" />
                        <span className="font-bold text-sm">Pedidos</span>
                    </button>
                </div>
            </div>

            {/* 2. CONTENIDO PRINCIPAL (Ya no envuelto en layout completo) */}
            <div className="space-y-8">
                
                {/* Tarjetas de Métricas (KPIs) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Ventas */}
                    <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-xl relative overflow-hidden group hover:border-brand-orange/50 transition-all">
                        <div className="absolute right-0 top-0 w-24 h-24 bg-brand-orange/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <h3 className="text-brand-gray text-xs uppercase font-bold tracking-wider mb-1">Ventas Hoy</h3>
                        <p className="text-4xl font-display font-bold text-white">$1,250.00</p>
                        <p className="text-green-400 text-xs mt-2 flex items-center gap-1">
                            <span>▲ 12%</span> vs ayer
                        </p>
                    </div>

                    {/* Pedidos */}
                    <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-xl relative overflow-hidden group hover:border-blue-500/50 transition-all">
                        <div className="absolute right-0 top-0 w-24 h-24 bg-blue-500/10 rounded-bl-full -mr-4 -mt-4"></div>
                        <h3 className="text-brand-gray text-xs uppercase font-bold tracking-wider mb-1">Por Despachar</h3>
                        <p className="text-4xl font-display font-bold text-brand-orange">3</p>
                        <p className="text-brand-gray text-xs mt-2">2 Delivery • 1 Retiro</p>
                    </div>

                    {/* Inventario Alerta */}
                    <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-xl relative overflow-hidden group hover:border-red-500/50 transition-all">
                        <div className="absolute right-0 top-0 w-24 h-24 bg-red-500/10 rounded-bl-full -mr-4 -mt-4"></div>
                        <h3 className="text-brand-gray text-xs uppercase font-bold tracking-wider mb-1">Stock Bajo</h3>
                        <p className="text-4xl font-display font-bold text-white">2</p>
                        <p className="text-red-400 text-xs mt-2">Tomahawk • Chorizo</p>
                    </div>
                </div>

                {/* Tabla Reciente */}
                <div className="bg-brand-brown rounded-2xl border border-brand-brown-light/20 shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-brand-brown-light/10 flex justify-between items-center bg-brand-brown-dark/30">
                        <h3 className="font-bold text-lg text-brand-orange flex items-center gap-2">
                             <FaClipboardList /> Últimos Pedidos
                        </h3>
                        <button className="text-brand-gray text-sm font-bold hover:text-white transition-colors">Ver Todos →</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-brand-gray">
                            <thead className="bg-brand-brown-light/10 uppercase text-xs font-bold text-white">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Cliente</th>
                                    <th className="px-6 py-4">Total</th>
                                    <th className="px-6 py-4">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-brown-light/10">
                                <tr className="hover:bg-brand-brown-light/5 transition-colors">
                                    <td className="px-6 py-4 text-white font-mono">#1024</td>
                                    <td className="px-6 py-4 font-bold text-white">Juan Pérez</td>
                                    <td className="px-6 py-4">$45.00</td>
                                    <td className="px-6 py-4"><span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-3 py-1 rounded-full text-xs font-bold">Pendiente</span></td>
                                </tr>
                                <tr className="hover:bg-brand-brown-light/5 transition-colors">
                                    <td className="px-6 py-4 text-white font-mono">#1023</td>
                                    <td className="px-6 py-4 font-bold text-white">Maria Rodriguez</td>
                                    <td className="px-6 py-4">$120.50</td>
                                    <td className="px-6 py-4"><span className="bg-green-500/10 text-green-500 border border-green-500/20 px-3 py-1 rounded-full text-xs font-bold">Completado</span></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};
