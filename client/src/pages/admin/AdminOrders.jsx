import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaEye, FaMotorcycle, FaStore, FaClock, FaCheckCircle, FaTimesCircle, FaMapMarkerAlt, FaWhatsapp, FaPrint, FaUser, FaPhone, FaEnvelope, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import jsPDF from 'jspdf';
import { usePagination } from '../../hooks/usePagination';
import { useCurrency } from '../../context/CurrencyContext';

export const AdminOrders = () => {
    const { formatPrice } = useCurrency();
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

    // Paginación
    const { currentData, next, prev, currentPage, maxPage, jump } = usePagination(orders, 10);
    const currentOrders = currentData();

    useEffect(() => { jump(1); }, [filters]);
    
    // --- FUNCIÓN DE IMPRESIÓN (TICKET TÉRMICO 80mm) ---
    const printOrderTicket = async (order, items) => {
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
        
        try {
            // Intentar cargar el logo desde la base de datos a través de la API pública
            const configRes = await api.get('/config/public');
            let logoUrl = configRes.data?.logo_url;
            
            if (logoUrl) {
                // Asegurar que si el logo es relativo, usar la base del backend
                if (logoUrl.startsWith('/')) {
                    logoUrl = `http://localhost:3001${logoUrl}`;
                }
                
                // Cargar imagen de manera asíncrona
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.src = logoUrl;
                
                await new Promise((resolve) => {
                    img.onload = () => {
                        // Calcular proporciones para el ticket de 80mm
                        const maxWidth = 40; 
                        const ratio = img.width / img.height;
                        const width = maxWidth;
                        const height = maxWidth / ratio;
                        
                        // Centrar imagen: (80 total ancho - width) / 2
                        doc.addImage(img, 'PNG', (80 - width) / 2, y, width, height);
                        y += height + 5;
                        resolve();
                    };
                    img.onerror = () => {
                        console.warn("No se pudo cargar el logo para el ticket");
                        resolve(); // Continuar sin logo
                    };
                });
            }
        } catch (error) {
            console.error("Error obteniendo config para el logo:", error);
        }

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
            const price = Number(item.price || item.unit_price_snapshot || 0);
            const qty = Number(item.quantity); // Remover decimales innecesarios
            const unitLabel = item.unit_type === 'KG' ? 'kg' : 'und';
            
            // Construir línea de ticket:  1.5kg x Pollo Entero
            // Si el pedido tiene exchange_rate (nuevo sistema), imprimimos en USD y Bs
            // Pero en los items individuales mantendremos USD para mantener el ticket limpio, o usamos el global.
            // Es mejor mantener el ticket en la moneda global que esté activa en la app, o fijarlo en USD. 
            // Para simplificar, usamos formatPrice puro desde el contexto.
            
            const line = `${qty}${unitLabel} x ${name.padEnd(13)} ${formatPrice(price * qty)}`;
            doc.text(line, 5, y);
            y += 4;
        });

        doc.text('--------------------------------', 40, y, { align: 'center' });
        y += 5;

        // Totales
        doc.setFontSize(10);
        doc.setFont('courier', 'bold');
        
        const totalAmountStr = (!order.exchange_rate || Number(order.exchange_rate) === 1)
            ? `$${Number(order.total_amount).toFixed(2)}`
            : formatPrice(order.total_amount);

        doc.text(`TOTAL A PAGAR: ${totalAmountStr}`, 40, y, { align: 'center' });
        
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
                                                {order.delivery_method}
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
                                        <td className="px-6 py-4">
                                            <button onClick={(e) => { e.stopPropagation(); handleViewDetails(order); }} className="text-brand-gray hover:text-white"><FaEye /></button>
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
                                            <p className="flex items-center gap-3 text-brand-gray">
                                                <span className="w-6 text-center text-brand-orange"><FaEnvelope/></span> 
                                                <span className="text-gray-300">{selectedOrder.email || 'No registrado'}</span>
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

                        <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {orderItems.length === 0 ? <p className="text-xs text-center p-4">Cargando...</p> : 
                            orderItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-brand-brown-dark min-w-[36px] px-2 h-6 flex items-center justify-center rounded-full text-xs font-bold text-brand-orange whitespace-nowrap">
                                            {Number(item.quantity)}{item.unit_type === 'KG' ? 'kg' : 'und'}
                                        </span>
                                        <span className="text-gray-300">{item.name}</span>
                                    </div>
                                    <span className="font-bold text-white">{formatPrice(item.price || item.unit_price_snapshot)}</span> 
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-brand-brown-light/20 pt-4">
                            <div className="flex justify-between items-center mb-6">
                                <span className="text-brand-gray">Total</span>
                                <div className="text-right">
                                    <span className="text-2xl font-display font-bold text-brand-orange">
                                        {(!selectedOrder.exchange_rate || Number(selectedOrder.exchange_rate) === 1)
                                            ? `$${Number(selectedOrder.total_amount).toFixed(2)}`
                                            : formatPrice(selectedOrder.total_amount)
                                        }
                                    </span>
                                    {(!selectedOrder.exchange_rate || Number(selectedOrder.exchange_rate) === 1) && (
                                        <p className="text-[10px] text-brand-gray mt-1">Pedido histórico (Fijo en USD)</p>
                                    )}
                                </div>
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
