// client/src/components/client/ProductCard.jsx
import React from 'react';
import { FaShoppingCart } from 'react-icons/fa';

export const ProductCard = ({ product, onAdd }) => {
    // Badges según tus reglas
    const isNew = product.stock_status === 'AVAILABLE'; // O lógica personalizada
    
    return (
        <div className="bg-brand-brown rounded-2xl overflow-hidden hover:translate-y-[-5px] transition-all duration-300 shadow-xl group border border-brand-brown-light/30">
            {/* Imagen + Badges */}
            <div className="relative h-48 overflow-hidden">
                <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {/* Badge de Oferta/Nuevo (Estilo pastilla naranja) */}
                <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-brand-orange text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                        {product.category_id === 1 ? 'RES PREMIUM' : 'OFERTA'}
                    </span>
                </div>
            </div>

            {/* Contenido */}
            <div className="p-5">
                <h3 className="text-brand-white font-sans font-bold text-lg mb-1 leading-tight">
                    {product.name}
                </h3>
                <p className="text-brand-gray text-xs mb-4 line-clamp-2">
                    {product.description || "Corte grueso marmoleado + 500g"}
                </p>

                <div className="flex items-center justify-between mt-auto">
                    <div className="flex flex-col">
                        <span className="text-brand-gray text-xs line-through decoration-brand-orange/50">
                            ${(product.price * 1.2).toFixed(2)}
                        </span>
                        <span className="text-brand-orange font-display font-bold text-xl">
                            ${product.price}
                        </span>
                    </div>

                    {/* Botón Circular Blanco (Icono Negro) */}
                    <button 
                        onClick={onAdd}
                        className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-brand-brown-dark hover:bg-brand-orange hover:text-white transition-colors shadow-lg shadow-black/20"
                    >
                        <FaShoppingCart size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};