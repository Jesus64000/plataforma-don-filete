import React, { createContext, useContext, useState, useEffect } from 'react';
import { clampQuantityByUnit, getUnitStep, normalizeUnitType } from '../utils/unitQuantity';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    // 1. Cargar carrito del LocalStorage al iniciar (para no perder datos si recarga)
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('don_filete_cart');
        if (!savedCart) return [];

        try {
            const parsed = JSON.parse(savedCart);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.warn('Carrito invalido en localStorage, se reinicia.');
            localStorage.removeItem('don_filete_cart');
            return [];
        }
    });

    const [isCartOpen, setIsCartOpen] = useState(false);

    // 2. Guardar en LocalStorage cada vez que cambie algo
    useEffect(() => {
        localStorage.setItem('don_filete_cart', JSON.stringify(cartItems));
    }, [cartItems]);

    // 3. Función: Agregar al Carrito
    const addToCart = (product, quantity = 1) => {
        if (!product || !product.id) {
            console.error("Intento de agregar producto inválido al carrito", product);
            return;
        }

        const unitType = normalizeUnitType(product.unit_type || product.unit);

        setCartItems(prev => {
            const existing = prev.find(item => item.id === product.id);
            const normalizedQuantity = clampQuantityByUnit(quantity, unitType);
            if (existing) {
                // Si ya existe, sumamos la cantidad solicitada
                return prev.map(item => 
                    item.id === product.id
                        ? {
                            ...item,
                            unit_type: normalizeUnitType(item.unit_type || item.unit),
                            quantity: clampQuantityByUnit(item.quantity + normalizedQuantity, item.unit_type || item.unit)
                        }
                        : item
                );
            }
            // Si es nuevo, lo agregamos con la cantidad solicitada
            return [...prev, { ...product, unit_type: unitType, quantity: normalizedQuantity }];
        });
        setIsCartOpen(true); // Abrimos el drawer automáticamente
    };

    // 4. Función: Modificar Cantidad (+ / -)
    const updateQuantity = (id, delta) => {
        setCartItems(prev => prev.map(item => {
            if (item.id === id) {
                const unitType = normalizeUnitType(item.unit_type || item.unit);
                const step = getUnitStep(unitType);
                const nextQuantity = clampQuantityByUnit(item.quantity + (delta || step), unitType);
                return { ...item, unit_type: unitType, quantity: nextQuantity };
            }
            return item;
        }));
    };

    // 5. Función: Eliminar del Carrito
    const removeFromCart = (id) => {
        setCartItems(prev => prev.filter(item => item.id !== id));
    };

    // 6. Función: Limpiar Carrito
    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem('don_filete_cart');
    };

    // Cálculos automáticos
    const totalItems = cartItems.length;
    const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{ 
            cartItems, addToCart, removeFromCart, updateQuantity, clearCart,
            totalItems, cartTotal, isCartOpen, setIsCartOpen 
        }}>
            {children}
        </CartContext.Provider>
    );
};
