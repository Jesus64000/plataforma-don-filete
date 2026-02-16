import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { FaMapMarkerAlt, FaUser, FaPhone, FaTruck, FaStore } from 'react-icons/fa';
import { generateTicket } from '../../utils/pdfGenerator';

export const CheckoutPage = ({ onBack, onSuccess }) => { 
    const { cartItems, cartTotal } = useCart();
    
    // Estados del Formulario
    const [deliveryMethod, setDeliveryMethod] = useState('delivery'); // 'delivery' o 'pickup'
    const [isThirdParty, setIsThirdParty] = useState(false); // Switch ¿Recibe otro?

    // Datos del Usuario (Simulados o capturados)
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        receiverName: '',
        receiverPhone: ''
    });

    // Costo de envío fijo (Ejemplo)
    const shippingCost = deliveryMethod === 'delivery' ? 3.00 : 0;
    const finalTotal = cartTotal + shippingCost;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // MAGIA: Generar el Link de WhatsApp
    const handleWhatsAppRedirect = () => {
        // 1. Validaciones básicas
        if (!formData.name || !formData.phone) {
            alert("Por favor completa tu nombre y teléfono 🙏");
            return;
        }
        if (deliveryMethod === 'delivery' && !formData.address) {
            alert("Necesitamos tu dirección para el delivery 🛵");
            return;
        }

        // 2. Generar y Descargar PDF
        // Pasamos: (Datos del Form, Items del Carrito, Total Final)
        const orderData = { ...formData, deliveryMethod, isThirdParty };
        generateTicket(orderData, cartItems, finalTotal);

        // 3. Preparar Mensaje de WhatsApp
        const phone = "584121673807"; // Número real de Don Filete (según user prompt y OrdenSuccessPage)
        
        // Formato para WhatsApp
        let message = `Hola Don Filete! 🥩\n`;
        message += `Acabo de descargar mi ticket de compra.\n\n`;
        message += `*CLIENTE:* ${formData.name}\n`;
        message += `*PEDIDO:* ${cartItems.length} productos\n`;
        message += `*TOTAL:* $${finalTotal.toFixed(2)}\n\n`;
        message += `Quedo atento para el pago.`;

        // 4. Redirigir (Pequeño delay para asegurar que el PDF baje primero)
        setTimeout(() => {
            const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
            window.open(url, '_blank');

            // 5. ¡AQUÍ CAMBIAMOS DE PANTALLA! - Llamamos a onSuccess
            if (onSuccess) {
                onSuccess({
                    name: formData.name,
                    total: finalTotal.toFixed(2),
                    items: cartItems // Pasamos items por si se necesitan
                });
            }

        }, 1000);
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark pt-24 pb-12 px-4 text-brand-white font-sans">
            <div className="container mx-auto max-w-6xl">
                <div className="flex items-center gap-4 mb-8">
                    <button 
                         onClick={onBack}
                         className="text-gray-400 hover:text-white transition-colors"
                    >
                        ← Volver
                    </button>
                    <h1 className="text-3xl font-display font-bold flex items-center gap-3">
                        <span className="bg-brand-orange text-white w-10 h-10 rounded-full flex items-center justify-center text-lg">✓</span>
                        Finalizar Pedido
                    </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* COLUMNA IZQUIERDA: FORMULARIO */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* 1. Datos Personales */}
                        <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <span className="text-brand-orange">1.</span> Tus Datos
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="relative">
                                    <FaUser className="absolute top-4 left-4 text-gray-400" />
                                    <input 
                                        type="text" name="name" placeholder="Tu Nombre Completo" onChange={handleChange}
                                        className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white focus:border-brand-orange outline-none"
                                    />
                                </div>
                                <div className="relative">
                                    <FaPhone className="absolute top-4 left-4 text-gray-400" />
                                    <input 
                                        type="tel" name="phone" placeholder="Tu Teléfono" onChange={handleChange}
                                        className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white focus:border-brand-orange outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. Método de Entrega */}
                        <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <span className="text-brand-orange">2.</span> Método de Entrega
                            </h2>
                            
                            {/* Tabs Selector */}
                            <div className="flex bg-brand-brown-dark p-1 rounded-xl mb-6">
                                <button 
                                    onClick={() => setDeliveryMethod('delivery')}
                                    className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 font-bold transition-all ${
                                        deliveryMethod === 'delivery' ? 'bg-brand-orange text-white shadow-lg' : 'text-gray-400 hover:text-white'
                                    }`}
                                >
                                    <FaTruck /> Delivery
                                </button>
                                <button 
                                    onClick={() => setDeliveryMethod('pickup')}
                                    className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 font-bold transition-all ${
                                        deliveryMethod === 'pickup' ? 'bg-brand-orange text-white shadow-lg' : 'text-gray-400 hover:text-white'
                                    }`}
                                >
                                    <FaStore /> Retiro
                                </button>
                            </div>

                            {/* Dirección (Solo si es Delivery) */}
                            {deliveryMethod === 'delivery' && (
                                <div className="relative animate-fadeIn">
                                    <FaMapMarkerAlt className="absolute top-4 left-4 text-gray-400" />
                                    <input 
                                        type="text" name="address" placeholder="Dirección exacta (Calle, Casa, Referencia)" onChange={handleChange}
                                        className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white focus:border-brand-orange outline-none"
                                    />
                                </div>
                            )}

                            {/* Switch Terceros */}
                            <div className="mt-6 pt-6 border-t border-brand-brown-light/10">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-brand-orange/20 p-2 rounded-full text-brand-orange">
                                            <FaUser />
                                        </div>
                                        <div>
                                            <p className="font-bold">¿Recibe otra persona?</p>
                                            <p className="text-xs text-gray-400">Habilita si no estarás presente</p>
                                        </div>
                                    </div>
                                    {/* Toggle Switch */}
                                    <button 
                                        onClick={() => setIsThirdParty(!isThirdParty)}
                                        className={`w-12 h-6 rounded-full p-1 transition-colors ${isThirdParty ? 'bg-brand-orange' : 'bg-gray-600'}`}
                                    >
                                        <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${isThirdParty ? 'translate-x-6' : 'translate-x-0'}`} />
                                    </button>
                                </div>

                                {/* Campos de Tercero */}
                                {isThirdParty && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                                        <input 
                                            type="text" name="receiverName" placeholder="Nombre de quien recibe" onChange={handleChange}
                                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 px-4 text-white focus:border-brand-orange outline-none"
                                        />
                                        <input 
                                            type="tel" name="receiverPhone" placeholder="Teléfono de contacto" onChange={handleChange}
                                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 px-4 text-white focus:border-brand-orange outline-none"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA: RESUMEN */}
                    <div className="lg:col-span-1">
                        <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 sticky top-24">
                            <h2 className="text-xl font-bold mb-6">3. Resumen</h2>
                            
                            {/* Lista Mini */}
                            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2">
                                {cartItems.map(item => (
                                    <div key={item.id} className="flex justify-between items-center text-sm">
                                        <div className="flex items-center gap-3">
                                            <span className="bg-brand-orange text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">
                                                {item.quantity}
                                            </span>
                                            <span className="text-gray-300">{item.name}</span>
                                        </div>
                                        <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                                
                                <div className="border-t border-brand-brown-light/20 pt-4 mt-4 space-y-2">
                                    <div className="flex justify-between text-gray-400">
                                        <span>Subtotal</span>
                                        <span>${cartTotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-400">
                                        <span>Envío</span>
                                        <span>${shippingCost.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-xl font-bold text-white pt-2 border-t border-brand-brown-light/20">
                                        <span>Total</span>
                                        <span className="text-brand-orange">${finalTotal.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={handleWhatsAppRedirect}
                                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-xl shadow-green-900/20"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/>
                                </svg>
                                Completar Pedido en WhatsApp
                            </button>
                            
                            <p className="text-center text-xs text-gray-500 mt-4 px-4">
                                Al hacer clic, se descargará un Ticket PDF y se abrirá WhatsApp con los detalles de tu orden.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
