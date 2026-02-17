// client/src/components/client/ProductCard.jsx
import React from 'react';
import { useCart } from '../../context/CartContext';
import { FaCartPlus, FaBan } from 'react-icons/fa'; // Icono de prohibido

export const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    
    // Verificamos si está agotado
    const isOutOfStock = product.stock_status === 'OUT_OF_STOCK';

    return (
        <div className={`bg-brand-brown rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-2xl flex flex-col h-full relative overflow-hidden ${isOutOfStock ? 'border-red-500/30 opacity-80' : 'border-brand-brown-light/20 hover:border-brand-orange'}`}>
            
            {/* OVERLAY DE AGOTADO (Capa gris encima si no hay stock) */}
            {isOutOfStock && (
                <div className="absolute inset-0 bg-brand-brown-dark/60 z-10 flex items-center justify-center backdrop-blur-[2px]">
                    <span className="bg-red-600 text-white px-4 py-2 rounded-full font-bold uppercase tracking-widest text-sm shadow-xl transform -rotate-12 border-2 border-white/20">
                        Agotado
                    </span>
                </div>
            )}

            {/* Imagen */}
            <div className="aspect-square relative bg-gray-800">
                <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className={`w-full h-full object-cover transition-transform duration-500 ${isOutOfStock ? 'grayscale' : 'hover:scale-110'}`} 
                />
            </div>

            {/* Info */}
            <div className="p-4 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-white text-lg leading-tight line-clamp-2">{product.name}</h3>
                </div>
                <p className="text-brand-gray text-xs line-clamp-2 mb-4 flex-1">{product.description}</p>
                
                <div className="flex justify-between items-center mt-auto pt-4 border-t border-brand-brown-light/10">
                    <div>
                        <span className="text-xs text-brand-gray block uppercase">Precio / {product.unit_type}</span>
                        <span className={`text-xl font-display font-bold ${isOutOfStock ? 'text-gray-500 line-through' : 'text-brand-orange'}`}>
                            ${Number(product.price).toFixed(2)}
                        </span>
                    </div>

                    {/* Botón condicional */}
                    <button 
                        onClick={() => !isOutOfStock && addToCart(product)}
                        disabled={isOutOfStock}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-lg ${
                            isOutOfStock 
                            ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
                            : 'bg-brand-orange text-white hover:bg-white hover:text-brand-orange'
                        }`}
                    >
                        {isOutOfStock ? <FaBan /> : <FaCartPlus />}
                    </button>
                </div>
            </div>
        </div>
    );
};