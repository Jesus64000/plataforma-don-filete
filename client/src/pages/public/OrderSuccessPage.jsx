import React from 'react';
import { FaCheckCircle, FaWhatsapp, FaFilePdf, FaArrowRight } from 'react-icons/fa';

export const OrderSuccessPage = ({ onBackHome, lastOrder }) => {
    // Si por error entran sin orden, volver al inicio
    if (!lastOrder) return (
        <div className="min-h-screen bg-brand-brown-dark flex items-center justify-center text-white">
            <button onClick={onBackHome} className="text-brand-orange hover:underline">Volver al Inicio</button>
        </div>
    );

    const handleRetryWhatsApp = () => {
        const phone = "584121673807"; // Tu número
        const message = `Hola Don Filete! 🥩\nRetomo mi pedido: ${lastOrder.name}\nTotal: $${lastOrder.total}`;
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white font-sans flex flex-col items-center justify-center p-4 text-center">
            
            {/* Animación de Entrada */}
            <div className="bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl max-w-md w-full animate-fadeIn">
                
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FaCheckCircle className="text-green-500 text-4xl" />
                </div>

                <h1 className="text-3xl font-display font-bold mb-2">¡Pedido Recibido!</h1>
                <p className="text-brand-gray mb-8">
                    Gracias <span className="text-white font-bold">{lastOrder.name}</span>, hemos generado tu orden correctamente.
                </p>

                {/* Pasos a seguir */}
                <div className="bg-brand-brown-dark/50 rounded-xl p-4 mb-8 text-left space-y-4">
                    <div className="flex items-start gap-3">
                        <div className="bg-brand-orange/20 p-2 rounded-full text-brand-orange shrink-0">1</div>
                        <p className="text-sm text-gray-300">Se ha descargado tu <strong>Ticket PDF</strong>. Guárdalo como comprobante.</p>
                    </div>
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
            
            <p className="mt-8 text-xs text-brand-gray opacity-50">ID de transacción: {Date.now().toString().slice(-6)}</p>
        </div>
    );
};
