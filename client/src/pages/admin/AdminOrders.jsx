import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaEye, FaMotorcycle, FaStore, FaClock, FaCheckCircle, FaTimesCircle, FaMapMarkerAlt, FaWhatsapp, FaPrint } from 'react-icons/fa';
import jsPDF from 'jspdf';

export const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    
    // Estados para filtros
    const [filters, setFilters] = useState({
        status: '',
        search: '',
        date: ''
    });

    const fetchOrders = async () => {
        setLoading(true);
        try {
            // Construir query params
            const params = new URLSearchParams();
            if (filters.status) params.append('status', filters.status);
            if (filters.search) params.append('search', filters.search);
            if (filters.date) params.append('date', filters.date);

            const res = await api.get('/orders', { params });
            setOrders(res.data);
        } catch (err) { 
            console.error(err); 
        } finally {
            setLoading(false);
        }
    };

    // Debounce para búsqueda o efecto al cambiar filtros
    useEffect(() => { 
        const timeout = setTimeout(() => {
            fetchOrders(); 
        }, 500);
        return () => clearTimeout(timeout);
    }, [filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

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
            setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
            if (selectedOrder?.id === id) setSelectedOrder(prev => ({ ...prev, status: newStatus }));
        } catch (error) { console.error(error); }
    };

    // --- FUNCIÓN DE IMPRESIÓN (TICKET TÉRMICO 80mm) ---
    const printOrderTicket = (order, items) => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: [80, 200] // Ancho 80mm (estándar térmico), largo dinámico (ajustable)
        });

        // Configuración de fuente
        doc.setFont('courier', 'bold');
        doc.setFontSize(12);
        
        // Encabezado
        let y = 10;
        doc.text('DON FILETE', 40, y, { align: 'center' });
        y += 5;
        doc.setFontSize(8);
        doc.setFont('courier', 'normal');
        doc.text('El sabor que nos une', 40, y, { align: 'center' });
        y += 5;
        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;

        // Datos del Pedido
        doc.setFontSize(9);
        doc.text(`Pedido: ${order.order_code}`, 5, y);
        y += 5;
        doc.text(`Fecha: ${new Date(order.created_at).toLocaleString()}`, 5, y);
        y += 5;
        doc.text(`Cliente: ${order.receiver_name}`, 5, y);
        y += 5;
        doc.text(`Tel: ${order.receiver_phone}`, 5, y);
        y += 5;
        doc.text(`Entrega: ${order.delivery_method}`, 5, y);
        y += 5;
        if (order.delivery_method === 'DELIVERY' && order.delivery_address) {
            doc.text(`Dir: ${order.delivery_address.substring(0, 30)}...`, 5, y); // Truncar si es muy largo
            y += 5;
        }
        
        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;

        // Items
        doc.setFontSize(8);
        doc.text('CANT  DESCRIPCION       TOTAL', 5, y);
        y += 4;
        
        items.forEach(item => {
            const name = item.name.substring(0, 15); // Truncar nombre
            const line = `${item.quantity} x  ${name.padEnd(15)} $${(item.price * item.quantity).toFixed(2)}`;
            doc.text(line, 5, y);
            y += 4;
        });

        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;

        // Totales
        doc.setFontSize(10);
        doc.setFont('courier', 'bold');
        doc.text(`TOTAL A PAGAR: $${Number(order.total_amount).toFixed(2)}`, 40, y, { align: 'center' });
        
        y += 10;

        doc.setFontSize(8);
        doc.text('Gracias por su compra!', 40, y, { align: 'center' });

        // Abrir PDF en nueva ventana para imprimir
        window.open(doc.output('bloburl'), '_blank');
    };

    return (
        <div className="p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen">
            <h1 className="text-3xl font-display font-bold mb-8">Gestión de Pedidos</h1>

            {/* BARRA DE FILTROS */}
            <div className="flex flex-wrap gap-4 mb-6 bg-brand-brown p-4 rounded-xl border border-brand-brown-light/20 shadow-lg">
                <input 
                    type="text" 
                    name="search"
                    placeholder="Buscar cliente o código..." 
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="flex-1 bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg px-4 py-2 text-white placeholder-brand-gray focus:border-brand-orange outline-none"
                    autoComplete="off"
                />
                
                {/* FILTRO DE ESTADO */}
                <select 
                    name="status" 
                    value={filters.status}
                    onChange={handleFilterChange}
                    className="bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg px-4 py-2 text-white focus:border-brand-orange outline-none cursor-pointer hover:border-brand-orange appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: `right 0.5rem center`, backgroundRepeat: `no-repeat`, backgroundSize: `1.5em 1.5em`, paddingRight: '2.5rem' }}
                >
                    <option value="" className="bg-brand-brown">Todos los Estados</option>
                    <option value="PENDING" className="bg-brand-brown text-yellow-500">Pendientes</option>
                    <option value="CONFIRMED" className="bg-brand-brown text-blue-500">Confirmados</option>
                    <option value="COMPLETED" className="bg-brand-brown text-green-500">Entregados</option>
                    <option value="CANCELLED" className="bg-brand-brown text-red-500">Cancelados</option>
                </select>

                {/* FILTRO DE FECHA (Modo Oscuro Forzado por CSS) */}
                <div className="relative">
                    <input 
                        type="date" 
                        name="date"
                        value={filters.date}
                        onChange={handleFilterChange}
                        className="bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg px-4 py-2 text-white focus:border-brand-orange outline-none text-sm h-full"
                        style={{ colorScheme: 'dark' }} // Fuerza el calendario nativo a modo oscuro
                    />
                </div>

                {/* Botón para limpiar fecha */}
                {filters.date && (
                    <button 
                        onClick={() => setFilters(prev => ({ ...prev, date: '' }))}
                        className="text-red-400 hover:text-red-300 text-sm font-bold"
                    >
                        Limpiar Fecha
                    </button>
                )}
            </div>

            <div className="flex flex-col lg:flex-row gap-6 items-start">
                
                {/* LISTA DE PEDIDOS */}
                <div className="flex-1 w-full bg-brand-brown rounded-2xl border border-brand-brown-light/20 shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-brand-brown-dark/50 text-brand-gray uppercase text-xs font-bold">
                                <tr>
                                    <th className="px-6 py-4">Código</th>
                                    <th className="px-6 py-4">Fecha</th>
                                    <th className="px-6 py-4">Cliente</th>
                                    <th className="px-6 py-4">Método</th>
                                    <th className="px-6 py-4">Total</th>
                                    <th className="px-6 py-4">Estado</th>
                                    <th className="px-6 py-4">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-brown-light/10">
                                {orders.map(order => (
                                    <tr key={order.id} className={`hover:bg-brand-brown-light/5 transition-colors cursor-pointer ${selectedOrder?.id === order.id ? 'bg-brand-brown-light/10' : ''}`} onClick={() => handleViewDetails(order)}>
                                        <td className="px-6 py-4 font-mono font-bold text-brand-orange text-sm">{order.order_code}</td>
                                        <td className="px-6 py-4 text-xs text-brand-gray">
                                            {new Date(order.created_at).toLocaleDateString()} <br/>
                                            <span className="opacity-70">{new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-white">{order.receiver_name.substring(0, 15)}...</div>
                                            <div className="text-xs text-brand-gray">{order.receiver_phone}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-xs font-bold uppercase text-brand-gray">
                                                {order.delivery_method === 'DELIVERY' ? <FaMotorcycle /> : <FaStore />}
                                                {order.delivery_method}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-green-400">${Number(order.total_amount).toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                                                order.status === 'PENDING' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' :
                                                order.status === 'CONFIRMED' ? 'text-blue-500 border-blue-500/20 bg-blue-500/10' :
                                                order.status === 'COMPLETED' ? 'text-green-500 border-green-500/20 bg-green-500/10' :
                                                'text-red-500 border-red-500/20 bg-red-500/10'
                                            }`}>{order.status === 'COMPLETED' ? 'ENTREGADO' : order.status === 'PENDING' ? 'PENDIENTE' : order.status === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button onClick={(e) => { e.stopPropagation(); handleViewDetails(order); }} className="text-brand-gray hover:text-white"><FaEye /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {orders.length === 0 && !loading && <p className="text-center py-10 text-brand-gray">No hay pedidos registrados.</p>}
                </div>

                {/* DETALLE LATERAL */}
                {selectedOrder && (
                    <div className="w-full lg:w-96 bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-2xl sticky top-4 animate-fadeIn">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="font-bold text-xl">Detalle #{selectedOrder.order_code}</h3>
                                <p className="text-xs text-brand-gray">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="text-brand-gray hover:text-white"><FaTimesCircle size={20}/></button>
                        </div>

                        {/* Botón Imprimir Ticket */}
                        <button 
                            onClick={() => printOrderTicket(selectedOrder, orderItems)}
                            className="w-full mb-6 bg-brand-orange hover:bg-orange-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-transform hover:scale-105"
                        >
                            <FaPrint /> Imprimir Ticket (80mm)
                        </button>

                        <div className="bg-brand-brown-dark/50 p-4 rounded-xl mb-6 space-y-2 text-sm border border-brand-brown-light/10">
                            <p className="flex items-center gap-2 text-brand-gray"><FaCheckCircle className="text-brand-orange"/> <span className="text-white">{selectedOrder.receiver_name}</span></p>
                            <p className="flex items-center gap-2 text-brand-gray"><FaCheckCircle className="text-brand-orange"/> <span className="text-white">{selectedOrder.receiver_ci || 'N/A'}</span></p>
                            {selectedOrder.delivery_method === 'DELIVERY' && (
                                <div className="mt-2 pt-2 border-t border-brand-brown-light/10">
                                    <p className="flex items-start gap-2 text-brand-gray">
                                        <FaMapMarkerAlt className="text-brand-orange mt-1 shrink-0"/> 
                                        <span className="text-white italic">{selectedOrder.delivery_address}</span>
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {orderItems.length === 0 ? <p className="text-xs text-center p-4">Cargando...</p> : 
                            orderItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-brand-brown-dark w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold text-brand-gray">{item.quantity}</span>
                                        <span className="text-gray-300">{item.name}</span>
                                    </div>
                                    <span className="font-bold text-white">${Number(item.price).toFixed(2)}</span> 
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-brand-brown-light/20 pt-4">
                            <div className="flex justify-between items-center mb-6">
                                <span className="text-brand-gray">Total</span>
                                <span className="text-2xl font-display font-bold text-brand-orange">${Number(selectedOrder.total_amount).toFixed(2)}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 mb-4">
                                <button onClick={() => handleStatusChange(selectedOrder.id, 'CONFIRMED')} className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-bold text-sm">Confirmar</button>
                                <button onClick={() => handleStatusChange(selectedOrder.id, 'COMPLETED')} className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-bold text-sm">Entregar</button>
                            </div>
                            <button onClick={() => handleStatusChange(selectedOrder.id, 'CANCELLED')} className="w-full bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-500/30 py-2 rounded-lg font-bold text-sm mb-4">Cancelar Pedido</button>
                            
                            {selectedOrder.receiver_phone && (
                                <a href={`https://wa.me/${selectedOrder.receiver_phone}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-green-500 text-sm hover:underline w-full text-center">
                                    <FaWhatsapp /> Contactar por WhatsApp
                                </a>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
