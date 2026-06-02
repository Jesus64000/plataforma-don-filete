import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { useConfig } from '../../context/ConfigContext';

export const WhatsAppButton = () => {
    const { config } = useConfig();
    const rawNumber = config?.whatsapp_number || '584121673807';
    const phoneNumber = String(rawNumber).replace(/\D/g, '');
    const message = 'Hola Don Filete, quiero hacer un pedido y necesito ayuda.';
    const waUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    return (
        <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir WhatsApp"
            className="fixed bottom-6 right-8 z-[60] group"
        >
            {/* Anillo de pulso exterior */}
            <span className="absolute inset-0 rounded-full bg-green-400 opacity-30 animate-ping" />
            {/* Círculo principal */}
            <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-green-500 text-white shadow-2xl shadow-green-500/40 transition-transform duration-200 group-hover:scale-110 group-hover:bg-green-600">
                <FaWhatsapp size={28} />
            </span>
        </a>
    );
};
