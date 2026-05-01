import React from 'react';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import { SERVER_URL } from '../../services/api';
import { FaTimes, FaTrash } from 'react-icons/fa';
import { formatUnitQuantity, getUnitLabel, getUnitStep } from '../../utils/unitQuantity';

export const CartDrawer = ({ onCheckout }) => {
    const { cartItems, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, cartTotal } = useCart();
    const { formatPrice } = useCurrency(); // Añadido

    if (!isCartOpen) return null;

    return (
        <div className='fixed inset-0 z-50 flex justify-end'>
            {/* Fondo oscuro transparente (Overlay) */}
            <div 
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={() => setIsCartOpen(false)}
            ></div>

            {/* Panel Lateral */}
            <div className='relative w-full max-w-md bg-brand-brown-dark h-full shadow-2xl flex flex-col border-l border-brand-brown-light/30'>
                
                {/* Header */}
                <div className='p-6 flex justify-between items-center border-b border-brand-brown-light/20 bg-brand-brown'>
                    <h2 className='text-white font-display text-2xl'>Tu Parrilla</h2>
                    <button onClick={() => setIsCartOpen(false)} className='text-gray-400 hover:text-white'>
                        <FaTimes size={24} />
                    </button>
                </div>

                {/* Lista de Productos */}
                <div className='flex-1 overflow-y-auto p-6 space-y-6'>
                    {cartItems.length === 0 ? (
                        <div className='text-center text-gray-500 mt-10'>
                            <p>Tu carrito esta vacio.</p>
                        </div>
                    ) : (
                        cartItems.map(item => (
                            <div key={`${item.id}-${item.quantity}`} className='flex gap-4 bg-brand-brown/50 p-3 rounded-xl border border-brand-brown-light/10 animate-fadeIn'>
                                {(() => {
                                    const unitType = item.unit_type || item.unit;
                                    return (
                                        <>
                                <img 
                                    src={item.image_url ? (item.image_url.startsWith('http') ? item.image_url : `${SERVER_URL}${item.image_url}`) : null} 
                                    alt={item.name} 
                                    className='w-20 h-20 object-cover rounded-lg bg-brand-brown-dark border border-brand-brown-light/20' 
                                />
                                
                                {/* Info */}
                                <div className='flex-1'>
                                    <h3 className='text-white font-bold text-sm'>{item.name}</h3>
                                    <p className='text-brand-orange font-display'>{formatPrice(item.price)}</p>
                                    
                                    {/* Controles (+ -) */}
                                    <div className='flex items-center gap-3 mt-2'>
                                        <button onClick={() => updateQuantity(item.id, -getUnitStep(unitType))} className='w-8 h-8 bg-brand-brown-light/50 rounded flex items-center justify-center text-white hover:bg-brand-orange transition-colors'>-</button>
                                        <span className='text-white font-bold min-w-[80px] px-2 text-center bg-brand-brown-dark rounded py-1 border border-brand-brown-light/20 text-sm'>
                                            {formatUnitQuantity(item.quantity, unitType)} {getUnitLabel(unitType)}
                                        </span>
                                        <button onClick={() => updateQuantity(item.id, getUnitStep(unitType))} className='w-8 h-8 bg-brand-brown-light/50 rounded flex items-center justify-center text-white hover:bg-brand-orange transition-colors'>+</button>
                                    </div>

                                </div>

                                {/* Eliminar */}
                                <button onClick={() => removeFromCart(item.id)} className='text-gray-500 hover:text-red-500 h-fit p-2 transition-colors'>
                                    <FaTrash />
                                </button>
                                        </>
                                    );
                                })()}
                            </div>
                        ))
                    )}
                </div>

                {/* Footer (Total y Botón) */}
                <div className='p-6 bg-brand-brown border-t border-brand-brown-light/20'>
                    <div className='flex justify-between items-center mb-4'>
                        <span className='text-gray-400'>Total Estimado</span>
                        <span className='text-2xl font-display text-brand-orange font-bold'>{formatPrice(cartTotal)}</span>
                    </div>

                    <button 
                        onClick={() => {
                            setIsCartOpen(false); // Cierra el drawer
                            onCheckout();         // Cambia la vista
                        }}
                        disabled={cartItems.length === 0}
                        className={`w-full py-4 rounded-xl font-bold transition-colors shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2
                            ${cartItems.length > 0
                                ? 'bg-brand-orange text-white hover:bg-orange-600 cursor-pointer' 
                                : 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-70'}
                        `}
                    >
                        FINALIZAR COMPRA 🥩
                    </button>
                </div>
            </div>
        </div>
    );
};

