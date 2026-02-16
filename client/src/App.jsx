import React, { useEffect, useState } from 'react';
import { getProducts } from './services/api';
import { ProductCard } from './components/client/ProductCard';
// Importamos íconos necesarios
import { FaSearch, FaUser, FaShoppingBag, FaDrumstickBite, FaHamburger, FaBacon } from 'react-icons/fa';
import { GiMeat, GiSteak } from 'react-icons/gi'; // Iconos de carne más específicos
import { CartProvider, useCart } from './context/CartContext';
import { CartDrawer } from './components/client/CartDrawer';
import { CheckoutPage } from './pages/public/CheckoutPage';
import { CatalogPage } from './pages/public/CatalogPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { OrderSuccessPage } from './pages/public/OrderSuccessPage';

// --- COMPONENTES INTERNOS DE UI (Para ordenar el código) ---

// 1. NAVBAR (Header)
const Navbar = ({ onNavigate, onSearch }) => {
    const { totalItems, cartTotal, setIsCartOpen } = useCart();
    
    return (
        <nav className='fixed w-full z-40 bg-brand-brown-dark/95 backdrop-blur-md border-b border-brand-brown-light/20 shadow-lg'>
            <div className='container mx-auto px-4 md:px-6 py-3 flex justify-between items-center'>
                {/* Logo y Ubicación */}
                <div className='flex items-center gap-2 cursor-pointer' onClick={() => onNavigate('home')}>
                    <span className='text-brand-orange text-3xl'>🥩</span>
                    <div>
                        <h1 className='text-2xl font-display font-bold tracking-tight text-white leading-none'>
                            DON <span className='text-brand-orange'>FILETE</span>
                        </h1>
                        <span className='text-brand-gray text-xs tracking-wider'>CABIMAS, ZULIA</span>
                    </div>
                </div>

                {/* Buscador Central (Hidden en móvil) */}
                <div className='hidden md:flex items-center bg-brand-brown-light/30 rounded-full px-4 py-2 w-1/3 border border-brand-brown-light/20 focus-within:border-brand-orange transition-colors'>
                    <FaSearch className='text-brand-gray mr-2' />
                    <input 
                        type='text' 
                        placeholder='Buscar cortes premium...' 
                        onChange={(e) => onSearch && onSearch(e.target.value)}
                        className='bg-transparent border-none outline-none text-white text-sm w-full placeholder-brand-gray/70' 
                    />
                </div>

                {/* Iconos de Acción */}
                <div className='flex items-center gap-4 md:gap-6'>
                    <span onClick={() => onNavigate('catalog')} className='text-white hover:text-brand-orange font-bold cursor-pointer hidden md:block text-sm'>CATÁLOGO</span>
                    <FaSearch className='text-brand-gray hover:text-white cursor-pointer md:hidden' /> {/* Lupa móvil */}
                    <FaUser className='text-brand-gray hover:text-white cursor-pointer transition-colors' />
                    
                    {/* Botón Carrito */}
                    <div onClick={() => setIsCartOpen(true)} className='relative cursor-pointer group'>
                        {totalItems > 0 && (
                            <span className='absolute -top-2 -right-2 bg-brand-orange text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold border-2 border-brand-brown-dark animate-bounce z-10'>
                                {totalItems}
                            </span>
                        )}
                        <div className='bg-brand-orange px-3 py-2 rounded-full flex items-center gap-2 hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 group-hover:scale-105'>
                            <FaShoppingBag className='text-white text-sm' />
                            <span className='text-white text-xs font-bold hidden sm:inline'>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

// 2. HERO SECTION (Banner Principal)
const HeroSection = ({ onCtaClick }) => (
    <section className='relative h-[600px] flex items-center justify-start pt-20'>
        {/* Imagen de Fondo con Overlay */}
        <div className='absolute inset-0 bg-gradient-to-r from-brand-brown-dark via-brand-brown-dark/80 to-transparent z-10'></div>
        <img 
            // Usamos una imagen de stock premium que se parezca al diseño
            src='https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?q=80&w=2069&auto=format&fit=crop' 
            alt='Carne a la parrilla'
            className='absolute inset-0 w-full h-full object-cover opacity-90'
        />
        
        {/* Contenido del Banner */}
        <div className='container mx-auto px-4 md:px-6 relative z-20 max-w-2xl'>
            <span className='inline-block bg-brand-orange/20 text-brand-orange text-sm font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4 backdrop-blur-sm border border-brand-orange/30'>
                Calidad Premium Garantizada
            </span>
            <h2 className='text-5xl md:text-7xl font-display font-extrabold mb-6 leading-tight text-white drop-shadow-lg'>
                CORTES DE AUTOR <br/>
                <span className='text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-orange-400'>
                    PARA TU PARRILLA
                </span>
            </h2>
            <p className='text-brand-gray text-lg mb-8 leading-relaxed max-w-xl'>
                Seleccionamos lo mejor de la ganadería nacional para llevar a tu mesa sabor, terneza y frescura inigualable.
            </p>
            <div className='flex gap-4'>
                <button onClick={onCtaClick} className='bg-brand-orange text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-orange-600 transition-all hover:scale-105 shadow-xl shadow-orange-500/30 flex items-center gap-2'>
                    <FaShoppingBag /> ORDENAR AHORA
                </button>
                <button onClick={onCtaClick} className='px-8 py-4 rounded-full font-bold text-lg text-white border-2 border-brand-white/30 hover:bg-brand-white/10 transition-all'>
                    Ver Ofertas
                </button>
            </div>
        </div>
    </section>
);

// 3. CATEGORÍAS RÁPIDAS (Círculos)
const CategoriesSection = ({ onCategoryClick }) => {
    const categories = [
        { name: 'Res', icon: <GiSteak size={30} /> },
        { name: 'Cerdo', icon: <FaBacon size={30} /> },
        { name: 'Pollo', icon: <FaDrumstickBite size={30} /> },
        { name: 'Combos', icon: <FaHamburger size={30} /> },
        { name: 'Charcutería', icon: <GiMeat size={30} /> },
    ];

    return (
        <section className='container mx-auto px-4 md:px-6 py-12 border-b border-brand-brown-light/10'>
            <div className='flex justify-between gap-4 overflow-x-auto pb-4 no-scrollbar md:justify-center'>
                {categories.map((cat, index) => (
                    <div onClick={onCategoryClick} key={index} className='flex flex-col items-center gap-3 min-w-[80px] cursor-pointer group'>
                        <div className='w-20 h-20 rounded-full bg-brand-brown-light/30 border border-brand-brown-light/50 flex items-center justify-center text-brand-gray group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange transition-all shadow-lg'>
                            {cat.icon}
                        </div>
                        <span className='text-brand-gray font-medium text-sm group-hover:text-brand-orange transition-colors'>
                            {cat.name}
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}

// 4. FOOTER BÁSICO
const Footer = () => (
    <footer className='bg-brand-brown-dark border-t border-brand-brown-light/20 py-12 mt-12'>
        <div className='container mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-brand-gray text-sm'>
            <div>
                <h3 className='text-white font-display text-xl mb-4'>DON FILETE</h3>
                <p>Tu carnicería de confianza en Cabimas. Calidad premium directo a tu hogar.</p>
            </div>
            <div>
                <h4 className='text-white font-bold mb-4'>Contacto</h4>
                <p>📍 Av. Principal, Cabimas, Zulia</p>
                <p>📞 +58 412-1673807</p>
                <p>📱 @donfilete.ve</p>
            </div>
            <div>
                <h4 className='text-white font-bold mb-4'>Horario</h4>
                <p>Lun - Sáb: 8:00 AM - 6:00 PM</p>
                <p>Domingo: Cerrado</p>
            </div>
        </div>
        <div className='text-center mt-12 pt-6 border-t border-brand-brown-light/10'>
            <p>© 2026 Don Filete C.A. - Desarrollado por TestingCode</p>
        </div>
    </footer>
);

// --- CONTENIDO PRINCIPAL ---
const MainContent = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const [view, setView] = useState('home'); 
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [globalSearch, setGlobalSearch] = useState(''); 
    const [lastOrder, setLastOrder] = useState(null); // <--- ESTADO NUEVO

    useEffect(() => {
        getProducts()
            .then(data => {
                setProducts(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    // Función de Navegación Mejorada
    const navigateTo = (page, data = null) => {
        if (page === 'product-detail') setSelectedProduct(data);
        if (page === 'success') setLastOrder(data); // Guardamos datos al ir a success
        
        setView(page);
        window.scrollTo(0, 0);
    };

    // Función para manejar la búsqueda desde el Navbar
    const handleSearch = (term) => {
        setGlobalSearch(term);
        // Si escribe algo y no está en el catálogo, lo llevamos al catálogo
        if (term.length > 0 && view !== 'catalog') {
            setView('catalog');
        }
    };

    // Filtrar 'Más Vendidos' (Simulación: tomamos los primeros 4)
    const bestSellers = products.slice(0, 4);

    let currentView;
    if (view === 'checkout') {
        currentView = <CheckoutPage 
            onBack={() => navigateTo('home')} 
            onSuccess={(orderData) => navigateTo('success', orderData)} // <--- CONEXIÓN CLAVE
        />;
    } else if (view === 'success') {
        // VISTA DE ÉXITO
        currentView = <OrderSuccessPage onBackHome={() => navigateTo('home')} lastOrder={lastOrder} />;
    } else if (view === 'catalog') {
        // Pasamos initialSearch al catálogo
        currentView = <CatalogPage 
            onProductClick={(p) => navigateTo('product-detail', p)} 
            initialSearch={globalSearch} 
        />;
    } else if (view === 'product-detail' && selectedProduct) {
        currentView = <ProductDetailPage product={selectedProduct} onBack={() => navigateTo('catalog')} />;
    } else {
        // VISTA HOME (Por defecto)
        currentView = (
            <main>
                <HeroSection onCtaClick={() => navigateTo('catalog')} />
                <CategoriesSection onCategoryClick={() => navigateTo('catalog')} />

                {/* SECCIÓN: LOS MÁS VENDIDOS (Carrusel Horizontal) */}
                <section className='container mx-auto px-4 md:px-6 py-16'>
                    <div className='flex justify-between items-end mb-10'>
                        <div>
                            <h3 className='text-3xl md:text-4xl font-display font-bold mb-2 text-white'>
                                Los Más Vendidos 🔥
                            </h3>
                            <p className='text-brand-gray text-base'>
                                Los cortes favoritos de Cabimas esta semana.
                            </p>
                        </div>
                        <button onClick={() => navigateTo('catalog')} className='text-brand-orange font-bold hover:underline hidden md:block'>
                            Ver todo el catálogo →
                        </button>
                    </div>

                    {loading ? (
                        <div className='flex gap-4 overflow-hidden'>
                            {[1,2,3,4].map(i => (
                                <div key={i} className='w-[280px] h-[400px] bg-brand-brown-light/20 rounded-2xl animate-pulse shrink-0'></div>
                            ))}
                        </div>
                    ) : (
                        // Contenedor de Scroll Horizontal
                        <div className='flex gap-6 overflow-x-auto pb-8 no-scrollbar snap-x snap-mandatory'>
                            {bestSellers.map(product => (
                                <div key={product.id} onClick={() => navigateTo('product-detail', product)} className='cursor-pointer w-[280px] md:w-[320px] shrink-0 snap-start'>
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
                    )}
                </section>

                {/* SECCIÓN: OTRA (Ej. Combos) - Placeholder para futuro */}
                <section className='bg-brand-brown py-16'>
                     <div className='container mx-auto px-4 md:px-6 text-center'>
                        <h3 className='text-3xl font-display font-bold mb-4'>¿Buscas Combos Parrilleros?</h3>
                        <p className='text-brand-gray mb-8'>Tenemos los mejores paquetes para tu fin de semana.</p>
                        <button onClick={() => navigateTo('catalog')} className='bg-brand-brown-dark border-2 border-brand-orange text-brand-orange px-8 py-3 rounded-full font-bold hover:bg-brand-orange hover:text-white transition-colors'>
                            Explorar Combos
                        </button>
                     </div>
                </section>
            </main>
        );
    }

    return (
        <div className='min-h-screen bg-brand-brown-dark font-sans text-brand-white overflow-x-hidden'>
            <Navbar onNavigate={navigateTo} onSearch={handleSearch} />
            <CartDrawer onCheckout={() => navigateTo('checkout')} />

            {currentView}

            <Footer />
        </div>
    );
};

// App Principal con Contexto
export default function App() {
    return (
        <CartProvider>
            <MainContent />
        </CartProvider>
    );
}

