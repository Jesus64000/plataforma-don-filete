import React, { useState, useEffect } from 'react';
import { api, BASE_URL } from '../../services/api';
import { resolveImageUrl } from '../../utils/imageUrl';
import { usePagination } from '../../hooks/usePagination';
import { useConfig } from '../../context/ConfigContext';
import { FaBoxOpen, FaUserEdit, FaSignOutAlt, FaMapMarkerAlt, FaPhone, FaIdCard, FaHistory, FaCircle, FaChevronLeft, FaChevronRight, FaTimesCircle, FaEnvelope } from 'react-icons/fa';
import Swal from 'sweetalert2';

// Subcomponente: Cambiar Password
const ChangePasswordForm = ({ email }) => {
    const isCorporate = email && email.toLowerCase().endsWith('@donfilete.com');
    const [passData, setPassData] = useState({ current: '', new: '', confirm: '' });
    const [loading, setLoading] = useState(false);

    const handleChangePass = async (e) => {
        e.preventDefault();
        if (!passData.current || !passData.new) return alert("Completa los campos");
        if (passData.new !== passData.confirm) return alert("Las contraseñas nuevas no coinciden");
        
        const validatePasswordStrength = (password) => {
            if (!password || password.length < 10) return "La contraseña debe tener al menos 10 caracteres.";
            if (!/[A-Za-z]/.test(password)) return "La contraseña debe contener al menos una letra.";
            if (!/[0-9]/.test(password)) return "La contraseña debe contener al menos un número.";
            if (!/[^A-Za-z0-9]/.test(password)) return "La contraseña debe contener al menos un carácter especial (ej. !, @, #, $, etc.).";
            return null;
        };
        
        const pwdError = validatePasswordStrength(passData.new);
        if (pwdError) return alert(pwdError);

        setLoading(true);
        try {
            await api.post('/auth/change-password', {
                currentPassword: passData.current,
                newPassword: passData.new
            });
            alert("Contraseña actualizada con éxito ✅");
            setPassData({ current: '', new: '', confirm: '' });
        } catch (error) {
            alert(error.response?.data?.message || "Error al cambiar contraseña");
        } finally {
            setLoading(false);
        }
    };

    if (isCorporate) {
        return (
            <div className="bg-brand-brown-dark/30 p-6 rounded-2xl border border-brand-brown-light/10 mt-6">
                <h3 className="text-xl font-bold font-display text-white mb-4 flex items-center gap-2">
                    <FaIdCard className="text-brand-orange" /> Seguridad
                </h3>
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
                    <p className="text-red-400 font-bold text-sm leading-relaxed">
                        Tu cuenta es corporativa. Por favor, contacta con tu administrador para realizar cualquier cambio de contraseña o seguridad.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-brand-brown-dark/30 p-6 rounded-2xl border border-brand-brown-light/10 mt-6">
            <h3 className="text-xl font-bold font-display text-white mb-4 flex items-center gap-2">
                <FaIdCard className="text-brand-orange" /> Seguridad
            </h3>
            <form onSubmit={handleChangePass} className="space-y-4">
                <div>
                    <label className="text-sm font-bold text-brand-gray mb-1 block">Contraseña Actual</label>
                    <input type="password" value={passData.current} onChange={e => setPassData({...passData, current: e.target.value})} className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-bold text-brand-gray mb-1 block">Nueva Contraseña</label>
                        <input type="password" value={passData.new} onChange={e => setPassData({...passData, new: e.target.value})} className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none" />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-brand-gray mb-1 block">Repetir Nueva</label>
                        <input type="password" value={passData.confirm} onChange={e => setPassData({...passData, confirm: e.target.value})} className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none" />
                    </div>
                </div>
                <div className="text-right">
                    <button disabled={loading} className="bg-brand-orange text-white px-6 py-2 rounded-xl font-bold hover:bg-orange-600 transition-colors disabled:opacity-50">
                        {loading ? 'Guardando...' : 'Cambiar Contraseña'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export const UserProfilePage = ({ user, onLogout, onBack, isAdminSection = false }) => {
    const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'data'
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const { config } = useConfig();
    
    // Configuración de Paginación (5 items por página)
    const { currentData, next, prev, currentPage, maxPage } = usePagination(orders, 5);
    const currentOrders = currentData();

    // Estado para datos de usuario
    const [formData, setFormData] = useState({
        full_name: '', ci: '', phone: '', address: '', profile_image_url: null
    });

    const [ciPrefix, setCiPrefix] = useState('V');
    const [ciNumber, setCiNumber] = useState('');

    const parseCI = (ciString) => {
        if (!ciString) return { prefix: 'V', number: '' };
        if (ciString.includes('-')) {
            const parts = ciString.split('-');
            const prefix = ['V', 'E', 'J'].includes(parts[0].toUpperCase()) ? parts[0].toUpperCase() : 'V';
            return { prefix, number: parts.slice(1).join('-').replace(/\D/g, '') };
        }
        const cleanStr = ciString.trim();
        const firstChar = cleanStr.charAt(0).toUpperCase();
        if (['V', 'E', 'J'].includes(firstChar)) {
            return { prefix: firstChar, number: cleanStr.slice(1).replace(/\D/g, '') };
        }
        return { prefix: 'V', number: cleanStr.replace(/\D/g, '') };
    };

    useEffect(() => {
        // Cargar Datos del Perfil
        const fetchProfile = async () => {
            try {
                const res = await api.get('/users/profile');
                setFormData({
                    full_name: res.data.full_name || '',
                    ci: res.data.ci || '',
                    phone: res.data.phone || '',
                    address: res.data.address || '',
                    profile_image_url: res.data.profile_image_url || null
                });
                
                const parsed = parseCI(res.data.ci || '');
                setCiPrefix(parsed.prefix);
                setCiNumber(parsed.number);
            } catch (error) { console.error("Error cargando perfil", error); }
        };

        const checkIncompleteProfile = async () => {
            try {
                const res = await api.get('/users/profile');
                if (!res.data.ci || !res.data.phone || !res.data.address) {
                    setActiveTab('data');
                    if (res.data.created_at) {
                        const createdAt = new Date(res.data.created_at);
                        const isNewUser = (new Date() - createdAt) < 60000;
                        if (isNewUser) {
                            setTimeout(() => {
                                Swal.fire({
                                    title: '¡Aviso Importante!',
                                    text: 'Para poder realizar pedidos en el futuro o disfrutar de una experiencia completa, rellene sus datos personales, por favor.',
                                    icon: 'info',
                                    background: '#3a2d28',
                                    color: '#fff',
                                    confirmButtonColor: '#e0592a',
                                    confirmButtonText: 'Entendido'
                                });
                            }, 500);
                        }
                    }
                }
            } catch(e) {}
        };


        // Cargar Historial de Pedidos
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const res = await api.get('/orders/mine'); // Asegúrate que esta ruta exista en tu backend
                setOrders(res.data);
            } catch (error) { console.error("Error cargando pedidos", error); }
            finally { setLoading(false); }
        };

        fetchProfile().then(checkIncompleteProfile);
        fetchOrders();
    }, []);

    // Ver detalle de orden
    const handleViewOrder = async (order) => {
        setLoading(true);
        setSelectedOrder(order);
        try {
            const res = await api.get(`/orders/${order.id}/items`);
            setOrderItems(res.data);
        } catch (error) { console.error(error); }
        finally { setLoading(false); }
    };

    // Guardar Datos
    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const combinedCI = ciNumber ? `${ciPrefix}-${ciNumber}` : '';
            await api.put('/users/profile', {
                ...formData,
                ci: combinedCI
            });
            alert("Datos actualizados correctamente ✅");
        } catch (err) { 
            console.error(err);
            alert("Error al actualizar"); 
        }
    };

    // Subir Foto de Perfil
    const fileInputRef = React.useRef(null);
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validar límite (10MB)
        if (file.size > 10 * 1024 * 1024) {
            return alert("La imagen debe ser menor de 10MB");
        }

        const data = new FormData();
        data.append('image', file);

        try {
            const res = await api.patch('/users/profile/image', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const updatedImageUrl = res.data.profile_image_url;
            setFormData(prev => ({...prev, profile_image_url: updatedImageUrl}));
            
            // Reflejar cambio en el usuario de la sesión global temporalmente
            if(user) {
                user.profile_image_url = updatedImageUrl;
                localStorage.setItem('don_filete_user', JSON.stringify(user));
                // Opcional: forzar propagación (el Navbar ya lo lee del `currentUser` y como es referencia obj mutado, deberia reflejarse o en proxima recarga).
            }
        } catch (error) {
            console.error(error);
            alert("Error al subir la imagen de perfil.");
        }
    };


    // Helper de Colores para Estado
    const getStatusColor = (status) => {
        const colors = { 
            'PENDING': 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10', 
            'CONFIRMED': 'text-blue-500 border-blue-500/30 bg-blue-500/10', 
            'DELIVERED': 'text-green-500 border-green-500/30 bg-green-500/10', 
            'CANCELLED': 'text-red-500 border-red-500/30 bg-red-500/10' 
        };
        return colors[status] || 'text-gray-500';
    };

    return (
        <div className={`${isAdminSection ? 'py-4 font-sans' : 'min-h-screen bg-brand-brown-dark text-brand-white pt-24 pb-12 font-sans px-4'}`}>
            <div className={`container mx-auto ${isAdminSection ? 'max-w-full' : 'max-w-4xl'}`}>
                
                {/* Header del Perfil */}
                <div className="bg-brand-brown rounded-3xl p-6 border border-brand-brown-light/20 flex flex-col md:flex-row justify-between items-center gap-6 mb-8 shadow-xl">

                    <div className="flex items-center gap-4">
                        <div 
                            className="w-16 h-16 bg-brand-orange rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg border-2 border-brand-brown-dark cursor-pointer overflow-hidden group relative"
                            onClick={() => fileInputRef.current.click()}
                        >
                            {formData.profile_image_url ? (
                                <img src={resolveImageUrl(formData.profile_image_url)} className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
                            ) : (
                                <span className="group-hover:opacity-30 transition-opacity">{formData.full_name.charAt(0)}</span>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">

                                <span className="text-white text-xs text-center leading-tight">Cambiar<br/>Foto</span>
                            </div>
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                        <div className="text-center md:text-left min-w-0 flex-1">
                            <h1 className="text-2xl font-bold font-display truncate" title={formData.full_name}>{formData.full_name}</h1>
                            <p className="text-brand-gray text-sm truncate" title={user.email}>{user.email}</p>
                        </div>

                    </div>
                    {!isAdminSection && (
                        <div className="flex gap-3 w-full md:w-auto mt-4 md:mt-0">
                            <button onClick={onBack} className="flex-1 md:flex-none px-4 py-2 rounded-xl border border-brand-brown-light/30 hover:border-brand-orange transition-colors text-sm font-bold">Volver Tienda</button>
                            <button onClick={onLogout} className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-colors text-sm font-bold flex items-center justify-center gap-2"><FaSignOutAlt /> Salir</button>
                        </div>
                    )}
                </div>

                {/* Navegación Tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    <button onClick={() => setActiveTab('orders')} className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'orders' ? 'bg-brand-orange text-white shadow-lg' : 'bg-brand-brown border border-brand-brown-light/20 text-brand-gray'}`}>
                        <FaHistory /> Mis Pedidos
                    </button>
                    <button onClick={() => setActiveTab('data')} className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'data' ? 'bg-brand-orange text-white shadow-lg' : 'bg-brand-brown border border-brand-brown-light/20 text-brand-gray'}`}>
                        <FaUserEdit /> Mis Datos
                    </button>
                </div>

                {/* CONTENIDO: MIS PEDIDOS */}
                {activeTab === 'orders' && (
                    <div className="animate-fadeIn">
                        {selectedOrder ? (
                            // VISTA DE DETALLE DEL PEDIDO (Estilo Dashboard)
                            <div className="bg-brand-brown rounded-2xl border border-brand-brown-light/20 shadow-xl overflow-hidden">
                                {/* Header del Detalle */}
                                {/* CABECERA ESTILO TICKET DIGITAL */}
                                <div className="flex flex-col items-center justify-center p-6 border-b border-brand-brown-light/10 relative bg-brand-brown-dark/30">
                                    {/* Botón Cerrar */}
                                    <button onClick={() => setSelectedOrder(null)} className="absolute left-4 top-4 p-2 text-brand-orange hover:bg-brand-orange/10 rounded-full transition-colors">
                                        <FaChevronLeft size={20} />
                                    </button>

                                    {/* Logo Dinámico */}
                                    {config?.logo_url ? (
                                        <img 
                                            src={resolveImageUrl(config.logo_url)} 
                                            alt={config?.store_name} 
                                            className="w-20 h-20 object-contain drop-shadow-md mb-3"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 bg-brand-orange/20 rounded-full flex items-center justify-center mb-3">
                                            <span className="text-2xl font-bold text-brand-orange">DF</span>
                                        </div>
                                    )}

                                    <h2 className="text-xl font-bold font-display text-white">Nota de Entrega</h2>
                                    <p className="text-brand-orange font-bold text-sm">Pedido {selectedOrder.order_code}</p>
                                    <p className="text-[10px] text-brand-gray mt-1">
                                        {new Date(selectedOrder.created_at).toLocaleString('es-VE')}
                                    </p>

                                    <div className={`mt-3 px-4 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(selectedOrder.status)}`}>
                                        {selectedOrder.status === 'COMPLETED' ? 'ENTREGADO' : 
                                         selectedOrder.status === 'PENDING' ? 'PENDIENTE' : 
                                         selectedOrder.status === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}
                                    </div>
                                </div>

                                {/* Contenido del Detalle */}
                                {loading ? (
                                    <div className="p-12 text-center text-brand-gray">Cargando detalles del pedido...</div>
                                ) : (
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                                        {/* Columna 1: Items */}
                                        <div className="md:col-span-2 space-y-4">
                                            <h3 className="font-bold text-brand-orange uppercase text-sm border-b border-brand-brown-light/10 pb-2 mb-4">Productos</h3>
                                            {orderItems.map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center p-3 hover:bg-brand-brown-dark/20 rounded-lg transition-colors border border-transparent hover:border-brand-brown-light/10">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-8 h-8 bg-brand-brown-dark rounded-full flex items-center justify-center text-brand-orange font-bold text-xs border border-brand-brown-light/20">
                                                            {item.quantity}x
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-white">{item.name}</p>
                                                            <p className="text-xs text-brand-gray">${Number(item.price).toFixed(2)} c/u</p>
                                                        </div>
                                                    </div>
                                                    <p className="font-bold text-white">${(Number(item.price) * item.quantity).toFixed(2)}</p>
                                                </div>
                                            ))}
                                            
                                            <div className="mt-6 pt-4 border-t border-brand-brown-light/10 flex flex-col items-end">
                                                <div className="flex items-center gap-2 text-xl font-bold">
                                                    <span className="text-brand-gray">Total:</span>
                                                    <span className="text-green-400 font-display">${Number(selectedOrder.total_amount).toFixed(2)}</span>
                                                </div>
                                                {selectedOrder.exchange_rate > 1 && (
                                                    <div className="text-sm font-bold text-brand-gray mt-1 flex items-center gap-1">
                                                        <span className="opacity-70 text-[10px] uppercase">Eqv.</span>
                                                        Bs. {(Number(selectedOrder.total_amount) * Number(selectedOrder.exchange_rate)).toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Columna 2: Info de Entrega */}
                                        <div className="bg-brand-brown-dark/30 p-5 rounded-xl border border-brand-brown-light/10 h-fit space-y-6">
                                            <div>
                                                <h3 className="font-bold text-brand-gray uppercase text-xs mb-3 flex items-center gap-2">
                                                    <FaMapMarkerAlt className="text-brand-orange"/> Método de Entrega
                                                </h3>
                                                <p className="font-bold text-white mb-1">{selectedOrder.delivery_method === 'DELIVERY' ? 'Envío a Domicilio' : 'Retiro en Tienda'}</p>
                                                {selectedOrder.delivery_method === 'DELIVERY' && (
                                                    <p className="text-sm text-brand-gray leading-relaxed bg-brand-brown-dark p-3 rounded-lg border border-brand-brown-light/10">
                                                        {selectedOrder.delivery_address || 'Sin dirección registrada'}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <h3 className="font-bold text-brand-gray uppercase text-xs mb-3 flex items-center gap-2">
                                                    <FaPhone className="text-brand-orange"/> Contacto
                                                </h3>
                                                <p className="text-sm text-white">
                                                    <span className="block font-bold">{selectedOrder.receiver_name}</span>
                                                    <span className="text-brand-gray">{selectedOrder.receiver_phone}</span>
                                                </p>
                                            </div>

                                            {/* Botón de Ayuda (WhatsApp) */}
                                            <a 
                                                href={`https://wa.me/${config?.whatsapp_number || '584121673807'}?text=${encodeURIComponent(`Hola, necesito ayuda con mi pedido ${selectedOrder.order_code}`)}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="block w-full text-center bg-green-600/10 hover:bg-green-600 text-green-500 hover:text-white border border-green-600/20 py-3 rounded-xl font-bold transition-all text-sm mt-4"
                                            >
                                                ¿Necesitas Ayuda?
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : loading ? <p className="text-center py-10">Cargando historial...</p> : 
                         orders.length === 0 ? (
                            <div className="text-center py-16 bg-brand-brown rounded-2xl border border-dashed border-brand-brown-light/20">
                                <FaBoxOpen className="mx-auto text-4xl text-brand-gray mb-4 opacity-50"/>
                                <p className="text-brand-gray">Aún no has realizado pedidos.</p>
                                <button onClick={onBack} className="mt-4 text-brand-orange font-bold hover:underline">Ir a comprar carne 🥩</button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {currentOrders.map(order => (
                                    <div key={order.id} onClick={() => handleViewOrder(order)} className="cursor-pointer bg-brand-brown p-5 rounded-2xl border border-brand-brown-light/10 hover:border-brand-orange transition-all shadow-md group relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-2 h-full bg-brand-orange opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                            
                                            {/* Info Principal */}
                                            <div className="flex items-center gap-4 w-full md:w-auto">
                                                <div className="bg-brand-brown-dark p-3 rounded-xl text-brand-orange font-mono font-bold text-xs border border-brand-brown-light/20 group-hover:bg-brand-orange group-hover:text-white transition-colors">
                                                    {order.order_code}
                                                </div>
                                                <div>
                                                    <p className="text-xs text-brand-gray uppercase font-bold">{new Date(order.created_at).toLocaleDateString()}</p>
                                                    <div className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                                                        <FaCircle size={6} /> {order.status === 'COMPLETED' ? 'ENTREGADO' : order.status === 'PENDING' ? 'PENDIENTE' : order.status === 'CONFIRMED' ? 'CONFIRMADO' : 'CANCELADO'}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Detalles Económicos */}
                                            <div className="flex justify-between items-center w-full md:w-auto gap-8">
                                                <div className="text-left md:text-right">
                                                    <p className="text-xs text-brand-gray uppercase font-bold">Total</p>
                                                    <p className="font-display font-bold text-xl text-white group-hover:text-brand-orange transition-colors">${Number(order.total_amount).toFixed(2)}</p>
                                                </div>
                                                <FaChevronRight className="text-brand-gray group-hover:text-brand-orange transition-colors" />
                                            </div>
                                        </div>
                                        
                                        {/* Resumen de Items (Opcional: podrías expandir esto) */}
                                        <div className="mt-4 pt-4 border-t border-brand-brown-light/10 text-sm text-brand-gray flex justify-between items-center">
                                            <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-xs"/> {order.delivery_method === 'DELIVERY' ? 'Envío a Domicilio' : 'Retiro en Tienda'}</p>
                                            <span className="text-xs font-bold text-brand-orange opacity-0 group-hover:opacity-100 transition-opacity">Ver Detalle completo →</span>
                                        </div>
                                    </div>
                                ))}

                                {/* CONTROLES DE PAGINACIÓN */}
                                {orders.length > 5 && (
                                    <div className="flex justify-center items-center gap-4 py-4 pt-6">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); prev(); }} 
                                            disabled={currentPage === 1}
                                            className={`p-2 rounded-full border border-brand-brown-light/20 transition-all ${currentPage === 1 ? 'text-brand-gray/30 cursor-not-allowed' : 'text-brand-orange hover:bg-brand-brown-dark'}`}
                                        >
                                            <FaChevronLeft />
                                        </button>
                                        <span className="text-sm font-bold text-brand-gray">
                                            Página {currentPage} de {maxPage}
                                        </span>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); next(); }} 
                                            disabled={currentPage === maxPage}
                                            className={`p-2 rounded-full border border-brand-brown-light/20 transition-all ${currentPage === maxPage ? 'text-brand-gray/30 cursor-not-allowed' : 'text-brand-orange hover:bg-brand-brown-dark'}`}
                                        >
                                            <FaChevronRight />
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* CONTENIDO: MIS DATOS */}
                {activeTab === 'data' && (
                    <div className="bg-brand-brown p-6 md:p-8 rounded-2xl border border-brand-brown-light/20 shadow-xl animate-fadeIn">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-brand-orange">
                            <FaIdCard /> Actualizar Información
                        </h2>
                        <form onSubmit={handleUpdateProfile} className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-brand-gray uppercase ml-1">Nombre Completo</label>
                                <input value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange mt-1 transition-colors" />
                            </div>
                                <div>
                                    <label className="text-xs font-bold text-brand-gray uppercase ml-1">Cédula</label>
                                    <div className="flex gap-2 mt-1">
                                        <div className="w-1/3 relative">
                                            <select 
                                                value={ciPrefix} 
                                                onChange={(e) => setCiPrefix(e.target.value)}
                                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange appearance-none cursor-pointer text-center font-bold"
                                            >
                                                <option value="V" className="bg-brand-brown text-white">V</option>
                                                <option value="E" className="bg-brand-brown text-white">E</option>
                                                <option value="J" className="bg-brand-brown text-white">J</option>
                                            </select>
                                            <span className="absolute right-3 top-5 pointer-events-none text-brand-gray text-xs">▼</span>
                                        </div>
                                        <div className="w-2/3 relative">
                                            <input 
                                                type="text" required placeholder="Solo números"
                                                value={ciNumber}
                                                onChange={(e) => setCiNumber(e.target.value.replace(/\D/g, ''))}
                                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-brand-gray uppercase ml-1">Teléfono</label>
                                    <input 
                                        type="text" required placeholder="Solo números"
                                        value={formData.phone} 
                                        onChange={(e) => setFormData({...formData, phone: e.target.value.replace(/\D/g, '')})} 
                                        className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange mt-1 font-mono" 
                                    />
                                </div>
                            <div>
                                <label className="text-xs font-bold text-brand-gray uppercase ml-1">Dirección Predeterminada</label>
                                <textarea value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange mt-1 h-28" />
                            </div>
                            <button type="submit" className="w-full md:w-auto bg-brand-orange hover:bg-orange-600 text-white py-3 px-8 rounded-xl font-bold shadow-lg transition-all transform hover:scale-105">
                                Guardar Cambios
                            </button>
                        </form>                        
                        {/* SECCIÓN SEGURIDAD */}
                        <ChangePasswordForm email={user?.email} />                    </div>
                )}
            </div>
        </div>
    );
};
