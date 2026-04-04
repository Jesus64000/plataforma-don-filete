import React, { useState, useEffect } from 'react';
import { api, SERVER_URL } from '../../services/api';
import { useLocation } from 'react-router-dom';
import { ProductCard } from '../../components/client/ProductCard';
import { FaSortAmountDown, FaTimes, FaFilter, FaChevronLeft, FaChevronRight, FaCartPlus, FaInfoCircle, FaExchangeAlt } from 'react-icons/fa'; // AÑADIDO FaExchangeAlt
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext'; // Añadido
import { usePagination } from '../../hooks/usePagination'; 

export const CatalogPage = ({ initialSearch = '', initialCategory = 'ALL', onProductClick }) => { // RECIBIMOS onProductClick
    const { addToCart } = useCart();
    const { currency, setCurrency, formatPrice, bcvRate } = useCurrency(); // Añadido para resolver los lints de variables no definidas
    // Estados
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filtros
    // Usamos initialSearch directamente si viene del padre, pero necesitamos estado local para categorías y orden
    // CORRECCIÓN: Si initialCategory es 0 (que viene de App.jsx por defecto), lo convertimos a 'ALL'
    const [selectedCategory, setSelectedCategory] = useState((!initialCategory || initialCategory === 0) ? 'ALL' : initialCategory);
    const [sortBy, setSortBy] = useState('newest'); 
    
    // Modal
    const [quickViewProduct, setQuickViewProduct] = useState(null);
    const location = useLocation();

    // Actualizar filtros desde props (Buscador Global y Categorías)
    useEffect(() => {
        // Al recibir una nueva búsqueda o categoría desde fuera, actualizamos
        if (initialCategory !== undefined) {
             // Forzar la actualización inmediata si cambia la prop, incluso si es la primera carga
            setSelectedCategory((!initialCategory || initialCategory === 0) ? 'ALL' : initialCategory);
        }
    }, [initialCategory]);

    // Cargar Datos
    useEffect(() => {
        const fetchData = async () => {
             try {
                // Si ya tenemos productos cargados en memoria (ej. caché o contexto global si existiera), no bloquear
                // pero como es local, hacemos fetch.
                const [prodRes, catRes] = await Promise.all([
                    api.get('/products'),
                    api.get('/categories')
                ]);
                
                // IMPORTANTE: Asegurar que los datos son arrays antes de setear state para evitar crashes
                const loadedProducts = Array.isArray(prodRes.data) ? prodRes.data : [];
                setProducts(loadedProducts);
                setCategories(Array.isArray(catRes.data) ? catRes.data : []);
                
                // Leer URL param (?category=X) si existe y tiene prioridad sobre prop
                const params = new URLSearchParams(location.search);
                const catId = params.get('category');
                if (catId) {
                    setSelectedCategory(Number(catId));
                } else if (products.length === 0 && Array.isArray(prodRes.data)) {
                    // Force re-evaluation of filtering logic after products are loaded
                    // Esto es un truco para asegurar que el filtrado se ejecute con los nuevos datos
                }

            } catch (err) { console.error(err); } 
            finally { setLoading(false); }
        };
        fetchData();
    }, [location]); // Dependencia location para recargar si cambia la URL (navegación básica)

    // FILTRADO Y ORDENAMIENTO
    const filteredProducts = products.length === 0 ? [] : products
        .filter(p => {
            // Usamos initialSearch (que viene del Global Search) directamente aquí
            const term = initialSearch || ''; 
            
            // Lógica de Categoría:
            // 1. Si es 'ALL' o 0 (default de App.jsx), mostramos todo.
            // 2. Si es un número (ID), filtramos por ese ID.
            const isAllCategories = selectedCategory === 'ALL' || selectedCategory === 0;
            const matchCat = isAllCategories || p.category_id === Number(selectedCategory);
            
            const matchSearch = p.name.toLowerCase().includes(term.toLowerCase());
            return matchCat && matchSearch;
        })
        .sort((a, b) => {
            switch(sortBy) {
                case 'price-asc': return parseFloat(a.price) - parseFloat(b.price);
                case 'price-desc': return parseFloat(b.price) - parseFloat(a.price);
                case 'alpha': return a.name.localeCompare(b.name);
                case 'newest': return new Date(b.created_at) - new Date(a.created_at);
                default: return 0;
            }
        });

    // PAGINACIÓN
    const { currentData, next, prev, currentPage, maxPage, jump } = usePagination(filteredProducts, 12);
    const currentProducts = currentData();

    // Resetear a página 1 cuando cambian los filtros
    useEffect(() => {
        // Solo saltar si hay productos para mostrar (evitar salto innecesario en carga vacía inicial)
        if (filteredProducts.length > 0) jump(1);
    }, [initialSearch, selectedCategory, sortBy, filteredProducts.length]); // Añadir length como dependencia clave


    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white pt-24 pb-12 font-sans">
            <div className="container mx-auto px-4 md:px-6">
                
                <h1 className="text-3xl md:text-5xl font-display font-bold text-center mb-8 animate-fadeIn">Nuestros Cortes</h1>

                {/* --- BARRA DE HERRAMIENTAS (Simplificada) --- */}
                <div className="bg-brand-brown p-4 rounded-2xl border border-brand-brown-light/20 mb-8 flex flex-wrap gap-4 justify-between items-center sticky top-20 z-20 shadow-xl backdrop-blur-md bg-opacity-95">
                    
                    {/* Mensaje de Resultados (Feedback visual) */}
                    <div className="text-sm font-bold text-brand-orange">
                        {filteredProducts.length} {filteredProducts.length === 1 ? 'corte encontrado' : 'cortes encontrados'}
                        {initialSearch && <span className="text-brand-gray ml-2">(Filtrado por: "{initialSearch}")</span>}
                    </div>

                    {/* Filtros */}
                    <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 justify-end">

                        <div className="relative">
                            <select 
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
                                className="appearance-none bg-brand-brown-dark border border-brand-brown-light/30 rounded-full py-2 pl-4 pr-10 text-sm font-bold text-white cursor-pointer hover:border-brand-orange focus:outline-none"
                            >
                                <option value="ALL">Todas las Categorías</option>
                                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                            </select>
                            <FaFilter className="absolute right-4 top-3 text-brand-gray pointer-events-none text-xs" />
                        </div>

                        <div className="relative">
                            <select 
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="appearance-none bg-brand-brown-dark border border-brand-brown-light/30 rounded-full py-2 pl-4 pr-10 text-sm font-bold text-white cursor-pointer hover:border-brand-orange focus:outline-none"
                            >
                                <option value="newest">Lo Nuevo</option>
                                <option value="price-asc">Precio: Bajo a Alto</option>
                                <option value="price-desc">Precio: Alto a Bajo</option>
                                <option value="alpha">A - Z</option>
                            </select>
                            <FaSortAmountDown className="absolute right-4 top-3 text-brand-gray pointer-events-none text-xs" />
                        </div>
                    </div>
                </div>

                {/* --- GRILLA --- */}
                {loading ? (
                    <p className="text-center py-20">Cargando parrilla...</p>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 min-h-[400px]">
                            {currentProducts.map(product => (
                                <ProductCard 
                                    key={product.id} 
                                    product={product} 
                                    // CORRECCION: Ahora onProductClick activa la Vista Rápida en lugar de navegar
                                    // Dejamos la navegación real solo para el botón "Info" dentro del modal si se desea
                                    onProductClick={() => setQuickViewProduct(product)} 
                                    onQuickView={setQuickViewProduct} 
                                />
                            ))}
                        </div>

                        {/* --- CONTROLES DE PAGINACIÓN --- */}
                        {maxPage > 1 && (
                            <div className="flex justify-center items-center gap-6 mt-16 animate-fadeIn">
                                <button 
                                    onClick={() => {
                                        prev();
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }} 
                                    disabled={currentPage === 1}
                                    className={`p-4 rounded-full transition-all duration-300 shadow-lg ${currentPage === 1 ? 'bg-brand-brown/50 text-brand-gray/30 cursor-not-allowed border-transparent' : 'bg-brand-brown text-brand-orange border border-brand-orange/30 hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:shadow-orange-500/20'}`}
                                >
                                    <FaChevronLeft className="text-xl" />
                                </button>
                                
                                <div className="flex flex-col items-center">
                                    <span className="text-2xl font-bold font-display text-white tracking-widest">
                                        Página {currentPage}
                                    </span>
                                    <span className="text-xs uppercase font-bold text-brand-gray tracking-widest mt-1">
                                        de {maxPage}
                                    </span>
                                </div>

                                <button 
                                    onClick={() => {
                                        next();
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }} 
                                    disabled={currentPage === maxPage}
                                    className={`p-4 rounded-full transition-all duration-300 shadow-lg ${currentPage === maxPage ? 'bg-brand-brown/50 text-brand-gray/30 cursor-not-allowed border-transparent' : 'bg-brand-brown text-brand-orange border border-brand-orange/30 hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:shadow-orange-500/20'}`}
                                >
                                    <FaChevronRight className="text-xl" />
                                </button>
                            </div>
                        )}
                    </>
                )}
                
                {!loading && filteredProducts.length === 0 && (
                    <div className="text-center py-20 text-brand-gray">
                        <p className="text-xl">No hay cortes con esos filtros 🥩</p>
                        {/* Al limpiar, reseteamos categoría a 'ALL' explícitamente */}
                        <button onClick={() => {setSelectedCategory('ALL')}} className="mt-4 text-brand-orange hover:underline">Ver todo</button>
                    </div>
                )}
            </div>

            {/* --- MODAL VISTA RÁPIDA --- */}
            {quickViewProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn" onClick={() => setQuickViewProduct(null)}>
                    <div className="bg-brand-brown border border-brand-brown-light/30 rounded-3xl overflow-hidden max-w-4xl w-full flex flex-col md:flex-row shadow-2xl relative" onClick={e => e.stopPropagation()}>
                        
                        <button onClick={() => setQuickViewProduct(null)} className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-red-500 text-white p-2 rounded-full transition-colors"><FaTimes /></button>

                        <div className="w-full md:w-1/2 h-64 md:h-auto bg-gray-800" onClick={e => e.stopPropagation()}>
                            <img 
                                src={quickViewProduct.image_url ? (quickViewProduct.image_url.startsWith('http') ? quickViewProduct.image_url : `${SERVER_URL}${quickViewProduct.image_url}`) : 'https://via.placeholder.com/400'} 
                                alt={quickViewProduct.name} 
                                className="w-full h-full object-cover" 
                            />
                        </div>

                        <div className="p-8 md:w-1/2 flex flex-col relative" onClick={e => e.stopPropagation()}>
                            <h2 className="text-3xl font-display font-bold mb-2 text-white">{quickViewProduct.name}</h2>
                            <div className="flex items-center gap-3 mb-4">
                                <span className={`text-3xl font-bold ${quickViewProduct.compare_price > quickViewProduct.price ? 'text-green-400' : 'text-brand-orange'}`}>
                                    {formatPrice(quickViewProduct.price)}
                                </span>
                                {quickViewProduct.compare_price && (
                                    <span className="text-gray-500 line-through text-lg">{formatPrice(quickViewProduct.compare_price)}</span>
                                )}
                            </div>
                            
                            <p className="text-gray-300 mb-6 leading-relaxed flex-1">{quickViewProduct.description}</p>
                            
                            <div className="mt-auto flex gap-3">
                                <button 
                                    onClick={(e) => { 
                                        e.stopPropagation(); 
                                        e.preventDefault();
                                        
                                        // Añadir al carrito primero
                                        try {
                                            const productToAdd = { ...quickViewProduct };
                                            addToCart(productToAdd);
                                        } catch (err) {
                                            console.error("Error al añadir al carrito:", err);
                                        }

                                        // Pequeño delay para cerrar el modal para feedback visual y asegurar ejecución
                                        setTimeout(() => {
                                            setQuickViewProduct(null); 
                                        }, 100);
                                    }}
                                    className="flex-1 bg-brand-orange hover:bg-orange-600 text-white py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={quickViewProduct.stock_status === 'OUT_OF_STOCK'}
                                >
                                    {quickViewProduct.stock_status === 'OUT_OF_STOCK' ? 'Agotado' : <><FaCartPlus /> Agregar al Carrito</>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
