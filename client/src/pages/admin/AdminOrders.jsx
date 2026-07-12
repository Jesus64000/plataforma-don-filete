import React, { useState, useEffect } from 'react';
import { api, SERVER_URL, BASE_URL } from '../../services/api';
import { FaEye, FaMotorcycle, FaStore, FaClock, FaCheckCircle, FaTimesCircle, FaMapMarkerAlt, FaWhatsapp, FaPrint, FaUser, FaPhone, FaEnvelope, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import jsPDF from 'jspdf';
import Swal from 'sweetalert2';
import { useConfig } from '../../context/ConfigContext';
import { usePagination } from '../../hooks/usePagination';
import { useCurrency } from '../../context/CurrencyContext';

export const AdminOrders = ({ user }) => {
    const { formatPrice } = useCurrency();
    const { config } = useConfig();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const [orderHistory, setOrderHistory] = useState([]);
    const [activeTab, setActiveTab] = useState(user?.role === 'EMPLOYEE' ? 'available' : 'all');
    
    // Estados para filtros
    const [filters, setFilters] = useState({
        status: '',
        search: '',
        date: ''
    });

    const fetchOrders = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const queryParams = { ...filters }; // Usar objeto directo para axios
            const res = await api.get('/orders', { params: queryParams });
            setOrders(res.data);
        } catch (err) { 
            console.error(err); 
        } finally {
            if (!silent) setLoading(false);
        }
    };

    // Efecto para carga inicial y cambios de filtros
    useEffect(() => { 
        fetchOrders();
    }, [filters]); 

    // Polling separado -> depende de filters para usar los valores actuales en el closure
    useEffect(() => {
        const interval = setInterval(() => {
            fetchOrders(true); 
        }, 5000);
        return () => clearInterval(interval);
    }, [filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleViewDetails = async (order) => {
        setSelectedOrder(order);
        setOrderHistory([]);
        try {
            const [itemsRes, historyRes] = await Promise.all([
                api.get(`/orders/${order.id}/items`),
                api.get(`/orders/${order.id}/history`).catch(err => {
                    console.error("No history available:", err);
                    return { data: [] };
                })
            ]);
            setOrderItems(itemsRes.data);
            setOrderHistory(historyRes.data);
        } catch (error) { console.error(error); }
    };

    const handleStatusChange = async (id, newStatus) => {
        const result = await Swal.fire({
            title: '¿Confirmar cambio de estado?',
            text: `El pedido pasará a un nuevo estado: ${newStatus === 'COMPLETED' ? 'ENTREGADO' : newStatus === 'PENDING' ? 'PENDIENTE' : newStatus === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}.`,
            icon: 'question',
            iconColor: '#e0592a', // Naranja Don Filete
            showCancelButton: true,
            confirmButtonText: 'Sí, cambiar',
            cancelButtonText: 'Cancelar',
            background: '#2D221E', // brand-brown
            color: '#F8F1ED',
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95',
                title: 'text-2xl font-display font-bold text-white mb-2',
                htmlContainer: 'text-brand-gray text-base mb-4',
                confirmButton: 'bg-gradient-to-r from-brand-orange to-orange-600 px-8 py-3 rounded-xl font-bold text-white shadow-lg shadow-orange-500/30 hover:scale-105 transition-all mx-2',
                cancelButton: 'bg-brand-brown-light/20 px-8 py-3 rounded-xl font-bold text-brand-gray hover:bg-brand-brown-light/40 transition-all mx-2',
                actions: 'mt-6'
            }
        });

        if (!result.isConfirmed) return;

        try {
            await api.patch(`/orders/${id}`, { status: newStatus });
            await fetchOrders(true);
            
            if (selectedOrder?.id === id) {
                const historyRes = await api.get(`/orders/${id}/history`).catch(() => ({ data: [] }));
                setOrderHistory(historyRes.data);
                
                const itemsRes = await api.get(`/orders/${id}/items`);
                setOrderItems(itemsRes.data);
                
                setOrders(prev => {
                    const updated = prev.find(o => o.id === id);
                    if (updated) setSelectedOrder(updated);
                    return prev;
                });
            }
            
            Swal.fire({
                title: '¡Actualizado!',
                text: 'El estado del pedido ha sido actualizado.',
                icon: 'success',
                iconColor: '#22c55e', 
                timer: 1500,
                showConfirmButton: false,
                background: '#2D221E',
                color: '#F8F1ED',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white',
                }
            });
        } catch (error) { 
            console.error(error); 
            Swal.fire({
                title: 'Error',
                text: 'No se pudo actualizar el estado.',
                icon: 'error',
                background: '#3a2d28',
                color: '#fff'
            });
        }
    };

    // Filtrar pedidos según la pestaña seleccionada
    const getFilteredOrdersByTab = () => {
        const isAdmin = user?.role === 'ADMIN' || user?.role === 'OWNER';

        if (activeTab === 'available') {
            return orders.filter(o => o.assigned_to === null && o.status === 'PENDING');
        }
        if (activeTab === 'mine') {
            if (isAdmin) {
                return orders.filter(o => o.assigned_to !== null && o.status !== 'COMPLETED' && o.status !== 'CANCELLED');
            } else {
                return orders.filter(o => o.assigned_to === user?.id && o.status !== 'COMPLETED' && o.status !== 'CANCELLED');
            }
        }
        // activeTab === 'all'
        if (isAdmin) {
            return orders;
        } else {
            // Un empleado común NO puede ver pedidos en proceso de otros empleados
            return orders.filter(o => {
                const isAssignedToOther = o.assigned_to !== null && o.assigned_to !== user?.id;
                const isInProcess = o.status !== 'COMPLETED' && o.status !== 'CANCELLED';
                return !(isAssignedToOther && isInProcess);
            });
        }
    };

    const tabFilteredOrders = getFilteredOrdersByTab();

    // Paginación
    const { currentData, next, prev, currentPage, maxPage, jump } = usePagination(tabFilteredOrders, 10);
    const currentOrders = currentData();

    useEffect(() => { jump(1); }, [activeTab, filters]);

    // Acción para reclamar pedido
    const handleClaimOrder = async (order) => {
        try {
            const res = await api.patch(`/orders/${order.id}/claim`);
            Swal.fire({
                title: '¡Asignado!',
                text: res.data.message || 'Pedido asignado con éxito.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false,
                background: '#2D221E',
                color: '#F8F1ED',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white',
                }
            });
            await fetchOrders(true);
            if (selectedOrder?.id === order.id) {
                const historyRes = await api.get(`/orders/${order.id}/history`).catch(() => ({ data: [] }));
                setOrderHistory(historyRes.data);
                setSelectedOrder(prev => ({ 
                    ...prev, 
                    assigned_to: user?.id, 
                    handler_name: user?.full_name || 'Yo', 
                    status: 'CONFIRMED' 
                }));
            }
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: 'Error',
                text: error.response?.data?.message || 'No se pudo tomar el pedido.',
                icon: 'error',
                background: '#2D221E',
                color: '#F8F1ED',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white',
                }
            });
        }
    };

    // Acción para liberar asignación de pedido
    const handleReleaseOrder = async (order) => {
        const result = await Swal.fire({
            title: '¿Liberar pedido?',
            text: 'El pedido volverá a estar disponible para el resto del equipo.',
            icon: 'question',
            iconColor: '#e0592a',
            showCancelButton: true,
            confirmButtonText: 'Sí, liberar',
            cancelButtonText: 'Cancelar',
            background: '#2D221E',
            color: '#F8F1ED',
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95',
                title: 'text-2xl font-display font-bold text-white mb-2',
                htmlContainer: 'text-brand-gray text-base mb-4',
                confirmButton: 'bg-gradient-to-r from-brand-orange to-orange-600 px-8 py-3 rounded-xl font-bold text-white shadow-lg shadow-orange-500/30 hover:scale-105 transition-all mx-2',
                cancelButton: 'bg-brand-brown-light/20 px-8 py-3 rounded-xl font-bold text-brand-gray hover:bg-brand-brown-light/40 transition-all mx-2',
                actions: 'mt-6'
            }
        });

        if (!result.isConfirmed) return;

        try {
            const res = await api.patch(`/orders/${order.id}/release`);
            Swal.fire({
                title: '¡Pedido Liberado!',
                text: res.data.message || 'El pedido ha sido liberado.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false,
                background: '#2D221E',
                color: '#F8F1ED',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white',
                }
            });
            await fetchOrders(true);
            if (selectedOrder?.id === order.id) {
                const historyRes = await api.get(`/orders/${order.id}/history`).catch(() => ({ data: [] }));
                setOrderHistory(historyRes.data);
                setSelectedOrder(prev => ({ 
                    ...prev, 
                    assigned_to: null, 
                    handler_name: null, 
                    status: prev.status === 'CONFIRMED' ? 'PENDING' : prev.status 
                }));
            }
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: 'Error',
                text: error.response?.data?.message || 'No se pudo liberar el pedido.',
                icon: 'error',
                background: '#2D221E',
                color: '#F8F1ED',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white',
                }
            });
        }
    };
    
    // --- FUNCIÓN DE IMPRESIÓN (TICKET TÉRMICO 80mm) ---
    const printOrderTicket = async (order, items) => {
        const doc = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: [80, 200]
        });

        let y = 10;
        doc.setFont('courier', 'bold');
        doc.setFontSize(14);

        // Intentar cargar Logo Dinámico
        const logoUrl = config?.logo_url;
        let logoLoaded = false;
        if (logoUrl) {
            try {
                const fullLogoUrl = logoUrl.startsWith('/') ? `${BASE_URL}${logoUrl}` : logoUrl;
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.src = fullLogoUrl;
                
                await new Promise((resolve) => {
                    img.onload = () => {
                        // --- Transformación a Negro Sólido para Ticket ---
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        canvas.width = img.width;
                        canvas.height = img.height;
                        ctx.drawImage(img, 0, 0);
                        ctx.globalCompositeOperation = 'source-in';
                        ctx.fillStyle = 'black';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        const blackLogo = canvas.toDataURL('image/png');

                        const maxWidth = 40;
                        const ratio = img.width / img.height;
                        const width = maxWidth;
                        const height = maxWidth / ratio;
                        doc.addImage(blackLogo, 'PNG', (80 - width) / 2, y, width, height);
                        y += height + 5;
                        logoLoaded = true;
                        resolve();
                    };
                    img.onerror = resolve; // Continuar si falla
                });
            } catch (err) { console.warn("Error cargando logo:", err); }
        }

        // Encabezado (Solo si NO hay logo)
        if (!logoLoaded) {
            doc.text(config?.store_name || 'DON FILETE', 40, y, { align: 'center' });
            y += 5;
        }
        doc.setFontSize(8);
        doc.setFont('courier', 'normal');
        doc.text(config?.slogan || 'El sabor que nos une', 40, y, { align: 'center' });
        y += 5;
        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;

        // Datos del Pedido
        doc.setFontSize(9);
        doc.setFont('courier', 'bold');
        doc.text(`ORDEN: ${order.order_code}`, 5, y);
        y += 5;
        doc.setFont('courier', 'normal');
        doc.text(`FECHA: ${new Date(order.created_at).toLocaleString()}`, 5, y);
        y += 5;
        doc.text(`CLIENTE: ${order.receiver_name.toUpperCase()}`, 5, y);
        y += 5; 
        doc.text(`TEL: ${order.receiver_phone || 'N/A'}`, 5, y);
        y += 5;
        doc.text(`TIPO: ${order.delivery_method === 'DELIVERY' ? 'DOMICILIO' : 'RETIRO LOCAL'}`, 5, y);
        y += 5;
        
        if (order.delivery_method === 'DELIVERY' && order.delivery_address) {
            const splitAddress = doc.splitTextToSize(`DIR: ${order.delivery_address}`, 70);
            doc.text(splitAddress, 5, y);
            y += (splitAddress.length * 4) + 1;
        }

        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;
        doc.setFontSize(8);
        doc.setFont('courier', 'bold');
        doc.text('CANT  DESCRIPCIÓN      TOTAL', 5, y);
        y += 4;
        doc.setFont('courier', 'normal');

        items.forEach(item => {
            const name = item.name.substring(0, 15);
            const price = Number(item.price || item.unit_price_snapshot || 0);
            const qty = Number(item.quantity);
            const unitLabel = item.unit_type === 'KG' ? 'kg' : 'un';
            
            // Línea formateada
            const qtyStr = `${qty}${unitLabel}`.padEnd(5);
            const priceStr = formatPrice(price * qty).padStart(10);
            doc.text(`${qtyStr} ${name.padEnd(15)} ${priceStr}`, 5, y);
            y += 4;
        });

        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;

        // Totales
        doc.setFontSize(11);
        doc.setFont('courier', 'bold');
        const totalUSD = `TOTAL USD: $${Number(order.total_amount).toFixed(2)}`;
        doc.text(totalUSD, 40, y, { align: 'center' });
        y += 6;
        
        if (order.exchange_rate > 1) {
            const totalBSVal = Number(order.total_amount) * (Number(order.exchange_rate) || 1);
            const totalBS = `TOTAL BS: Bs. ${totalBSVal.toLocaleString('es-VE', { minimumFractionDigits: 2 })}`;
            doc.text(totalBS, 40, y, { align: 'center' });
            y += 6;
        }

        y += 4;
        doc.setFontSize(8);
        doc.setFont('courier', 'italic');
        doc.text('¡Gracias por preferirnos!', 40, y, { align: 'center' });
        y += 4;

        // Abrir PDF en nueva ventana para imprimir
        window.open(doc.output('bloburl'), '_blank');
    };

    return (
        <div className="p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen">
            <h1 className="text-3xl font-display font-bold mb-8">Gestión de Pedidos</h1>

            {/* TABS DE CONTROL DE ASIGNACIÓN */}
            <div className="flex flex-wrap gap-4 mb-6 border-b border-brand-brown-light/20 pb-4">
                <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 font-display font-bold text-sm rounded-lg transition-all ${activeTab === 'all' ? 'bg-brand-orange text-white shadow-md' : 'text-brand-gray hover:text-white bg-brand-brown/50 border border-brand-brown-light/15'}`}
                >
                    Todos los Pedidos ({orders.length})
                </button>
                <button
                    onClick={() => setActiveTab('available')}
                    className={`px-4 py-2 font-display font-bold text-sm rounded-lg transition-all ${activeTab === 'available' ? 'bg-brand-orange text-white shadow-md' : 'text-brand-gray hover:text-white bg-brand-brown/50 border border-brand-brown-light/15'}`}
                >
                    Disponibles ({orders.filter(o => o.assigned_to === null && o.status === 'PENDING').length})
                </button>
                <button
                    onClick={() => setActiveTab('mine')}
                    className={`px-4 py-2 font-display font-bold text-sm rounded-lg transition-all ${activeTab === 'mine' ? 'bg-brand-orange text-white shadow-md' : 'text-brand-gray hover:text-white bg-brand-brown/50 border border-brand-brown-light/15'}`}
                >
                    {user?.role === 'ADMIN' || user?.role === 'OWNER' 
                        ? `En Proceso (${orders.filter(o => o.assigned_to !== null && o.status !== 'COMPLETED' && o.status !== 'CANCELLED').length})`
                        : `Mis Pedidos en Proceso (${orders.filter(o => o.assigned_to === user?.id && o.status !== 'COMPLETED' && o.status !== 'CANCELLED').length})`
                    }
                </button>
            </div>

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
                                    <th className="px-6 py-4">Atendido Por</th>
                                    <th className="px-6 py-4">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-brown-light/10">
                                {currentOrders.map(order => (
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
                                                {order.delivery_method === 'DELIVERY' ? 'Domicilio' : 'Retiro'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-green-400">
                                            {(!order.exchange_rate || Number(order.exchange_rate) === 1)
                                                ? <span title="Pedido histórico (Fijo en USD)">${Number(order.total_amount).toFixed(2)}</span>
                                                : formatPrice(order.total_amount)
                                            }
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                                                order.status === 'PENDING' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' :
                                                order.status === 'CONFIRMED' ? 'text-blue-500 border-blue-500/20 bg-blue-500/10' :
                                                order.status === 'COMPLETED' ? 'text-green-500 border-green-500/20 bg-green-500/10' :
                                                'text-red-500 border-red-500/20 bg-red-500/10'
                                            }`}>{order.status === 'COMPLETED' ? 'ENTREGADO' : order.status === 'PENDING' ? 'PENDIENTE' : order.status === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}</span>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold">
                                            {order.handler_name ? (
                                                <span className="text-brand-orange bg-brand-orange/10 px-2 py-1 rounded-full border border-brand-orange/20 whitespace-nowrap">
                                                    👤 {order.handler_name}
                                                </span>
                                            ) : (
                                                <span className="text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded-full border border-yellow-500/20 whitespace-nowrap">
                                                    🔓 Disponible
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2 items-center">
                                                <button onClick={(e) => { e.stopPropagation(); handleViewDetails(order); }} className="text-brand-gray hover:text-white" title="Ver Detalles"><FaEye /></button>
                                                {order.status === 'PENDING' && order.assigned_to === null && (
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handleClaimOrder(order); }}
                                                        className="bg-brand-orange/20 border border-brand-orange/30 text-brand-orange hover:bg-brand-orange hover:text-white px-2 py-0.5 rounded text-[10px] font-bold transition-all"
                                                        title="Tomar Pedido"
                                                    >
                                                        Tomar
                                                    </button>
                                                )}
                                                {order.assigned_to !== null && (order.assigned_to === user?.id || user?.role === 'ADMIN' || user?.role === 'OWNER') && order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handleReleaseOrder(order); }}
                                                        className="bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-2 py-0.5 rounded text-[10px] font-bold transition-all"
                                                        title="Liberar Pedido"
                                                    >
                                                        Liberar
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {orders.length === 0 && !loading && <p className="text-center py-10 text-brand-gray">No hay pedidos registrados.</p>}
                    
                    {/* PAGINACIÓN */}
                    {orders.length > 0 && maxPage > 1 && (
                        <div className="flex justify-center items-center gap-4 py-4 border-t border-brand-brown-light/10">
                            <button 
                                onClick={prev} 
                                disabled={currentPage === 1}
                                className="p-3 bg-brand-brown-dark/50 border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-50 disabled:hover:bg-brand-brown-dark/50 transition-colors"
                            >
                                <FaChevronLeft />
                            </button>
                            <span className="text-sm font-bold text-brand-gray">Pag {currentPage} / {maxPage}</span>
                            <button 
                                onClick={next} 
                                disabled={currentPage === maxPage}
                                className="p-3 bg-brand-brown-dark/50 border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-50 disabled:hover:bg-brand-brown-dark/50 transition-colors"
                            >
                                <FaChevronRight />
                            </button>
                        </div>
                    )}
                </div>

                {/* DETALLE LATERAL */}
                {selectedOrder && (
                    <div className="w-full lg:w-96 bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-2xl sticky top-4 animate-fadeIn">
                        {/* CABECERA ESTILO TICKET DIGITAL */}
                        <div className="flex flex-col items-center justify-center mb-6 pb-6 border-b border-brand-brown-light/20 relative">
                            {/* Botón Cerrar */}
                            <button onClick={() => setSelectedOrder(null)} className="absolute right-0 top-0 p-2 text-brand-gray hover:text-white hover:bg-white/5 rounded-full transition-all">
                                <FaTimesCircle size={20}/>
                            </button>

                            {/* Logo Dinámico */}
                            {config?.logo_url ? (
                                <img 
                                    src={config.logo_url.startsWith('/') ? `${SERVER_URL}${config.logo_url}` : config.logo_url} 
                                    alt={config?.store_name} 
                                    className="w-20 h-20 object-contain drop-shadow-md mb-3"
                                />
                            ) : (
                                <div className="w-16 h-16 bg-brand-orange/20 rounded-full flex items-center justify-center mb-2">
                                    <span className="text-xl font-bold text-brand-orange">DF</span>
                                </div>
                            )}

                            <h3 className="font-bold text-lg text-white font-display text-center">Nota de Entrega</h3>
                            <p className="text-brand-orange font-bold text-sm">Pedido {selectedOrder.order_code}</p>
                            <p className="text-[10px] text-brand-gray mt-1 opacity-70">
                                {new Date(selectedOrder.created_at).toLocaleString('es-VE')}
                            </p>
                        </div>

                        {/* Botón Imprimir Ticket */}
                        <button 
                            onClick={() => printOrderTicket(selectedOrder, orderItems)}
                            className="w-full mb-6 bg-brand-orange hover:bg-orange-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-transform hover:scale-105"
                        >
                            <FaPrint /> Imprimir Ticket (80mm)
                        </button>

                        {/* LÓGICA DE VISUALIZACIÓN INTELIGENTE (Smart UI) */}
                        {(() => {
                            // Normalizar nombres para comparación
                            // Ajuste: en AdminOrders viene como full_name, en Dashboard era buyer_name
                            const buyerName = selectedOrder.full_name ? selectedOrder.full_name.trim().toLowerCase() : '';
                            const receiverName = selectedOrder.receiver_name ? selectedOrder.receiver_name.trim().toLowerCase() : '';
                            const isSamePerson = buyerName === receiverName;

                            return (
                                <>
                                    {/* CASO 1: SON LA MISMA PERSONA (Vista Simplificada) */}
                                    {isSamePerson ? (
                                        <div className="bg-brand-brown-dark/30 p-4 rounded-xl mb-6 space-y-3 text-sm border border-brand-brown-light/10">
                                            <h4 className="text-xs font-bold text-brand-orange uppercase tracking-wider mb-2 flex items-center gap-2">
                                                <FaUser /> Cliente y Destinatario
                                            </h4>
                                            <p className="flex items-center gap-3 text-brand-gray">
                                                <span className="w-6 text-center text-brand-orange"><FaUser/></span> 
                                                <span className="text-white font-bold">{selectedOrder.receiver_name}</span>
                                            </p>
                                            <p className="flex items-center gap-3 text-brand-gray overflow-hidden">
                                                <span className="w-6 text-center text-brand-orange shrink-0"><FaEnvelope/></span> 
                                                <span className="text-gray-300 truncate" title={selectedOrder.email}>{selectedOrder.email || 'No registrado'}</span>
                                            </p>
                                            
                                            {/* Sección de Teléfonos Unificados */}
                                            <div className="pt-2 mt-2 border-t border-brand-brown-light/10">
                                                <p className="flex items-center gap-3 text-brand-gray mb-1">
                                                    <span className="w-6 text-center text-brand-orange"><FaPhone/></span> 
                                                    <span className="text-gray-300">Contacto:</span>
                                                </p>
                                                <div className="pl-9 space-y-1">
                                                    {selectedOrder.buyer_phone && (
                                                        <div className="flex items-center justify-between bg-brand-brown-light/5 p-2 rounded">
                                                            <span className="text-white">{selectedOrder.buyer_phone} (Cuenta)</span>
                                                            <a href={`https://wa.me/${selectedOrder.buyer_phone.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="text-green-500 hover:text-green-400">
                                                                <FaWhatsapp size={16}/>
                                                            </a>
                                                        </div>
                                                    )}
                                                    {selectedOrder.receiver_phone && selectedOrder.receiver_phone !== selectedOrder.buyer_phone && (
                                                        <div className="flex items-center justify-between bg-brand-brown-light/5 p-2 rounded">
                                                            <span className="text-white">{selectedOrder.receiver_phone} (Entrega)</span>
                                                            <a href={`https://wa.me/${selectedOrder.receiver_phone.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="text-green-500 hover:text-green-400">
                                                                <FaWhatsapp size={16}/>
                                                            </a>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {selectedOrder.delivery_method === 'DELIVERY' && (
                                                <div className="mt-2 pt-2 border-t border-brand-brown-light/10">
                                                    <p className="flex items-start gap-3 text-brand-gray">
                                                        <span className="w-6 text-center text-brand-orange mt-1"><FaMapMarkerAlt/></span> 
                                                        <span className="text-white italic">{selectedOrder.delivery_address}</span>
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        /* CASO 2: SON DIFERENTES (Vista Separada) */
                                        <div className="space-y-4 mb-6">
                                            {/* Bloque Comprador */}
                                            <div className="bg-brand-brown-dark/30 p-4 rounded-xl text-sm border border-brand-brown-light/10">
                                                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                                    <FaUser /> Datos del Comprador
                                                </h4>
                                                <p className="text-white font-bold mb-1">{selectedOrder.full_name || 'Desconocido'}</p>
                                                <p className="text-gray-400 text-xs mb-2">{selectedOrder.email}</p>
                                                {selectedOrder.buyer_phone && (
                                                    <div className="flex items-center justify-between bg-brand-brown-light/5 p-2 rounded mt-2">
                                                        <span className="text-gray-300 text-xs">{selectedOrder.buyer_phone}</span>
                                                        <a href={`https://wa.me/${selectedOrder.buyer_phone.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="text-green-500 hover:text-green-400">
                                                            <FaWhatsapp size={14}/>
                                                        </a>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Bloque Receptor / Entrega */}
                                            <div className="bg-brand-brown-dark/30 p-4 rounded-xl text-sm border border-brand-brown-light/10">
                                                <h4 className="text-xs font-bold text-brand-orange uppercase tracking-wider mb-2 flex items-center gap-2">
                                                    <FaMotorcycle /> Datos de Entrega
                                                </h4>
                                                <p className="text-white font-bold mb-1">{selectedOrder.receiver_name}</p>
                                                {selectedOrder.receiver_ci && <p className="text-gray-400 text-xs mb-2">CI: {selectedOrder.receiver_ci}</p>}
                                                
                                                {selectedOrder.receiver_phone && (
                                                    <div className="flex items-center justify-between bg-brand-brown-light/5 p-2 rounded mt-2 mb-2">
                                                        <span className="text-gray-300 text-xs">{selectedOrder.receiver_phone}</span>
                                                        <a href={`https://wa.me/${selectedOrder.receiver_phone.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="text-green-500 hover:text-green-400">
                                                            <FaWhatsapp size={14}/>
                                                        </a>
                                                    </div>
                                                )}

                                                {selectedOrder.delivery_method === 'DELIVERY' && (
                                                    <div className="mt-2 pt-2 border-t border-brand-brown-light/10 flex items-start gap-2">
                                                        <FaMapMarkerAlt className="text-brand-orange mt-1 shrink-0"/>
                                                        <span className="text-white italic text-xs">{selectedOrder.delivery_address}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </>
                            );
                        })()}

                        <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {orderItems.length === 0 ? <p className="text-xs text-center p-4">Cargando...</p> : 
                            orderItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center group transition-colors hover:bg-brand-brown-dark/20 p-1 rounded-lg">
                                    <div className="flex items-center gap-3 min-w-0">
                                        {/* Miniatura del Producto */}
                                        <div className="relative shrink-0">
                                            <img 
                                                src={item.image_url ? (item.image_url.startsWith('http') ? item.image_url : `${SERVER_URL}${item.image_url}`) : 'https://via.placeholder.com/40'} 
                                                alt={item.name} 
                                                className="w-10 h-10 object-cover rounded-lg border border-brand-brown-light/20 shadow-sm"
                                            />
                                            <span className="absolute -top-2 -right-2 bg-brand-orange text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-md ring-2 ring-brand-brown">
                                                {Number(item.quantity)}{item.unit_type === 'KG' ? 'kg' : 'x'}
                                            </span>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-gray-200 font-medium truncate text-sm" title={item.name}>{item.name}</p>
                                            <p className="text-[10px] text-brand-gray uppercase">{item.unit_type === 'KG' ? 'Venta por peso' : 'Venta por unidad'}</p>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0 ml-4">
                                        <p className="font-bold text-white text-sm">{formatPrice(item.price || item.unit_price_snapshot)}</p>
                                        <p className="text-[10px] text-brand-gray">${(Number(item.price || item.unit_price_snapshot) / (Number(item.exchange_rate) || 1)).toFixed(2)} USD</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-brand-brown-light/20 pt-4">
                            <div className="flex justify-between items-center mb-6">
                                <span className="text-brand-gray">Total</span>
                                <div className="text-right">
                                    <div className="text-2xl font-display font-bold text-brand-orange">
                                        ${Number(selectedOrder.total_amount).toFixed(2)}
                                    </div>
                                    {selectedOrder.exchange_rate > 1 ? (
                                        <div className="text-sm font-bold text-brand-gray mt-1 flex items-center justify-end gap-1">
                                            <span className="opacity-70 text-[10px] uppercase">Eqv.</span>
                                            Bs. {(Number(selectedOrder.total_amount) * Number(selectedOrder.exchange_rate)).toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                                        </div>
                                    ) : (
                                        <p className="text-[10px] text-brand-gray mt-1">Pedido histórico (Fijo en USD)</p>
                                    )}
                                </div>
                            </div>

                            {/* SECCIÓN DE ASIGNACIÓN EN DETALLE */}
                            <div className="mb-4 bg-brand-brown-dark/50 p-4 rounded-xl border border-brand-brown-light/20">
                                <span className="block text-xs font-bold text-brand-gray uppercase mb-2">Asignación de Preparación</span>
                                {selectedOrder.assigned_to ? (
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-bold text-white flex items-center gap-1.5">
                                                👤 Atendido por: <span className="text-brand-orange">{selectedOrder.handler_name}</span>
                                            </span>
                                            {(selectedOrder.assigned_to === user?.id || user?.role === 'ADMIN' || user?.role === 'OWNER') && (selectedOrder.status !== 'COMPLETED' && selectedOrder.status !== 'CANCELLED') && (
                                                <button
                                                    onClick={() => handleReleaseOrder(selectedOrder)}
                                                    className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-2 py-1 rounded transition-colors"
                                                >
                                                    Liberar
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-yellow-500 font-bold">🔓 Disponible</span>
                                        {selectedOrder.status === 'PENDING' && (
                                            <button
                                                onClick={() => handleClaimOrder(selectedOrder)}
                                                className="bg-brand-orange hover:bg-orange-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow transition-all"
                                            >
                                                Tomar Pedido
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {(() => {
                                const isAllowedToChangeStatus = 
                                    user?.role === 'ADMIN' || 
                                    user?.role === 'OWNER' || 
                                    (selectedOrder.assigned_to === user?.id);

                                return (
                                    <div className="mb-4">
                                        <label className="block text-xs font-bold text-brand-gray uppercase mb-2">Cambiar Estado</label>
                                        <select
                                            value={selectedOrder.status}
                                            onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                                            disabled={selectedOrder.status === 'COMPLETED' || selectedOrder.status === 'CANCELLED' || !isAllowedToChangeStatus}
                                            className={`w-full p-3 rounded-xl text-sm font-bold border outline-none appearance-none cursor-pointer transition-all
                                                ${!isAllowedToChangeStatus ? 'opacity-50 cursor-not-allowed bg-brand-brown-dark/30 text-brand-gray' : ''}
                                                ${selectedOrder.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' : ''}
                                                ${selectedOrder.status === 'CONFIRMED' ? 'bg-blue-500/10 text-blue-500 border-blue-500/30' : ''}
                                                ${selectedOrder.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500 border-green-500/30' : ''}
                                                ${selectedOrder.status === 'CANCELLED' ? 'bg-red-500/10 text-red-500 border-red-500/30' : ''}
                                            `}
                                        >
                                            {selectedOrder.status === 'PENDING' && (
                                                <>
                                                    <option value="PENDING" className="bg-brand-brown">🕒 Pendiente</option>
                                                    <option value="CONFIRMED" className="bg-brand-brown">✅ Confirmar Pedido</option>
                                                    <option value="CANCELLED" className="bg-brand-brown">❌ Cancelar Pedido</option>
                                                </>
                                            )}

                                            {selectedOrder.status === 'CONFIRMED' && (
                                                <>
                                                    <option value="CONFIRMED" className="bg-brand-brown text-blue-500">🔵 Confirmado</option>
                                                    <option value="COMPLETED" className="bg-brand-brown text-green-500">🏠 Marcar como Entregado</option>
                                                    <option value="CANCELLED" className="bg-brand-brown text-red-500">❌ Cancelar Pedido</option>
                                                </>
                                            )}

                                            {selectedOrder.status === 'COMPLETED' && <option value="COMPLETED" className="bg-brand-brown text-green-500">📦 Entregado</option>}
                                            {selectedOrder.status === 'CANCELLED' && <option value="CANCELLED" className="bg-brand-brown text-red-500">❌ Cancelado</option>}
                                        </select>
                                        {!isAllowedToChangeStatus && selectedOrder.status !== 'COMPLETED' && selectedOrder.status !== 'CANCELLED' && (
                                            <p className="text-[10px] text-yellow-500 mt-1 italic">⚠️ Debes tomar este pedido para poder cambiar su estado.</p>
                                        )}
                                    </div>
                                );
                            })()}
                            
                            {selectedOrder.receiver_phone && (
                                <a href={`https://wa.me/${selectedOrder.receiver_phone}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-green-500 text-sm hover:underline w-full text-center mb-6">
                                    <FaWhatsapp /> Contactar por WhatsApp
                                </a>
                            )}

                            {/* HISTORIAL Y SEGUIMIENTO (TIMELINE DE EVENTOS) */}
                            <div className="border-t border-brand-brown-light/20 pt-6 mt-6">
                                <h4 className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-4">Historial de Seguimiento</h4>
                                {orderHistory && orderHistory.length > 0 ? (
                                    <div className="relative pl-6 border-l border-brand-orange/30 space-y-6 ml-2">
                                        {orderHistory.map((event) => {
                                            let iconColor = 'bg-brand-gray/30 text-brand-gray';
                                            if (event.action === 'CREACION') iconColor = 'bg-yellow-500/20 text-yellow-500';
                                            if (event.action === 'ASIGNACION') iconColor = 'bg-brand-orange/20 text-brand-orange';
                                            if (event.action === 'CAMBIO_ESTADO') iconColor = 'bg-blue-500/20 text-blue-500';
                                            if (event.action === 'LIBERACION') iconColor = 'bg-red-500/20 text-red-500';

                                            return (
                                                <div key={event.id} className="relative group">
                                                    {/* Punto del Timeline */}
                                                    <span className={`absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-brand-brown ${iconColor}`}>
                                                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                                    </span>
                                                    <div className="text-xs">
                                                        <p className="font-bold text-white mb-0.5">
                                                            {event.description
                                                                ?.replace(/\bPENDING\b/g, 'PENDIENTE')
                                                                ?.replace(/\bCONFIRMED\b/g, 'CONFIRMADO')
                                                                ?.replace(/\bCOMPLETED\b/g, 'ENTREGADO')
                                                                ?.replace(/\bCANCELLED\b/g, 'CANCELADO')
                                                            }
                                                        </p>
                                                        <div className="flex justify-between items-center text-[10px] text-brand-gray mt-1">
                                                            <span>Por: <span className="text-brand-orange">{event.user_name || 'Sistema/Cliente'}</span></span>
                                                            <span>{new Date(event.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="text-xs text-brand-gray italic">Cargando historial...</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
