import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { 
    FaChartLine, FaClipboardList, FaExclamationTriangle, 
    FaCheckCircle, FaHistory, FaMotorcycle, FaStore,
    FaTimesCircle, FaMapMarkerAlt, FaWhatsapp, FaPrint
} from 'react-icons/fa';
import jsPDF from 'jspdf';

export const AdminDashboard = ({ user, onNavigate }) => {
    const [stats, setStats] = useState({
        totalSales: 0,
        pendingOrders: 0,
        lowStock: 0,
        activeOrders: [],
        recentOrders: []
    });
    const [loading, setLoading] = useState(true);
    const [salesPeriod, setSalesPeriod] = useState('year'); // Estado para el filtro
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);

    // Cargar estadísticas reales al entrar
    const fetchStats = async () => {
        setLoading(true);
        try {
            const res = await api.get('/dashboard', { params: { period: salesPeriod } });
            const data = res.data;
            setStats({
                totalSales: Number(data.totalSales || 0),
                pendingOrders: Number(data.pendingOrders || 0),
                lowStock: Number(data.lowStock || 0),
                activeOrders: data.activeOrders || [],
                recentOrders: data.recentOrders || []
            });
        } catch (error) {
            console.error("Error cargando dashboard:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [salesPeriod]); // Recargar al cambiar periodo

    // Ver detalles del pedido
    const handleViewDetails = async (order) => {
        setSelectedOrder(order);
        try {
            const res = await api.get(`/orders/${order.id}/items`);
            setOrderItems(res.data);
        } catch (error) { console.error(error); }
    };

    const handleStatusChange = async (id, newStatus) => {
        if (!window.confirm(`¿Cambiar estado a ${newStatus}?`)) return;
        try {
            await api.patch(`/orders/${id}`, { status: newStatus });
            // Actualizar dashboard inmediatamente
            fetchStats();
            if (selectedOrder?.id === id) setSelectedOrder(prev => ({ ...prev, status: newStatus }));
            // Cerrar modal si se completa o cancelar
             if (newStatus === 'COMPLETED' || newStatus === 'CANCELLED') setSelectedOrder(null);
        } catch (error) { console.error(error); }
    };

    // Imprimir Ticket
    const printOrderTicket = (order, items) => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: [80, 200]
        });
        doc.setFont('courier', 'bold');
        doc.setFontSize(12);
        let y = 10;
        doc.text('DON FILETE', 40, y, { align: 'center' });
        y += 5;
        doc.setFontSize(8);
        doc.setFont('courier', 'normal');
        doc.text('El sabor que nos une', 40, y, { align: 'center' });
        y += 5;
        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;
        doc.setFontSize(9);
        doc.text(`Pedido: ${order.order_code}`, 5, y);
        y += 5;
        doc.text(`Fecha: ${new Date(order.created_at).toLocaleString()}`, 5, y);
        y += 5;
        doc.text(`Cliente: ${order.receiver_name}`, 5, y);
        y += 5;
        doc.text(`Tel: ${order.receiver_phone || 'N/A'}`, 5, y);
        y += 5;
        doc.text(`Entrega: ${order.delivery_method}`, 5, y);
        y += 5;
        if (order.delivery_method === 'DELIVERY' && order.delivery_address) {
            doc.text(`Dir: ${order.delivery_address.substring(0, 30)}...`, 5, y);
            y += 5;
        }
        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;
        doc.setFontSize(8);
        doc.text('CANT  DESCRIPCION       TOTAL', 5, y);
        y += 4;
        items.forEach(item => {
            const name = item.name.substring(0, 15);
            const line = `${item.quantity} x  ${name.padEnd(15)} $${(item.price * item.quantity).toFixed(2)}`;
            doc.text(line, 5, y);
            y += 4;
        });
        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;
        doc.setFontSize(10);
        doc.setFont('courier', 'bold');
        doc.text(`TOTAL A PAGAR: $${Number(order.total_amount).toFixed(2)}`, 40, y, { align: 'center' });
        y += 10;
        doc.setFontSize(8);
        doc.text('Gracias por su compra!', 40, y, { align: 'center' });
        window.open(doc.output('bloburl'), '_blank');
    };

    return (
        <div className="space-y-8 relative">
            
            {/* MODAL DE DETALLE DE PEDIDO (Overlay) */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black/80 flex justify-end z-[60] backdrop-blur-sm transition-all" onClick={() => setSelectedOrder(null)}>
                    <div className="w-full md:w-[450px] bg-brand-brown h-full shadow-2xl overflow-y-auto p-6 border-l border-brand-orange/20 animate-slide-in-right" onClick={e => e.stopPropagation()}>
                        
                        <div className="flex justify-between items-start mb-6 border-b border-brand-brown-light/10 pb-4">
                            <div>
                                <h3 className="font-bold text-xl text-white font-display">Orden #{selectedOrder.order_code}</h3>
                                <div className="mt-2 flex gap-2">
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                                    selectedOrder.status === 'PENDING' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' :
                                    selectedOrder.status === 'CONFIRMED' ? 'text-blue-500 border-blue-500/20 bg-blue-500/10' :
                                    selectedOrder.status === 'COMPLETED' ? 'text-green-500 border-green-500/20 bg-green-500/10' :
                                    'text-red-500 border-red-500/20 bg-red-500/10'
                                }`}>{selectedOrder.status === 'COMPLETED' ? 'ENTREGADO' : selectedOrder.status === 'PENDING' ? 'PENDIENTE' : selectedOrder.status === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}</span>
                                </div>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="text-brand-gray hover:text-white bg-brand-brown-light/20 p-2 rounded-full hover:bg-red-500/20 transition-all"><FaTimesCircle size={20}/></button>
                        </div>

                        {/* Acciones Rápidas */}
                        <button 
                            onClick={() => printOrderTicket(selectedOrder, orderItems)}
                            className="w-full mb-6 bg-brand-orange hover:bg-orange-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-transform hover:scale-[1.02]"
                        >
                            <FaPrint /> Imprimir Ticket
                        </button>

                        <div className="bg-brand-brown-dark/30 p-4 rounded-xl mb-6 space-y-3 text-sm border border-brand-brown-light/10">
                            <p className="flex items-center gap-3 text-brand-gray"><span className="w-6 text-center text-brand-orange"><FaCheckCircle/></span> <span className="text-white font-bold">{selectedOrder.receiver_name}</span></p>
                            <p className="flex items-center gap-3 text-brand-gray"><span className="w-6 text-center text-brand-orange">CI</span> <span className="text-white">{selectedOrder.receiver_ci || 'N/A'}</span></p>
                            
                            {selectedOrder.delivery_method === 'DELIVERY' && (
                                <div className="mt-2 pt-2 border-t border-brand-brown-light/10">
                                    <p className="flex items-start gap-3 text-brand-gray">
                                        <span className="w-6 text-center text-brand-orange mt-1"><FaMapMarkerAlt/></span> 
                                        <span className="text-white italic">{selectedOrder.delivery_address}</span>
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-3 mb-6 bg-brand-brown-light/5 p-4 rounded-xl">
                            <h4 className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-2">Productos</h4>
                            {orderItems.length === 0 ? <p className="text-xs text-center p-4">Cargando items...</p> : 
                            orderItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm border-b border-brand-brown-light/5 last:border-0 pb-2 last:pb-0">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-brand-orange/20 w-6 h-6 flex items-center justify-center rounded text-xs font-bold text-brand-orange">{item.quantity}</span>
                                        <span className="text-gray-300">{item.name}</span>
                                    </div>
                                    <span className="font-bold text-white">${Number(item.price).toFixed(2)}</span> 
                                </div>
                            ))}
                            <div className="flex justify-between items-center pt-4 border-t border-brand-brown-light/20 mt-2">
                                <span className="text-brand-gray font-bold">Total General</span>
                                <span className="text-2xl font-display font-bold text-brand-orange">${Number(selectedOrder.total_amount).toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="space-y-3 border-t border-brand-brown-light/20 pt-6">
                            <h4 className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-2">Gestionar Estado</h4>
                            <div className="grid grid-cols-2 gap-3">
                                <button onClick={() => handleStatusChange(selectedOrder.id, 'CONFIRMED')} className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-600/30 py-3 rounded-xl font-bold text-sm transition-all">Confirmar</button>
                                <button onClick={() => handleStatusChange(selectedOrder.id, 'COMPLETED')} className="bg-green-600/20 hover:bg-green-600 text-green-400 hover:text-white border border-green-600/30 py-3 rounded-xl font-bold text-sm transition-all">Entregar</button>
                            </div>
                            <button onClick={() => handleStatusChange(selectedOrder.id, 'CANCELLED')} className="w-full bg-red-900/10 hover:bg-red-900/40 text-red-500 border border-red-500/20 py-3 rounded-xl font-bold text-sm transition-all">Cancelar Pedido</button>
                            
                            {selectedOrder.receiver_phone && (
                                <a href={`https://wa.me/${selectedOrder.receiver_phone}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-green-500 text-sm hover:underline w-full text-center mt-4">
                                    <FaWhatsapp /> Contactar por WhatsApp
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Tarjetas de Métricas (KPIs) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Ventas */}
                <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-xl relative overflow-visible group">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-green-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 pointer-events-none"></div>
                    
                    <div className="flex justify-between items-start mb-2 relative z-10">
                        <h3 className="text-brand-gray text-xs uppercase font-bold tracking-wider flex items-center gap-2">
                            <FaChartLine /> Ingresos
                        </h3>
                        <select 
                            value={salesPeriod} 
                            onChange={(e) => setSalesPeriod(e.target.value)}
                            className="bg-brand-brown-dark text-xs text-white border border-brand-brown-light/30 rounded px-2 py-1 outline-none cursor-pointer hover:border-brand-orange"
                        >
                            <option value="today">Hoy</option>
                            <option value="yesterday">Ayer</option>
                            <option value="week">7 Días</option>
                            <option value="month">Este Mes</option>
                            <option value="3months">3 Meses</option>
                            <option value="6months">6 Meses</option>
                            <option value="year">Este Año</option>
                        </select>
                    </div>

                    <p className="text-4xl font-display font-bold text-white relative z-10 mt-4">
                        {loading ? '...' : `$${Number(stats.totalSales).toFixed(2)}`}
                    </p>
                </div>

                {/* Pedidos Pendientes */}
                <div 
                    onClick={() => onNavigate('orders')}
                    className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-xl relative overflow-hidden cursor-pointer hover:border-brand-orange transition-colors"
                >
                    <div className="absolute right-0 top-0 w-24 h-24 bg-brand-orange/10 rounded-bl-full -mr-4 -mt-4"></div>
                    <h3 className="text-brand-gray text-xs uppercase font-bold tracking-wider mb-1 flex items-center gap-2">
                        <FaClipboardList /> Por Despachar
                    </h3>
                    <p className="text-4xl font-display font-bold text-brand-orange">
                        {loading ? '...' : stats.pendingOrders}
                    </p>
                    <p className="text-brand-gray text-xs mt-2">Pedidos en estado PENDING</p>
                </div>

                {/* Inventario Alerta */}
                <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-xl relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-red-500/10 rounded-bl-full -mr-4 -mt-4"></div>
                    <h3 className="text-brand-gray text-xs uppercase font-bold tracking-wider mb-1 flex items-center gap-2">
                        <FaExclamationTriangle /> Stock Agotado
                    </h3>
                    <p className="text-4xl font-display font-bold text-white">
                        {loading ? '...' : stats.lowStock}
                    </p>
                    <p className="text-red-400 text-xs mt-2">Productos no disponibles</p>
                </div>
            </div>

            {/* SECCIÓN DE DOBLE LISTA */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                
                {/* TABLA 1: ATENCIÓN INMEDIATA (Lo que hay que despachar) */}
                <div className="bg-brand-brown rounded-2xl border border-brand-orange/30 shadow-xl overflow-hidden flex flex-col h-full">
                    <div className="p-6 border-b border-brand-brown-light/10 flex justify-between items-center bg-brand-orange/5">
                        <h3 className="font-bold text-lg text-brand-orange flex items-center gap-2">
                            <FaClipboardList /> Por Despachar
                        </h3>
                        <span className="text-xs font-bold bg-brand-orange text-white px-2 py-1 rounded-full">
                            {stats.activeOrders?.length || 0}
                        </span>
                    </div>
                    
                    <div className="overflow-x-auto flex-1 custom-scrollbar">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-brand-brown-dark/30 uppercase text-xs font-bold text-brand-gray">
                                <tr>
                                    <th className="px-6 py-3">Orden</th>
                                    <th className="px-6 py-3">Entrega</th>
                                    <th className="px-6 py-3">Estado</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-brown-light/10">
                                {stats.activeOrders?.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center text-brand-gray opacity-50">
                                            <div className="flex flex-col items-center">
                                                <FaCheckCircle className="text-4xl mb-2 text-green-500/50" />
                                                <span>¡Todo al día! Nada pendiente.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    stats.activeOrders?.map(order => (
                                        <tr key={order.id} className="hover:bg-brand-brown-light/5 transition-colors cursor-pointer" onClick={() => handleViewDetails(order)}>
                                            <td className="px-6 py-4">
                                                <div className="font-mono font-bold text-white">{order.order_code}</div>
                                                <div className="text-xs text-brand-gray">{order.receiver_name}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1 text-xs font-bold uppercase text-brand-gray">
                                                    {order.delivery_method === 'DELIVERY' ? <FaMotorcycle/> : <FaStore/>}
                                                    {order.delivery_method}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                order.status === 'PENDING' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' :
                order.status === 'CONFIRMED' ? 'text-blue-500 border-blue-500/20 bg-blue-500/10' :
                order.status === 'COMPLETED' ? 'text-green-500 border-green-500/20 bg-green-500/10' :
                'text-red-500 border-red-500/20 bg-red-500/10'
            }`}>{order.status}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleViewDetails(order); }} 
                                                    className="text-brand-orange hover:text-white text-xs font-bold border border-brand-orange/30 px-3 py-1 rounded-lg hover:bg-brand-orange transition-colors"
                                                >
                                                    Gestionar
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* TABLA 2: HISTORIAL RECIENTE (Bitácora) */}
                <div className="bg-brand-brown rounded-2xl border border-brand-brown-light/20 shadow-xl overflow-hidden flex flex-col h-full opacity-80 hover:opacity-100 transition-opacity">
                    <div className="p-6 border-b border-brand-brown-light/10 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-white flex items-center gap-2">
                            <FaHistory className="text-brand-gray"/> Actividad Reciente
                        </h3>
                    </div>
                    
                    <div className="overflow-x-auto flex-1 custom-scrollbar">
                        <table className="w-full text-left text-sm text-brand-gray">
                            <thead className="bg-brand-brown-light/5 uppercase text-xs font-bold text-brand-gray">
                                <tr>
                                    <th className="px-6 py-3">Orden</th>
                                    <th className="px-6 py-3">Total</th>
                                    <th className="px-6 py-3">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-brown-light/5">
                                {stats.recentOrders?.map(order => (
                                    <tr key={order.id} className="hover:bg-brand-brown-light/5 transition-colors cursor-pointer" onClick={() => handleViewDetails(order)}>
                                        <td className="px-6 py-3 font-mono text-xs">{order.order_code}</td>
                                        <td className="px-6 py-3 text-white font-bold">${Number(order.total_amount).toFixed(2)}</td>
                                        <td className="px-6 py-3">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                order.status === 'PENDING' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' :
                order.status === 'CONFIRMED' ? 'text-blue-500 border-blue-500/20 bg-blue-500/10' :
                order.status === 'COMPLETED' ? 'text-green-500 border-green-500/20 bg-green-500/10' :
                'text-red-500 border-red-500/20 bg-red-500/10'
            }`}>{order.status === 'COMPLETED' ? 'ENTREGADO' : order.status === 'PENDING' ? 'PENDIENTE' : order.status === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};
