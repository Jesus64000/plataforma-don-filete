import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext'; // Añadido
import { FaWhatsapp, FaStore, FaMotorcycle, FaArrowLeft, FaSpinner, FaCheck, FaUser, FaPhone } from 'react-icons/fa';
import { api } from '../../services/api'; // Conexión al Backend
import { formatUnitQuantity, getUnitLabel } from '../../utils/unitQuantity';

export const CheckoutPage = ({ onBack, onSuccess, config }) => {
    const { cartItems: cart, cartTotal, clearCart } = useCart();
    const { bcvRate, loading: currencyLoading } = useCurrency(); // Extraer bcvRate

    // Estados
    const [deliveryMethod, setDeliveryMethod] = useState('DELIVERY'); // 'DELIVERY' | 'PICKUP'
    const [isThirdParty, setIsThirdParty] = useState(false); // ¿Recibe otro?
    const [formData, setFormData] = useState({ 
        name: '', ci: '', phone: '', address: '',
        receiverName: '', receiverPhone: '' 
    });
    const [ciPrefix, setCiPrefix] = useState('V');
    const [ciNumber, setCiNumber] = useState('');
    const [loading, setLoading] = useState(false);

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

    // AUTO-RELLENADO INTELIGENTE 🧠
    useEffect(() => {
        const checkUserData = async () => {
            let userData = null;

            // 1. Intentar leer de localStorage
            const savedUser = localStorage.getItem('don_filete_user');
            if (savedUser) {
                userData = JSON.parse(savedUser);
            }

            // 2. Intentar obtener datos frescos de la API (Más confiable)
            try {
                const res = await api.get('/users/profile');
                userData = res.data; // Esto traerá { full_name, ci, phone, address }
                
                // Actualizamos localStorage ya que estamos aquí
                localStorage.setItem('don_filete_user', JSON.stringify(userData));
            } catch {
                // Si falla API, nos quedamos con lo de localStorage
            }

            // 3. Rellenar el formulario
            if (userData) {
                const parsed = parseCI(userData.ci || userData.identification_id || '');
                setCiPrefix(parsed.prefix);
                setCiNumber(parsed.number);
                setFormData(prev => ({
                    ...prev,
                    name: userData.full_name || userData.name || '', // Mapear full_name a name del input
                    phone: (userData.phone || '').replace(/\D/g, ''),
                    address: userData.address || '',
                    receiverName: '', receiverPhone: ''
                }));
            }
        };

        checkUserData();
    }, []);

    const handleChange = (e) => {
        let val = e.target.value;
        if (e.target.name === 'phone' || e.target.name === 'receiverPhone') {
            val = val.replace(/\D/g, ''); // Solo números
        }
        setFormData({ ...formData, [e.target.name]: val });
    };

    // --- EL CEREBRO DE LA OPERACIÓN ---
    const handlePlaceOrder = async () => {
        // e.preventDefault(); -> Ya no es submit de form directo
        
        const combinedCI = ciNumber ? `${ciPrefix}-${ciNumber}` : '';

        // 1. Validaciones
        if (!formData.name || !combinedCI || !formData.phone) {
            alert("Por favor completa tus datos personales"); return;
        }
        if (deliveryMethod === 'DELIVERY' && !formData.address) {
            alert("Por favor indica la dirección de entrega"); return;
        }
        if (isThirdParty && (!formData.receiverName || !formData.receiverPhone)) {
             alert("Por favor completa los datos de quien recibe"); return;
        }

        setLoading(true);

        try {
            // 2. Preparar Datos para la Base de Datos
            const orderCode = `ORD-${Date.now().toString().slice(-6)}`; // Generar código único

            // Decidir quién recibe
            const finalReceiverName = isThirdParty ? formData.receiverName : formData.name;
            const finalReceiverPhone = isThirdParty ? formData.receiverPhone : formData.phone;

            const payload = {
                order_code: orderCode,
                total_amount: cartTotal,
                delivery_method: deliveryMethod,
                receiver_name: finalReceiverName,
                receiver_ci: combinedCI, // Usamos la CI del comprador siempre por ahora
                receiver_phone: finalReceiverPhone,
                delivery_address: deliveryMethod === 'DELIVERY' ? formData.address : 'Retiro en Tienda',
                items: cart.map(item => ({
                    id: item.id,
                    quantity: item.quantity,
                    price: item.price // Precio snapshot
                }))
            };

            // 3. ENVIAR A MYSQL 💾
            await api.post('/orders', payload);

            // 4. PREPARAR WHATSAPP 📱
            const totalBs = bcvRate ? (cartTotal * bcvRate).toFixed(2) : 'N/A';
            const message = `Hola Don Filete! 🥩\nAcabo de realizar el pedido *${orderCode}*.\n\n👤 Cliente: ${formData.name}\n📦 Recibe: ${finalReceiverName}\n💰 Total: $${cartTotal.toFixed(2)} (Ref. Bs. ${totalBs})\n🛵 Entrega: ${deliveryMethod}\n\nQuedo atento para coordinar el pago.`;
            const waNumber = config?.whatsapp_number || '584121673807';
            const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
            
            // 5. Guardar estado pendiente para mostrar "pedido recibido" al volver de WhatsApp
            const orderData = {
                name: formData.name,
                total: cartTotal.toFixed(2),
                totalBs,
                orderCode,
                waUrl,
            };

            try {
                sessionStorage.setItem('don_filete_last_order', JSON.stringify(orderData));
                sessionStorage.setItem('don_filete_order_pending_success', '1');
            } catch {
                // Si falla storage, usamos el flujo anterior como respaldo
                onSuccess(orderData);
            }

            clearCart();
            window.location.assign(waUrl);

            setLoading(false);
            return;

        } catch (error) {
            console.error("Error al guardar pedido:", error);
            const errorMsg = error.response?.data?.error || error.response?.data?.message || "Revisa tu conexión.";
            alert(`Hubo un error al guardar tu pedido: ${errorMsg}`);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white font-sans pt-24 pb-12">
            <div className="container mx-auto px-4 md:px-6">
                
                <button onClick={onBack} className="flex items-center gap-2 text-brand-gray hover:text-white mb-8">
                    <FaArrowLeft /> Volver al Carrito
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    
                    {/* FORMULARIO */}
                    <div>
                        <h2 className="text-3xl font-display font-bold mb-6">Finalizar Compra</h2>
                        
                        <div className="space-y-6">
                            {/* Selector Delivery/Pickup */}
                            <div className="bg-brand-brown p-4 rounded-2xl border border-brand-brown-light/20">
                                <label className="text-xs font-bold text-brand-gray uppercase mb-3 block">Método de Entrega</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button type="button" onClick={() => setDeliveryMethod('DELIVERY')} className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${deliveryMethod === 'DELIVERY' ? 'border-brand-orange bg-brand-orange/10 text-brand-orange' : 'border-brand-brown-light/30 text-brand-gray'}`}>
                                        <FaMotorcycle size={24} /><span className="font-bold text-sm">Delivery</span>
                                    </button>
                                    <button type="button" onClick={() => setDeliveryMethod('PICKUP')} className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${deliveryMethod === 'PICKUP' ? 'border-brand-orange bg-brand-orange/10 text-brand-orange' : 'border-brand-brown-light/30 text-brand-gray'}`}>
                                        <FaStore size={24} /><span className="font-bold text-sm">Retiro</span>
                                    </button>
                                </div>
                            </div>

                            {/* Inputs Datos Comprador */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-brand-orange uppercase">Tus Datos</h3>
                                <input name="name" value={formData.name} onChange={handleChange} placeholder="Nombre Completo" className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange" required />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Cédula */}
                                    <div className="flex gap-2">
                                        <div className="w-1/3 relative">
                                            <select 
                                                value={ciPrefix} 
                                                onChange={(e) => setCiPrefix(e.target.value)}
                                                className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange appearance-none cursor-pointer text-center font-bold"
                                            >
                                                <option value="V" className="bg-brand-brown text-white">V</option>
                                                <option value="E" className="bg-brand-brown text-white">E</option>
                                                <option value="J" className="bg-brand-brown text-white">J</option>
                                            </select>
                                            <span className="absolute right-3 top-5 pointer-events-none text-brand-gray text-xs">▼</span>
                                        </div>
                                        <div className="w-2/3">
                                            <input 
                                                type="text" required placeholder="Cédula (Números)" 
                                                value={ciNumber}
                                                onChange={(e) => setCiNumber(e.target.value.replace(/\D/g, ''))}
                                                className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange font-mono" 
                                            />
                                        </div>
                                    </div>
                                    
                                    {/* Teléfono */}
                                    <input 
                                        name="phone" required placeholder="Teléfono"
                                        value={formData.phone} 
                                        onChange={handleChange} 
                                        className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange font-mono" 
                                    />
                                </div>
                            </div>

                            {/* ¿Quién Recibe? (Third Party) - Estilo Mejorado */}
                            <div className={`transition-all duration-300 rounded-2xl border ${isThirdParty ? 'bg-brand-brown p-6 border-brand-orange/30' : 'bg-transparent border-transparent p-0'}`}>
                                <label className="flex items-center gap-3 cursor-pointer group mb-2">
                                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${isThirdParty ? 'bg-brand-orange border-brand-orange' : 'border-brand-gray group-hover:border-brand-orange'}`}>
                                        {isThirdParty && <FaCheck className="text-white text-xs" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        checked={isThirdParty} 
                                        onChange={(e) => setIsThirdParty(e.target.checked)} 
                                        className="hidden"
                                    />
                                    <span className={`font-bold ${isThirdParty ? 'text-brand-orange' : 'text-brand-gray group-hover:text-white'} transition-colors`}>
                                        {deliveryMethod === 'DELIVERY' ? '¿Recibe otra persona?' : '¿Retira otra persona?'}
                                    </span>
                                </label>

                                {isThirdParty && (
                                    <div className="mt-4 grid gap-4 animate-fadeIn">
                                        <div className="space-y-1">
                                            <p className="text-xs text-brand-gray ml-1">{deliveryMethod === 'DELIVERY' ? 'Nombre del receptor' : 'Nombre de quien retira'}</p>
                                            <div className="flex items-center bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl px-4 focus-within:border-brand-orange transition-colors">
                                                <FaUser className="text-brand-gray mr-3" />
                                                <input 
                                                    name="receiverName" 
                                                    value={formData.receiverName} 
                                                    onChange={handleChange} 
                                                    placeholder="Ej: María Pérez" 
                                                    className="w-full bg-transparent py-3 text-white outline-none placeholder-brand-gray/50" 
                                                />
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-1">
                                            <p className="text-xs text-brand-gray ml-1">Teléfono de contacto</p>
                                            <div className="flex items-center bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl px-4 focus-within:border-brand-orange transition-colors">
                                                <FaPhone className="text-brand-gray mr-3" />
                                                <input 
                                                    name="receiverPhone" 
                                                    value={formData.receiverPhone} 
                                                    onChange={handleChange} 
                                                    placeholder="Ej: 0412-1234567" 
                                                    className="w-full bg-transparent py-3 text-white outline-none placeholder-brand-gray/50" 
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {deliveryMethod === 'DELIVERY' && (
                                <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Dirección exacta..." className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange h-24" required></textarea>
                            )}
                        </div>
                    </div>

                    {/* RESUMEN LATERAL */}
                    <div className="bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 h-fit sticky top-24">
                        <h3 className="font-bold text-xl mb-6">Resumen del Pedido</h3>
                        <div className="space-y-4 mb-6 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                            {cart.map(item => (
                                <div key={item.id} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-brand-brown-dark px-2 h-6 flex items-center justify-center rounded-full text-xs font-bold text-brand-gray">
                                            {formatUnitQuantity(item.quantity, item.unit_type || item.unit)} {getUnitLabel(item.unit_type || item.unit)}
                                        </span>
                                        <span className="text-gray-300">{item.name}</span>
                                    </div>
                                    <span className="font-bold text-white">${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="border-t border-brand-brown-light/20 pt-4 flex flex-col gap-2 mb-8">
                            <div className="flex justify-between text-xl font-bold text-white">
                                <span>Total a Pagar</span>
                                <span className="text-brand-orange text-2xl">${cartTotal.toFixed(2)}</span>
                            </div>
                            
                            {/* Mostrar equivalente en Bs */}
                            <div className="flex justify-between text-sm font-bold bg-brand-brown-dark p-3 rounded-xl border border-brand-orange/20 shadow-inner">
                                <span className="text-brand-gray flex items-center gap-2">
                                    🇻🇪 Equivalente en Bs:
                                </span>
                                <span className="text-green-400">
                                    {!currencyLoading && bcvRate ? `Bs. ${(cartTotal * bcvRate).toFixed(2)}` : 'Calculando...'}
                                </span>
                            </div>
                            
                            {!currencyLoading && bcvRate && (
                                <p className="text-[10px] text-right text-brand-gray mt-1">Tasa referencial BCV: Bs. {bcvRate}</p>
                            )}
                        </div>

                         {/* Botón Acción (MOVIDO AQUI) */}
                         <button onClick={handlePlaceOrder} disabled={loading} className={`w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-green-500/20 flex items-center justify-center gap-3 transition-all ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105'}`}>
                            {loading ? <><FaSpinner className="animate-spin" /> Procesando...</> : <><FaWhatsapp size={24} /> Confirmar Pedido</>}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
