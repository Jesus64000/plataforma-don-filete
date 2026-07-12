import React from 'react';
import { useCart } from '../../context/CartContext';
import { SERVER_URL } from '../../services/api';
import { useCurrency } from '../../context/CurrencyContext'; // Añadido
import { FaCartPlus, FaBan, FaEye, FaStopwatch, FaStar } from 'react-icons/fa';
import { getUnitLabel } from '../../utils/unitQuantity';

export const ProductCard = ({ product, onQuickView, onProductClick }) => { // onProductClick añadido
    const { addToCart } = useCart();
    const { formatPrice } = useCurrency(); // Añadido
    
    // Lógica Simple: Solo miramos si está marcado como AGOTADO
    const isOutOfStock = product.stock_status === 'OUT_OF_STOCK';

    // Lógica de Etiquetas (Badges)
    const isNew = (new Date() - new Date(product.created_at)) / (1000 * 3600 * 24) < 7; // Menos de 7 días
    const isOnSale = product.compare_price && parseFloat(product.compare_price) > parseFloat(product.price);
    
    // Calcular porcentaje de descuento
    const discount = isOnSale ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100) : 0;

    return (
        <div className={`bg-brand-brown rounded-2xl border transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl flex flex-col h-full relative group overflow-hidden ${isOutOfStock ? 'border-red-500/30 opacity-75' : 'border-brand-brown-light/20 hover:border-brand-orange'}`}>
            
            {/* --- BADGES (Etiquetas) --- */}
            <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
                {isOutOfStock && <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">Agotado</span>}
                
                {!isOutOfStock && isNew && (
                    <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                        <FaStopwatch/> Nuevo
                    </span>
                )}

                {!isOutOfStock && product.is_featured === 1 && (
                    <span className="bg-yellow-400 text-brand-brown-dark text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                        <FaStar className="text-[9px]" /> TOP
                    </span>
                )}
            </div>
            
            {/* Etiqueta de Oferta (Derecha) */}
            {isOnSale && !isOutOfStock && (
                <div className="absolute top-2 right-2 z-10 bg-brand-orange text-white text-xs font-bold w-10 h-10 flex items-center justify-center rounded-full shadow-lg border-2 border-brand-brown-dark transform rotate-12">
                    -{discount}%
                </div>
            )}

            {/* --- IMAGEN CON VISTA RÁPIDA --- */}
            {/* Si existe onProductClick, navegar al detalle. Si no, usar QuickView. */}
            <div className="aspect-square relative bg-gray-800 overflow-hidden cursor-pointer" onClick={() => onProductClick ? onProductClick(product) : onQuickView(product)}>
                <img 
                    src={product.image_url ? (product.image_url.startsWith('http') ? product.image_url : `${SERVER_URL}${product.image_url}`) : null} 
                    alt={product.name} 
                    className={`w-full h-full object-cover transition-transform duration-700 ${isOutOfStock ? 'grayscale' : 'group-hover:scale-110'}`} 
                />
                
                {/* Botón Flotante Vista Rápida (Solo Desktop) */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <button 
                         onClick={(e) => { e.stopPropagation(); onQuickView(product); }} 
                         className="bg-white text-brand-brown-dark px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform hover:bg-brand-orange hover:text-white"
                    >
                        <FaEye /> Vista Rápida
                    </button>
                </div>
            </div>

            {/* --- INFO --- */}
            <div className="p-4 flex flex-col flex-1 cursor-pointer" onClick={() => onProductClick && onProductClick(product)}>
                <h3 className="font-bold text-white text-lg leading-tight line-clamp-1 mb-1" title={product.name}>{product.name}</h3>
                <p className="text-brand-gray text-xs line-clamp-2 mb-3">{product.description}</p>
                <p className="text-[10px] uppercase tracking-wider text-brand-gray mb-2">Venta por {getUnitLabel(product.unit_type)}</p>
                
                <div className="mt-auto pt-3 border-t border-brand-brown-light/10 flex justify-between items-center" onClick={(e) => e.stopPropagation()}>{/* Evitar click al añadir al carrito */}
                    <div>
                        {/* Precio Anterior Tachado */}
                        {isOnSale && <span className="text-xs text-gray-500 line-through block">{formatPrice(product.compare_price)}</span>}
                        
                        <div className="flex items-baseline gap-1">
                            <span className={`text-xl font-display font-bold ${isOnSale ? 'text-green-400' : 'text-brand-orange'}`}>
                                {formatPrice(product.price)}
                            </span>
                        </div>
                    </div>

                    <button 
                        onClick={() => !isOutOfStock && addToCart(product)}
                        disabled={isOutOfStock}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 ${
                            isOutOfStock ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-brand-orange text-white hover:bg-white hover:text-brand-orange'
                        }`}
                    >
                        {isOutOfStock ? <FaBan /> : <FaCartPlus />}
                    </button>
                </div>
            </div>
        </div>
    );
};