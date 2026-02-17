import React, { useState, useEffect } from 'react';
import { getProducts, getCategories } from '../../services/api';
import { ProductCard } from '../../components/client/ProductCard';
import { useCart } from '../../context/CartContext';
import { FaFilter, FaChevronDown, FaThLarge, FaList, FaSearch } from 'react-icons/fa';

export const CatalogPage = ({ onProductClick, initialSearch = '', initialCategory = 0 }) => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const { addToCart } = useCart();
    
    // Estados de Filtros
    const [priceRange, setPriceRange] = useState(2000); // Rango máximo inicial
    const [selectedCategory, setSelectedCategory] = useState(initialCategory); 
    const [searchTerm, setSearchTerm] = useState(initialSearch); // Buscador interno

    // Actualizar categoría si cambia desde props O URL
    useEffect(() => {
        // 1. Prioridad: Props (Navegación interna)
        if (initialCategory !== 0) {
            setSelectedCategory(initialCategory);
        } else {
            // 2. Fallback: URL (Link directo)
            // Si initialCategory es 0, miramos si hay algo en la URL
            const params = new URLSearchParams(window.location.search);
            const urlCat = params.get('category');
            if (urlCat) setSelectedCategory(Number(urlCat));
        }
    }, [initialCategory]);

    // Cargar productos
    useEffect(() => {
        getProducts().then(setProducts).catch(console.error);
        getCategories().then(data => {
            // Asegurarnos de que data sea un array
            if(Array.isArray(data)) setCategories(data);
        }).catch(console.error);
    }, []);

    // Actualizar búsqueda si viene del Navbar
    useEffect(() => {
        setSearchTerm(initialSearch);
    }, [initialSearch]);

    // const categories = ['Todo', 'Res', 'Cerdo', 'Pollo', 'Charcutería', 'Combos']; // ELIMINADO

    // --- LÓGICA DE FILTRADO (EL CEREBRO) ---
    const filteredProducts = products.filter(product => {
        // 1. Filtro por Categoría
        // Usamos comparación laxa (==) para manejar string/number
        const matchCategory = selectedCategory == 0 || product.category_id == selectedCategory;

        // 2. Filtro por Precio
        const matchPrice = parseFloat(product.price) <= priceRange;

        // 3. Filtro por Búsqueda (Nombre)
        const matchSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());

        return matchCategory && matchPrice && matchSearch;
    });

    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white pt-20 pb-12 font-sans">
            
            {/* HEADER DEL CATÁLOGO */}
            <div className="bg-brand-brown border-b border-brand-brown-light/20 py-8">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <h1 className="text-3xl font-display font-bold">Catálogo Premium</h1>
                        
                        {/* Buscador Móvil (Solo visible en pantallas pequeñas) */}
                        <div className="md:hidden w-full relative">
                            <input 
                                type="text" 
                                placeholder="Buscar..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-brand-brown-light/30 rounded-full py-2 pl-10 text-white border border-brand-brown-light/20"
                            />
                            <FaSearch className="absolute top-3 left-3 text-brand-gray" />
                        </div>

                        {/* Dropdown de Categorías (Reemplazando botones horizontales) */}
                        <div className="relative w-full md:w-64">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(Number(e.target.value))}
                                className="w-full appearance-none bg-brand-brown-dark border border-brand-brown-light/30 text-white py-3 px-4 pr-10 rounded-lg outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all cursor-pointer font-medium shadow-sm hover:border-brand-orange/50"
                            >
                                <option value={0} className="bg-brand-brown">Todas las Categorías</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id} className="bg-brand-brown">{cat.name}</option>
                                ))}
                            </select>
                            <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray pointer-events-none" size={12} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-6 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* SIDEBAR DE FILTROS */}
                <aside className="hidden lg:block space-y-8 pr-4">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold flex items-center gap-2">
                            <FaFilter className="text-brand-orange" size={16} /> Filtros
                        </h3>
                        <button 
                            onClick={() => {setPriceRange(2000); setSelectedCategory('Todo'); setSearchTerm('');}} 
                            className="text-xs text-brand-orange hover:underline"
                        >
                            Limpiar
                        </button>
                    </div>

                    {/* Rango de Precio */}
                    <div>
                        <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-brand-gray">Precio Máximo</h4>
                        <input 
                            type="range" 
                            min="0" max="100" // Ajustado a precios reales de carne (0 a 100$)
                            value={priceRange} 
                            onChange={(e) => setPriceRange(e.target.value)}
                            className="w-full h-2 bg-brand-brown-light rounded-lg appearance-none cursor-pointer accent-brand-orange"
                        />
                        <div className="flex justify-between text-xs text-brand-gray mt-2">
                            <span>$0</span>
                            <span className="text-white font-bold">${priceRange}</span>
                        </div>
                    </div>
                </aside>

                {/* GRILLA DE PRODUCTOS */}
                <div className="lg:col-span-3">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-brand-brown-light/10">
                        <p className="text-brand-gray text-sm">Mostrando <span className="text-white font-bold">{filteredProducts.length}</span> cortes</p>
                    </div>

                    {filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredProducts.map(product => (
                                <div key={product.id} onClick={() => onProductClick(product)} className="cursor-pointer transition-transform hover:scale-[1.02]">
                                    <ProductCard 
                                        product={product} 
                                        onAdd={(e) => {
                                            if (e) e.stopPropagation(); 
                                            addToCart(product);
                                        }} 
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-brand-brown-light/10 rounded-2xl border border-dashed border-brand-brown-light/30">
                            <p className="text-brand-gray text-lg">No encontramos cortes con esos filtros 🥩</p>
                            <button 
                                onClick={() => {setPriceRange(2000); setSelectedCategory('Todo'); setSearchTerm('');}}
                                className="mt-4 text-brand-orange font-bold hover:underline"
                            >
                                Ver todos los productos
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
