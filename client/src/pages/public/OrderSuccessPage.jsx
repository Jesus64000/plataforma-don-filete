import React, { useState } from 'react';
import { FaCheckCircle, FaWhatsapp, FaFilePdf, FaArrowRight } from 'react-icons/fa';
import { SERVER_URL } from '../../services/api';
import logoFallback from '../../assets/LOGO_DON_FILETE.png';

export const OrderSuccessPage = ({ onBackHome, lastOrder, config }) => {
    // 1. Hooks siempre al inicio
    const [transactionId] = useState(() => Date.now().toString().slice(-6));

    // Si por error entran sin orden, volver al inicio
    if (!lastOrder) return (
        <div className="min-h-screen bg-brand-brown-dark flex items-center justify-center text-white">
            <button onClick={onBackHome} className="text-brand-orange hover:underline">Volver al Inicio</button>
        </div>
    );

    const handleRetryWhatsApp = () => {
        if (lastOrder?.waUrl) {
            window.location.href = lastOrder.waUrl;
            return;
        }

        const phone = config?.whatsapp_number || "584121673807";
        const message = `Hola Don Filete! 🥩\nRetomo mi pedido: ${lastOrder.name}\nTotal: $${lastOrder.total}`;
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        window.location.href = url;
    };

    // Construir URL del Logo Dinámico
    const storeLogo = config?.logo_url 
        ? (config.logo_url.startsWith('http') ? config.logo_url : `${SERVER_URL}${config.logo_url}`)
        : logoFallback;

    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white font-sans flex flex-col items-center justify-center p-4 text-center">
            
            {/* Animación de Entrada */}
            <div className="bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl max-w-md w-full animate-fadeIn relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-orange via-yellow-500 to-brand-orange"></div>
                
                <div className="flex flex-col items-center mb-6">
                    <img src={storeLogo} alt="Don Filete" className="h-20 w-auto object-contain mb-4" />
                    <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center border-2 border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.3)] animate-pulse">
                        <FaCheckCircle className="text-green-500 text-3xl" />
                    </div>
                </div>

                <h1 className="text-3xl font-display font-bold mb-2">¡Pedido Recibido!</h1>
                <p className="text-brand-gray mb-8">
                    Gracias <span className="text-white font-bold">{lastOrder.name}</span>, hemos generado tu orden correctamente.
                </p>

                {/* Pasos a seguir */}
                <div className="bg-brand-brown-dark/50 rounded-xl p-4 mb-8 text-left space-y-4">
                    <div className="flex items-start gap-3">
                        <div className="bg-green-500/20 p-2 rounded-full text-green-500 shrink-0">2</div>
                        <p className="text-sm text-gray-300">Debes enviar el mensaje de <strong>WhatsApp</strong> para coordinar el pago y la entrega.</p>
                    </div>
                </div>

                {/* Botones de Acción */}
                <div className="space-y-3">
                    <button 
                        onClick={handleRetryWhatsApp}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                        <FaWhatsapp size={20} /> Abrir WhatsApp de nuevo
                    </button>
                    
                    {/* Botón secundario por si falló el PDF (Opcional: requeriría lógica extra, por ahora solo visual) */}
                    
                    <button 
                        onClick={onBackHome}
                        className="w-full bg-transparent border border-brand-brown-light/30 text-brand-gray hover:text-white hover:border-brand-orange py-3 rounded-xl font-bold transition-colors mt-4"
                    >
                        Volver al Catálogo
                    </button>
                </div>
            </div>
            
            <p className="mt-8 text-xs text-brand-gray opacity-50">ID de transacción: {transactionId}</p>
        </div>
    );
};
