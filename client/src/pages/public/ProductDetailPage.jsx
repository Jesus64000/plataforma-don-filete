import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { SERVER_URL } from '../../services/api';
import { FaArrowLeft, FaPlus, FaMinus, FaShoppingCart, FaHeart } from 'react-icons/fa';
import { clampQuantityByUnit, formatUnitQuantity, getUnitLabel, getUnitStep } from '../../utils/unitQuantity';

export const ProductDetailPage = ({ product, onBack }) => {
    const { addToCart } = useCart();
    const [quantity, setQuantity] = useState(1);
    const step = getUnitStep(product.unit_type);
    const unitLabel = getUnitLabel(product.unit_type);

    const handleAddToCart = () => {
        addToCart(product, quantity);
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white font-sans pt-24 pb-12">
            
            {/* Breadcrumb / Volver */}
            <div className="container mx-auto px-4 md:px-6 mb-8">
                <button onClick={onBack} className="flex items-center gap-2 text-brand-gray hover:text-brand-orange transition-colors text-sm font-bold uppercase tracking-wider">
                    <FaArrowLeft /> Volver al Catálogo
                </button>
            </div>

            <div className="container mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                
                {/* 1. COLUMNA IZQUIERDA: IMAGEN GIGANTE */}
                <div className="space-y-4">
                    <div className="aspect-square bg-brand-brown rounded-3xl overflow-hidden border border-brand-brown-light/20 shadow-2xl relative group">
                        <span className="absolute top-6 left-6 bg-brand-orange text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider z-10 shadow-lg">
                            Premium
                        </span>
                        <img 
                            src={product.image_url ? (product.image_url.startsWith('http') ? product.image_url : `${SERVER_URL}${product.image_url}`) : 'https://via.placeholder.com/600'} 
                            alt={product.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                    </div>
                    {/* Galería Miniaturas (Decorativa) */}
                    <div className="grid grid-cols-4 gap-4">
                        {[1,2,3].map((i) => (
                            <div key={i} className="aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-brand-orange cursor-pointer opacity-70 hover:opacity-100 transition-all">
                                <img 
                                    src={product.image_url ? (product.image_url.startsWith('http') ? product.image_url : `${SERVER_URL}${product.image_url}`) : 'https://via.placeholder.com/200'}
                                    className="w-full h-full object-cover" 
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. COLUMNA DERECHA: INFO Y COMPRA */}
                <div className="lg:pl-8 flex flex-col h-full justify-center">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <span className="text-brand-orange font-bold tracking-widest text-xs uppercase mb-2 block">Corte de Autor</span>
                            <h1 className="text-4xl md:text-5xl font-display font-bold mb-2 leading-tight">{product.name}</h1>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-display font-bold text-white">${product.price}</span>
                                <span className="text-brand-gray text-lg">/ {unitLabel}</span>
                            </div>
                        </div>
                        <button className="w-12 h-12 rounded-full bg-brand-brown border border-brand-brown-light/20 flex items-center justify-center text-brand-gray hover:text-brand-red hover:bg-brand-brown-light/30 transition-all">
                            <FaHeart size={20} />
                        </button>
                    </div>

                    {/* Descripción (Ahora tiene más protagonismo) */}
                    <p className="text-brand-gray text-lg leading-relaxed mb-8 border-b border-brand-brown-light/10 pb-8">
                        {product.description || "El rey de los cortes. Una pieza imponente que le confiere un sabor excepcional y una presentación espectacular. Ideal para asar a fuego lento y sorprender a todos en tu próxima reunión."}
                    </p>

                    {/* Selector de Cantidad y Botón */}
                    <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 flex flex-col md:flex-row items-center gap-6 mb-12">
                        {/* Contador */}
                        <div className="flex items-center bg-brand-brown-dark rounded-full px-4 py-2 border border-brand-brown-light/30 w-full md:w-auto justify-between">
                            <button onClick={() => setQuantity(prev => clampQuantityByUnit(prev - step, product.unit_type))} className="w-10 h-10 flex items-center justify-center text-brand-gray hover:text-white transition-colors"><FaMinus size={14}/></button>
                            <span className="w-12 text-center font-bold text-xl text-white">{formatUnitQuantity(quantity, product.unit_type)}</span>
                            <button onClick={() => setQuantity(prev => clampQuantityByUnit(prev + step, product.unit_type))} className="w-10 h-10 flex items-center justify-center text-brand-gray hover:text-white transition-colors"><FaPlus size={14}/></button>
                        </div>
                        
                        {/* Botón CTA */}
                        <button 
                            onClick={handleAddToCart}
                            className="flex-1 w-full bg-brand-orange text-white py-4 rounded-full font-bold text-lg hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-3 hover:scale-105 active:scale-95"
                        >
                            <FaShoppingCart /> 
                            Agregar • ${(product.price * quantity).toFixed(2)}
                        </button>
                    </div>

                    {/* Sugerencias de Maridaje (Venta Cruzada) */}
                    <div>
                        <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2">
                            <span className="text-brand-orange">🍷</span> Completa tu Parrilla
                        </h3>
                        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                            {/* Card Maridaje 1 */}
                            <div className="min-w-[220px] bg-brand-brown p-3 rounded-xl border border-brand-brown-light/10 flex items-center gap-3 hover:bg-brand-brown-light/20 cursor-pointer transition-colors group">
                                <div className="w-14 h-14 bg-gray-700 rounded-lg overflow-hidden">
                                    <img src="https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=2070&auto=format&fit=crop" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm leading-tight text-white">Vino Tinto Rsva.</p>
                                    <p className="text-brand-orange text-xs font-bold">$12.50</p>
                                </div>
                                <button className="ml-auto w-8 h-8 rounded-full bg-brand-brown-dark flex items-center justify-center text-white text-xs border border-brand-gray/20 hover:border-brand-orange hover:bg-brand-orange transition-colors">+</button>
                            </div>
                            
                            {/* Card Maridaje 2 */}
                            <div className="min-w-[220px] bg-brand-brown p-3 rounded-xl border border-brand-brown-light/10 flex items-center gap-3 hover:bg-brand-brown-light/20 cursor-pointer transition-colors group">
                                <div className="w-14 h-14 bg-gray-700 rounded-lg overflow-hidden">
                                    <img src="https://images.unsplash.com/photo-1625937751876-4515cd8e7c4e?q=80&w=2000&auto=format&fit=crop" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm leading-tight text-white">Sal Ahumada</p>
                                    <p className="text-brand-orange text-xs font-bold">$4.00</p>
                                </div>
                                <button className="ml-auto w-8 h-8 rounded-full bg-brand-brown-dark flex items-center justify-center text-white text-xs border border-brand-gray/20 hover:border-brand-orange hover:bg-brand-orange transition-colors">+</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
