import React, { useState, useEffect } from 'react';
import { api, SERVER_URL, BASE_URL } from '../../services/api';
import { 
    FaChartLine, FaClipboardList, FaExclamationTriangle, 
    FaCheckCircle, FaHistory, FaMotorcycle, FaStore,
    FaTimesCircle, FaMapMarkerAlt, FaWhatsapp, FaPrint,
    FaUser, FaPhone, FaEnvelope, FaInfoCircle
} from 'react-icons/fa';
import jsPDF from 'jspdf';
import Swal from 'sweetalert2';
import { useConfig } from '../../context/ConfigContext';
import { useCurrency } from '../../context/CurrencyContext';

export const AdminDashboard = ({ user, onNavigate }) => {
    const { formatPrice } = useCurrency();
    const { config } = useConfig();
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
    const [orderHistory, setOrderHistory] = useState([]);
    
    // Validar Rol para mostrar/ocultar stats sensibles
    const isFullAdmin = user?.role === 'ADMIN' || user?.role === 'OWNER';

    const displayedActiveOrders = stats.activeOrders?.filter(o => {
        if (isFullAdmin) return true;
        return o.assigned_to === null || o.assigned_to === user?.id;
    }) || [];

    // Cargar estadísticas reales al entrar
    const fetchStats = async (silent = false) => {
        if (!silent) setLoading(true);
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
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats(); // Carga inicial
        
        // Polling cada 5 segundos
        const interval = setInterval(() => {
            fetchStats(true); // Recarga silenciosa
        }, 5000);

        return () => clearInterval(interval);
    }, [salesPeriod]); // Recargar al cambiar periodo

    // Ver detalles del pedido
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
            await fetchStats(true);
            
            if (selectedOrder?.id === id) {
                const historyRes = await api.get(`/orders/${id}/history`).catch(() => ({ data: [] }));
                setOrderHistory(historyRes.data);
                
                const itemsRes = await api.get(`/orders/${id}/items`);
                setOrderItems(itemsRes.data);
                
                setStats(prev => {
                    const activeOrder = prev.activeOrders.find(o => o.id === id);
                    if (activeOrder) {
                        setSelectedOrder(activeOrder);
                    } else {
                        const recentOrder = prev.recentOrders.find(o => o.id === id);
                        if (recentOrder) setSelectedOrder(recentOrder);
                    }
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

            // Cerrar modal si se completa o cancelar
            if (newStatus === 'COMPLETED' || newStatus === 'CANCELLED') setSelectedOrder(null);
        } catch (error) { 
            console.error(error); 
            Swal.fire({
                title: 'Error',
                text: 'No se pudo actualizar el estado.',
                icon: 'error',
                background: '#2D221E',
                color: '#F8F1ED'
            });
        }
    };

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
            await fetchStats(true);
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
            await fetchStats(true);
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

    const showIncomeInfo = () => {
        Swal.fire({
            title: 'Información de Ingresos',
            html: `
                <div class="text-left space-y-4">
                    <p class="text-brand-gray">Los ingresos mostrados corresponden a la sumatoria de todos los pedidos con estado <span class="text-blue-400 font-bold">Confirmado</span> o <span class="text-green-400 font-bold">Entregado</span>.</p>
                    <div class="bg-brand-orange/10 p-4 rounded-2xl border border-brand-orange/20">
                        <p class="text-[10px] text-brand-orange font-bold uppercase tracking-widest mb-1">Nota sobre Moneda:</p>
                        <p class="text-sm text-white">Se calculan netamente en <strong>Dólares ($)</strong> para mantener la precisión histórica y evitar discrepancias por la fluctuación del Bolívar.</p>
                    </div>
                </div>
            `,
            icon: 'info',
            iconColor: '#e0592a',
            background: '#2D221E',
            color: '#F8F1ED',
            confirmButtonText: 'Entendido',
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-[2.5rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95 p-8',
                title: 'text-2xl font-display font-bold text-white mb-4',
                confirmButton: 'bg-gradient-to-r from-brand-orange to-orange-600 px-10 py-3 rounded-xl font-bold text-white shadow-lg shadow-orange-500/20 hover:scale-105 transition-all'
            }
        });
    };

    // Imprimir Ticket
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
        doc.text(config?.instagram_user ? `@${config.instagram_user}` : '', 40, y, { align: 'center' });

        window.open(doc.output('bloburl'), '_blank');
    };

    return (
        <div className="space-y-8 relative">
            
            {/* MODAL DE DETALLE DE PEDIDO (Overlay) */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black/80 flex justify-end z-[60] backdrop-blur-sm transition-all" onClick={() => setSelectedOrder(null)}>
                    <div className="w-full md:w-[500px] bg-brand-brown h-full shadow-2xl overflow-y-auto p-6 border-l border-brand-orange/20 animate-slide-in-right" onClick={e => e.stopPropagation()}>
                        
                        {/* CABECERA ESTILO TICKET DIGITAL */}
                        <div className="flex flex-col items-center justify-center mb-6 pb-6 border-b border-brand-brown-light/20 relative">
                            {/* Botón Cerrar */}
                            <button onClick={() => setSelectedOrder(null)} className="absolute right-0 top-0 p-2 text-brand-gray hover:text-white hover:bg-white/5 rounded-full transition-all">
                                <FaTimesCircle size={20}/>
                            </button>

                            {/* Logo Dinámico */}
                            {config?.logo_url ? (
                                <img 
                                    src={config.logo_url.startsWith('/') ? `${BASE_URL}${config.logo_url}` : config.logo_url} 
                                    alt={config?.store_name} 
                                    className="w-16 h-16 object-contain drop-shadow-md mb-2"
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

                            <div className="mt-3 flex gap-2 flex-wrap justify-center">
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                                    selectedOrder.status === 'PENDING' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' :
                                    selectedOrder.status === 'CONFIRMED' ? 'text-blue-500 border-blue-500/20 bg-blue-500/10' :
                                    selectedOrder.status === 'COMPLETED' ? 'text-green-500 border-green-500/20 bg-green-500/10' :
                                    'text-red-500 border-red-500/20 bg-red-500/10'
                                }`}>
                                    {selectedOrder.status === 'COMPLETED' ? 'ENTREGADO' : 
                                     selectedOrder.status === 'PENDING' ? 'PENDIENTE' : 
                                     selectedOrder.status === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}
                                </span>
                                <span className="px-2 py-1 rounded-full text-[10px] font-bold border text-brand-gray border-brand-brown-light/20 bg-brand-brown-light/5">
                                    {selectedOrder.delivery_method === 'DELIVERY' ? 'DOMICILIO' : 'RETIRO EN LOCAL'}
                                </span>
                            </div>
                        </div>

                        {/* Acciones Rápidas */}
                        <div className="grid grid-cols-1 gap-2 mb-6">
                            <button 
                                onClick={() => printOrderTicket(selectedOrder, orderItems)}
                                className="w-full bg-brand-orange hover:bg-orange-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-transform hover:scale-[1.02]"
                            >
                                <FaPrint /> Imprimir Ticket
                            </button>
                        </div>

                        {/* LÓGICA DE VISUALIZACIÓN INTELIGENTE (Smart UI) */}
                        {(() => {
                            // Normalizar nombres para comparación
                            const buyerName = selectedOrder.buyer_name ? selectedOrder.buyer_name.trim().toLowerCase() : '';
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
                                                <span className="text-gray-300">{selectedOrder.buyer_email || 'No registrado'}</span>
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
                                                <p className="text-white font-bold mb-1">{selectedOrder.buyer_name || 'Desconocido'}</p>
                                                <p className="text-gray-400 text-xs mb-2">{selectedOrder.buyer_email}</p>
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

                        <div className="space-y-4 mb-6 bg-brand-brown-light/5 p-4 rounded-xl max-h-80 overflow-y-auto custom-scrollbar">
                            <h4 className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-2">Productos</h4>
                            {orderItems.length === 0 ? <p className="text-xs text-center p-4">Cargando items...</p> : 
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
                                        <p className="text-[10px] text-brand-gray">${(Number(item.price || item.unit_price_snapshot) / (Number(selectedOrder.exchange_rate) || 1)).toFixed(2)} USD</p>
                                    </div>
                                </div>
                            ))}
                            <div className="flex justify-between items-center pt-4 border-t border-brand-brown-light/20 mt-2">
                                <span className="text-brand-gray font-bold">Total General</span>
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
                        </div>

                        {/* SECCIÓN DE ASIGNACIÓN EN DETALLE */}
                        <div className="mb-4 bg-brand-brown-dark/50 p-4 rounded-xl border border-brand-brown-light/20 mt-4">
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
                                <div className="space-y-3 border-t border-brand-brown-light/20 pt-6">
                                    <h4 className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-2">Gestionar Estado</h4>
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

            {/* Tarjetas de Métricas (KPIs) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Ventas - SOLO ADMIN */}
                {isFullAdmin && (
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

                        <div className="flex items-center gap-3 relative z-10 mt-4 group">
                            <p className="text-4xl font-display font-bold text-white">
                                {loading ? '...' : `$${Number(stats.totalSales).toFixed(2)}`}
                            </p>
                            <button 
                                onClick={showIncomeInfo}
                                className="text-brand-gray/50 hover:text-brand-orange transition-all hover:scale-110 active:scale-95 cursor-pointer p-1"
                            >
                                <FaInfoCircle className="text-xl" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Pedidos Pendientes - VISIBLE TODOS */}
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
                    <p className="text-brand-gray text-xs mt-2">Pedidos en estado Pendiente</p>
                </div>

                {/* Inventario Alerta - SOLO ADMIN */}
                {isFullAdmin && (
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
                )}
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
                            {displayedActiveOrders.length}
                        </span>
                    </div>
                    
                    <div className="overflow-x-auto flex-1 custom-scrollbar">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-brand-brown-dark/30 uppercase text-xs font-bold text-brand-gray">
                                <tr>
                                    <th className="px-6 py-3">Orden</th>
                                    <th className="px-6 py-3">Entrega</th>
                                    <th className="px-6 py-3">Estado</th>
                                    <th className="px-6 py-3">Atendido Por</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-brown-light/10">
                                {displayedActiveOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-brand-gray opacity-50">
                                            <div className="flex flex-col items-center">
                                                <FaCheckCircle className="text-4xl mb-2 text-green-500/50" />
                                                <span>¡Todo al día! Nada pendiente.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    displayedActiveOrders.map(order => (
                                        <tr key={order.id} className="hover:bg-brand-brown-light/5 transition-colors cursor-pointer" onClick={() => handleViewDetails(order)}>
                                            <td className="px-6 py-4">
                                                <div className="font-mono font-bold text-white">{order.order_code}</div>
                                                <div className="text-xs text-brand-gray">{order.receiver_name}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1 text-xs font-bold uppercase text-brand-gray">
                                                    {order.delivery_method === 'DELIVERY' ? <FaMotorcycle/> : <FaStore/>}
                                                    {order.delivery_method === 'DELIVERY' ? 'Domicilio' : 'Retiro'}
                                                </div>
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
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex gap-2 justify-end items-center" onClick={(e) => e.stopPropagation()}>
                                                    <button 
                                                        onClick={() => handleViewDetails(order)} 
                                                        className="text-brand-orange hover:text-white text-xs font-bold border border-brand-orange/30 px-3 py-1 rounded-lg hover:bg-brand-orange transition-colors"
                                                    >
                                                        Gestionar
                                                    </button>
                                                    {order.status === 'PENDING' && order.assigned_to === null && (
                                                        <button 
                                                            onClick={() => handleClaimOrder(order)}
                                                            className="bg-brand-orange hover:bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-lg shadow transition-colors"
                                                        >
                                                            Tomar
                                                        </button>
                                                    )}
                                                    {order.assigned_to !== null && (order.assigned_to === user?.id || user?.role === 'ADMIN' || user?.role === 'OWNER') && order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                                                        <button 
                                                            onClick={() => handleReleaseOrder(order)}
                                                            className="bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-2 py-1 rounded text-xs font-bold transition-all"
                                                        >
                                                            Liberar
                                                        </button>
                                                    )}
                                                </div>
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
                                        <td className="px-6 py-3 text-white font-bold">
                                            {(!order.exchange_rate || Number(order.exchange_rate) === 1) 
                                                ? <span title="Pedido histórico (Fijo en USD)">${Number(order.total_amount).toFixed(2)}</span> 
                                                : formatPrice(order.total_amount)}
                                        </td>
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
