import React, { createContext, useContext, useState, useEffect } from 'react';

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
    const addToCart = (product) => {
        if (!product || !product.id) {
            console.error("Intento de agregar producto inválido al carrito", product);
            return;
        }

        setCartItems(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                // Si ya existe, sumamos 1
                return prev.map(item => 
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            // Si es nuevo, lo agregamos con cantidad 1
            return [...prev, { ...product, quantity: 1 }];
        });
        setIsCartOpen(true); // Abrimos el drawer automáticamente
    };

    // 4. Función: Modificar Cantidad (+ / -)
    const updateQuantity = (id, delta) => {
        setCartItems(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(0.5, item.quantity + delta); // No bajar de 0.5
                return { ...item, quantity: parseFloat(newQty.toFixed(2)) };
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
