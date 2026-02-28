import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
    // 'USD' | 'VES'
    const [currency, setCurrency] = useState('USD');
    const [bcvRate, setBcvRate] = useState(36.0000); // Tasa por defecto
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Obtenemos la configuración pública para leer la tasa
        api.get('/config')
            .then(res => {
                if (res.data && res.data.bcv_rate) {
                    setBcvRate(parseFloat(res.data.bcv_rate));
                }
            })
            .catch(err => console.error("Error al obtener la tasa BCV:", err))
            .finally(() => setLoading(false));
    }, []);

    const toggleCurrency = () => {
        setCurrency(prev => prev === 'USD' ? 'VES' : 'USD');
    };

    const formatPrice = (priceUSD) => {
        const numPrice = parseFloat(priceUSD);
        if (isNaN(numPrice)) return '0.00';

        if (currency === 'USD') {
            return `$${numPrice.toFixed(2)}`;
        } else {
            return `Bs. ${(numPrice * bcvRate).toFixed(2)}`;
        }
    };

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency, toggleCurrency, bcvRate, formatPrice, loading }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => useContext(CurrencyContext);
