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
            className="fixed bottom-4 right-4 z-[60] flex items-center gap-3 rounded-full bg-green-500 px-4 py-3 text-white shadow-2xl shadow-green-500/30 transition-transform hover:scale-105 hover:bg-green-600"
        >
            <FaWhatsapp size={22} />
            <span className="hidden sm:inline font-bold text-sm">WhatsApp</span>
        </a>
    );
};
