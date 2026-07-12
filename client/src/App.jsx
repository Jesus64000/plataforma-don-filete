import React, { useEffect, useState } from 'react';
import { getProducts, getCategories, SERVER_URL, BASE_URL } from './services/api';
import { ProductCard } from './components/client/ProductCard';
// Importamos íconos necesarios (ACTUALIZADO - Removed problematic icons)
import { 
    FaSearch, FaUser, FaShoppingBag, FaDrumstickBite, FaHamburger, FaBacon, FaSignOutAlt, 
    FaUserShield, FaLeaf, FaFish, FaFire, FaWineBottle, FaGlassCheers, FaCheese, FaPepperHot, 
    FaUtensils, FaCarrot, FaLemon, FaAppleAlt, FaBeer, FaCocktail, FaPizzaSlice, 
    FaIceCream, FaCoffee, FaBreadSlice, FaEgg, FaHotdog, FaSnowflake, 
    FaPlayCircle, FaMapMarkerAlt, FaPhone, FaEnvelope, 
    FaFacebook, FaInstagram, FaTiktok, FaTimes, FaCartPlus // Added missing icons for modal
} from 'react-icons/fa';
import { 
    GiMeat, GiSteak, GiChickenOven, GiSausage, GiBarbecue, GiBroccoli, GiCow, GiPig, 
    GiCorn, GiTomato, GiSandwich, GiTacos, GiShrimp, GiSquid, 
    GiMilkCarton, GiWaterBottle, GiCupcake, GiCakeSlice, GiGrapes, GiBanana, 
    GiPineapple, GiOrangeSlice, GiSaltShaker, GiCampfire, GiKnifeFork, GiChiliPepper
} from 'react-icons/gi'; 
import { CartProvider, useCart } from './context/CartContext';
import { ConfigProvider, useConfig } from './context/ConfigContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { CartDrawer } from './components/client/CartDrawer';
import { CheckoutPage } from './pages/public/CheckoutPage';
import { CatalogPage } from './pages/public/CatalogPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { UserProfilePage } from './pages/public/UserProfilePage'; // Importamos Perfil
import { OrderSuccessPage } from './pages/public/OrderSuccessPage';
import { LoginPage } from './pages/public/LoginPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';
import { VerifyEmailPage } from './pages/public/VerifyEmailPage';

import { RegisterPage } from './pages/public/RegisterPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminEmployees } from './pages/admin/AdminEmployees';
import { AdminSettings } from './pages/admin/AdminSettings'; // Importar nueva pagina
import logo from './assets/LOGO_DON_FILETE.png';
import { Navbar } from './components/layout/Navbar';
import { WhatsAppButton } from './components/common/WhatsAppButton';

// --- COMPONENTES INTERNOS DE UI (Para ordenar el código) ---

// ... (HeroSection, CategoriesSection, Footer se mantienen IGUAL que antes)
const HeroSection = ({ onCtaClick, config }) => {
    // Definimos clases para tamaños dinámicos
    const getSizeClass = (size) => {
        const sizes = { 
            'xs': 'text-xs',
            'sm': 'text-sm',
            'md': 'text-base',
            'lg': 'text-lg',
            'xl': 'text-xl',
            '2xl': 'text-2xl', 
            '3xl': 'text-3xl md:text-4xl', 
            '4xl': 'text-4xl md:text-5xl',
            '5xl': 'text-5xl md:text-7xl', 
            '6xl': 'text-6xl md:text-7xl',
            '7xl': 'text-6xl md:text-8xl', 
        };
        return sizes[size] || sizes['5xl']; // Fallback seguro
    };

    return (
        <section className='relative h-[600px] flex items-center justify-start pt-20'>
            <div className='absolute inset-0 bg-gradient-to-r from-brand-brown-dark via-brand-brown-dark/80 to-transparent z-10'></div>
            <img 
                src={config?.hero_image_url ? (config.hero_image_url.startsWith('http') ? config.hero_image_url : `${SERVER_URL}${config.hero_image_url}`) : 'https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?q=80&w=2069&auto=format&fit=crop'} 
                alt='Carne a la parrilla'
                className='absolute inset-0 w-full h-full object-cover opacity-90'
            />
            <div className='container mx-auto px-4 md:px-6 relative z-20 max-w-2xl'>
                {config?.hero_badge && (
                    <span 
                        className={`inline-block bg-brand-orange/20 font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4 backdrop-blur-sm border border-brand-orange/30 ${getSizeClass(config?.hero_badge_size || 'sm')}`}
                        style={{ color: config?.hero_badge_color || '#ff7043' }}
                    >
                        {config.hero_badge}
                    </span>
                )}
                
                <h2 
                    className={`font-display font-extrabold mb-6 leading-tight drop-shadow-lg ${getSizeClass(config?.hero_title_size || '5xl')}`}
                    style={{ color: config?.hero_title_color || '#FFFFFF' }}
                >
                    {config?.hero_title || 'La Mejor Carne de Cabimas'}
                </h2>

                <p 
                    className={`mb-8 leading-relaxed max-w-xl ${getSizeClass(config?.hero_subtitle_size || 'xl')}`}
                    style={{ color: config?.hero_subtitle_color || '#9ca3af' }} // brand-gray fallback
                >
                    {config?.hero_subtitle || config?.hero_description}
                </p>

                <div className='flex gap-4'>
                    <button 
                        onClick={onCtaClick} 
                        className='px-8 py-4 rounded-full font-bold text-lg transition-all flex items-center gap-2 shadow-xl bg-brand-orange text-white hover:bg-orange-600 hover:scale-105 shadow-orange-500/30'
                    >
                        <FaShoppingBag /> ORDENAR AHORA
                    </button>
                </div>
            </div>
        </section>
    );
};

const CategoriesSection = ({ categories = [], onCategoryClick }) => {
    // Helper para asignar íconos según el nombre (FALLBACK)
    const getIconForCategory = (name) => {
        const n = name.toLowerCase();
        if (n.includes('res') || n.includes('bovin')) return <GiSteak size={30} />;
        if (n.includes('cerdo') || n.includes('puerco')) return <FaBacon size={30} />;
        if (n.includes('pollo') || n.includes('ave')) return <FaDrumstickBite size={30} />;
        if (n.includes('combo') || n.includes('pack')) return <FaHamburger size={30} />;
        if (n.includes('charcut') || n.includes('embut')) return <GiSausage size={30} />;
        if (n.includes('pescado') || n.includes('mar')) return <FaFish size={30} />;
        return <GiMeat size={30} />;
    };

    // Mapa de Iconos (Sincronizado con Admin)
    const ICON_MAP = {
        'GiSteak': <GiSteak size={30} />,
        'GiMeat': <GiMeat size={30} />,
        'GiCow': <GiCow size={30} />,
        'GiPig': <GiPig size={30} />,
        'FaBacon': <FaBacon size={30} />,
        'GiChickenOven': <GiChickenOven size={30} />,
        'FaDrumstickBite': <FaDrumstickBite size={30} />,
        'GiSausage': <GiSausage size={30} />,
        
        // Pescado y Marisco
        'FaFish': <FaFish size={30} />,
        'GiShrimp': <GiShrimp size={30} />,
        'GiSquid': <GiSquid size={30} />,

        // Comida Rápida
        'FaHamburger': <FaHamburger size={30} />,
        'FaHotdog': <FaHotdog size={30} />,
        'FaPizzaSlice': <FaPizzaSlice size={30} />,
        'GiTacos': <GiTacos size={30} />,
        'GiSandwich': <GiSandwich size={30} />,

        // Parrilla
        'GiBarbecue': <GiBarbecue size={30} />,
        'FaFire': <FaFire size={30} />,
        'GiCampfire': <GiCampfire size={30} />,

        // Vegetales y Frutas
        'FaLeaf': <FaLeaf size={30} />,
        'GiBroccoli': <GiBroccoli size={30} />,
        'GiCorn': <GiCorn size={30} />,
        'GiTomato': <GiTomato size={30} />,
        'FaCarrot': <FaCarrot size={30} />,
        'FaLemon': <FaLemon size={30} />,
        'FaAppleAlt': <FaAppleAlt size={30} />,
        'GiGrapes': <GiGrapes size={30} />,
        'GiBanana': <GiBanana size={30} />,
        'GiPineapple': <GiPineapple size={30} />,

        // Lácteos y Otros
        'FaCheese': <FaCheese size={30} />,
        'FaEgg': <FaEgg size={30} />,
        'GiMilkCarton': <GiMilkCarton size={30} />,
        'FaBreadSlice': <FaBreadSlice size={30} />,

        // Bebidas
        'FaWineBottle': <FaWineBottle size={30} />,
        'FaGlassCheers': <FaGlassCheers size={30} />,
        'FaBeer': <FaBeer size={30} />,
        'FaCocktail': <FaCocktail size={30} />,
        'GiWaterBottle': <GiWaterBottle size={30} />,
        'FaCoffee': <FaCoffee size={30} />,
        
        // Extras
        'FaPepperHot': <FaPepperHot size={30} />,
        'GiChiliPepper': <GiChiliPepper size={30} />,
        'GiSaltShaker': <GiSaltShaker size={30} />,
        'FaShoppingBag': <FaShoppingBag size={30} />,
        'GiKnifeFork': <GiKnifeFork size={30} />,
        'FaUtensils': <FaUtensils size={30} />,
        'FaSnowflake': <FaSnowflake size={30} />,
        'FaIceCream': <FaIceCream size={30} />,
        'GiCupcake': <GiCupcake size={30} />,
        'GiCakeSlice': <GiCakeSlice size={30} />
    };

    return (
        <section className='container mx-auto px-4 md:px-6 py-12 border-b border-brand-brown-light/10'>
            <div className='flex justify-between gap-4 overflow-x-auto pb-4 no-scrollbar md:justify-center'>
                {categories.map((cat) => (
                    <div onClick={() => onCategoryClick(cat.id)} key={cat.id} className='flex flex-col items-center gap-3 min-w-[80px] cursor-pointer group'>
                        <div className={`w-20 h-20 rounded-full border flex items-center justify-center transition-all shadow-lg
                            ${cat.icon /* si tiene icono, usa estilo normal */ 
                                ? 'bg-brand-brown-light/30 border-brand-brown-light/50 text-brand-gray group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange' 
                                : 'bg-red-900 border-red-700 text-red-200' /* Debug visuals */
                            }
                        `}>
                            {/* Prioridad: Icono map -> Icono de objeto cat (si es componente directo, raro aquí) -> Fallback nombre */}
                            {cat.icon && ICON_MAP[cat.icon] ? ICON_MAP[cat.icon] : getIconForCategory(cat.name)}
                        </div>
                        <span className='text-brand-gray font-medium text-sm group-hover:text-brand-orange transition-colors'>
                            {cat.name}
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
};

const Footer = ({ config, onNavigate }) => (
    <footer className='bg-brand-brown-dark border-t border-brand-brown-light/20 py-12 mt-12 text-sm'>
        <div className='container mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-8'>
            {/* Columna 1: Info Básica */}
            <div className="text-center md:text-left space-y-4">
                <h3 className='text-white font-display text-2xl font-bold'>DON FILETE</h3>
                <p className="text-brand-gray max-w-xs mx-auto md:mx-0">
                    {config?.hero_description ? config.hero_description.substring(0, 100) + '...' : 'Tu carnicería de confianza. Calidad y frescura garantizada.'}
                </p>
                
                {/* Redes Sociales (Opcionales) */}
                <div className="flex gap-4 justify-center md:justify-start text-brand-orange text-xl">
                    {config?.facebook_url && (
                        <a href={config.facebook_url} target="_blank" rel="noreferrer" className="hover:text-white transition-colors"><FaFacebook /></a>
                    )}
                    {config?.instagram_url && (
                        <a href={config.instagram_url} target="_blank" rel="noreferrer" className="hover:text-white transition-colors"><FaInstagram /></a>
                    )}
                    {config?.tiktok_url && (
                        <a href={config.tiktok_url} target="_blank" rel="noreferrer" className="hover:text-white transition-colors"><FaTiktok /></a>
                    ) || config?.social_tiktok && (
                        <a href={config.social_tiktok} target="_blank" rel="noreferrer" className="hover:text-white transition-colors"><FaTiktok /></a>
                    )}
                </div>
            </div>

            {/* Columna 2: Enlaces Rápidos */}
            <div className="text-center space-y-2">
                <h4 className="text-white font-bold mb-4 uppercase tracking-widest">Enlaces</h4>
                <p onClick={() => onNavigate('catalog')} className="hover:text-brand-orange cursor-pointer transition-colors">Catálogo</p>
                <p onClick={() => onNavigate('profile')} className="hover:text-brand-orange cursor-pointer transition-colors">Mis Pedidos</p>
                <p onClick={() => onNavigate('home')} className="hover:text-brand-orange cursor-pointer transition-colors">Términos y Condiciones</p>
            </div>

            {/* Columna 3: Contacto (Opcional) */}
            <div className="text-center md:text-right space-y-3">
                <h4 className="text-white font-bold mb-4 uppercase tracking-widest">Contacto</h4>
                
                {config?.store_address && (
                    <div className="flex flex-col items-center md:items-end gap-1 text-brand-gray">
                        <span className="font-bold text-brand-orange flex items-center gap-2"><FaMapMarkerAlt /> Dirección</span>
                        <span>{config.store_address}</span>
                    </div>
                )}

                {config?.store_phone && (
                    <div className="flex flex-col items-center md:items-end gap-1 text-brand-gray">
                        <span className="font-bold text-brand-orange flex items-center gap-2"><FaPhone /> Teléfono</span>
                        <span>{config.store_phone}</span>
                    </div>
                )}

                {config?.store_email && (
                    <div className="flex flex-col items-center md:items-end gap-1 text-brand-gray">
                        <span className="font-bold text-brand-orange flex items-center gap-2"><FaEnvelope /> Email</span>
                        <span>{config.store_email}</span>
                    </div>
                )}
            </div>
        </div>
        
        <div className='text-center mt-12 pt-6 border-t border-brand-brown-light/10 text-brand-gray text-xs'>
            <p>© {new Date().getFullYear()} Don Filete C.A. Todos los derechos reservados.</p>
        </div>
    </footer>
);


// 2. MainContent con Lógica de Roles
const MainContent = () => {
    // Helper para tamaños dinámicos (Duplicated for access)
    const getSizeClass = (size) => {
        const sizes = { 
            'xs': 'text-xs', 'sm': 'text-sm', 'md': 'text-base', 'lg': 'text-lg', 'xl': 'text-xl',
            '2xl': 'text-2xl', '3xl': 'text-3xl md:text-4xl', '4xl': 'text-4xl md:text-5xl',
            '5xl': 'text-5xl md:text-7xl', '6xl': 'text-6xl md:text-7xl', '7xl': 'text-6xl md:text-8xl', 
        };
        return sizes[size] || sizes['3xl']; 
    };

    const [view, setView] = useState('home'); 
    const [currentUser, setCurrentUser] = useState(null); // Usuario logueado (Admin o Cliente)
    
    // Estados de Datos (Productos, Carrito, etc)
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]); // Categorías dinámicas
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [globalSearch, setGlobalSearch] = useState(''); 
    const [targetCategory, setTargetCategory] = useState(0); // Para filtrar catálogo desde Home
    const [lastOrder, setLastOrder] = useState(null);
    const [resetToken, setResetToken] = useState(null); // Nuevo estado para token de recuperación
    const [verifyEmailToken, setVerifyEmailToken] = useState(null); // Nuevo estado para token de verificación de correo
    const { config: storeConfig, loading: configLoading } = useConfig(); 
    const [quickViewProduct, setQuickViewProduct] = useState(null); // Estado para modal de vista rápida
    const { addToCart } = useCart();

    const saveLastOrderToSession = (orderData) => {
        try {
            sessionStorage.setItem('don_filete_last_order', JSON.stringify(orderData));
        } catch (e) {
            console.warn('No se pudo guardar el ultimo pedido en sessionStorage');
        }
    };

    const getLastOrderFromSession = () => {
        try {
            return sessionStorage.getItem('don_filete_last_order');
        } catch (e) {
            return null;
        }
    };

    const clearLastOrderFromSession = () => {
        try {
            sessionStorage.removeItem('don_filete_last_order');
        } catch (e) {
            // ignore
        }
    };

    const getPendingSuccessFlag = () => {
        try {
            return sessionStorage.getItem('don_filete_order_pending_success') === '1';
        } catch (e) {
            return false;
        }
    };

    const clearPendingSuccessFlag = () => {
        try {
            sessionStorage.removeItem('don_filete_order_pending_success');
        } catch (e) {
            // ignore
        }
    };

    const recoverPendingOrderSuccess = () => {
        if (!getPendingSuccessFlag()) return;

        const savedLastOrder = getLastOrderFromSession();
        if (!savedLastOrder) {
            clearPendingSuccessFlag();
            return;
        }

        try {
            const parsedOrder = JSON.parse(savedLastOrder);
            if (parsedOrder && parsedOrder.orderCode) {
                setLastOrder(parsedOrder);
                setView('success');
            }
        } catch (e) {
            clearLastOrderFromSession();
        } finally {
            clearPendingSuccessFlag();
        }
    };

    // Verificar sesión al inicio
    useEffect(() => {
        // Cargar productos y categorías
        Promise.all([getProducts(), getCategories()])
            .then(([productsData, categoriesData]) => {
                if (Array.isArray(productsData)) {
                    setProducts(productsData);
                } else {
                    setProducts([]);
                }
                if (Array.isArray(categoriesData)) {
                    setCategories(categoriesData);
                } else {
                    setCategories([]);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
// Verificar si es una URL de recuperación de contraseña
        const path = window.location.pathname;
        if (path.startsWith('/reset-password/')) {
            const token = path.split('/')[2];
            if (token) {
                setResetToken(token);
                setView('reset-password');
            }
        } else if (path.startsWith('/verify-email/')) {
            const token = path.split('/')[2];
            if (token) {
                setVerifyEmailToken(token);
                setView('verify-email');
            }
        }

        
        const savedUser = localStorage.getItem('don_filete_user');
        if (savedUser) setCurrentUser(JSON.parse(savedUser));

        recoverPendingOrderSuccess();
    }, []);

    useEffect(() => {
        const handleVisibility = () => {
            if (document.visibilityState === 'visible') {
                recoverPendingOrderSuccess();
            }
        };

        window.addEventListener('pageshow', recoverPendingOrderSuccess);
        window.addEventListener('focus', recoverPendingOrderSuccess);
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            window.removeEventListener('pageshow', recoverPendingOrderSuccess);
            window.removeEventListener('focus', recoverPendingOrderSuccess);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, []);

    const handleLoginSuccess = (user) => {
        setCurrentUser(user);
        // LÓGICA DE ROLES:
        if (user.role === 'OWNER' || user.role === 'ADMIN' || user.role === 'EMPLOYEE') {
            setView('admin-dashboard'); // El jefe va al panel
        } else {
            setView('home'); // El cliente va a comprar
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('don_filete_token');
        localStorage.removeItem('don_filete_user');
        setCurrentUser(null);
        setView('home');
    };

    // Navegación Auxiliar
    const navigateTo = (page, data = null) => {
        if (page === 'product-detail') setSelectedProduct(data);
        if (page === 'success') {
            setLastOrder(data);
            if (data) {
                saveLastOrderToSession(data);
            }
            clearPendingSuccessFlag();
        } else {
            clearLastOrderFromSession();
            clearPendingSuccessFlag();
        }
        if (page === 'catalog') setTargetCategory(data ? Number(data) : 0); // Establecer categoría
        
        // Bloquear Checkout si no hay usuario
        if (page === 'checkout' && !currentUser) {
            setView('login');
            window.scrollTo(0, 0);
            return;
        }

        setView(page);
        window.scrollTo(0, 0);
    };

    const handleSearch = (term) => {
        setGlobalSearch(term);
        if (term.length > 0 && view !== 'catalog') {
            setView('catalog');
        }
    };

    const bestSellers = products.filter(product => product.is_featured === 1);

    // NAVEGACIÓN
    let currentView;
    if (view === 'login') {
        currentView = <LoginPage 
            onLoginSuccess={handleLoginSuccess} 
            onRegisterClick={() => setView('register')}
            onForgotPassword={() => setView('forgot-password')}
            onBack={() => setView('home')} 
        />;
    } else if (view === 'forgot-password') {
        currentView = <ForgotPasswordPage 
            onBack={() => setView('login')} 
        />;
    } else if (view === 'reset-password') {
        currentView = <ResetPasswordPage 
            token={resetToken}
            onSuccess={() => setView('login')} 
        />;
    } else if (view === 'verify-email') {
        currentView = <VerifyEmailPage 
            token={verifyEmailToken}
            onSuccess={() => setView('login')}
        />;
    } else if (view === 'register') {
        currentView = <RegisterPage 
            onRegisterAndLoginSuccess={(user) => {
                setCurrentUser(user);
                setView('profile');
            }}
            onLoginClick={() => setView('login')}
            onBack={() => setView('home')} 
        />;
    } else if (view === 'profile') { 
        currentView = <UserProfilePage user={currentUser} onLogout={handleLogout} onBack={() => setView('home')} />;
    } else if (view === 'admin-dashboard' && (currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN' || currentUser?.role === 'EMPLOYEE')) {
        currentView = (
            <AdminLayout 
                user={currentUser} 
                activeTab="dashboard"
                onGoToClientView={() => setView('home')} 
                onLogout={handleLogout}
                onNavigate={(page) => {
                    if(page === 'products') setView('admin-products');
                    else if(page === 'categories') setView('admin-categories'); 
                    else if(page === 'orders') setView('admin-orders');
                    else if(page === 'customers') setView('admin-customers');
                    else if(page === 'employees') setView('admin-employees');
                    else if(page === 'settings') setView('admin-settings');
                    else if(page === 'profile') setView('admin-profile');
                    else if(page === 'dashboard') setView('admin-dashboard');
                    else setView(page);
                }}
            >
                <AdminDashboard 
                    user={currentUser} 
                    onLogout={handleLogout} 
                    onGoToClientView={() => setView('home')} 
                    onNavigate={(page) => {
                        if(page === 'products') setView('admin-products');
                        else if(page === 'categories') setView('admin-categories');
                        else if(page === 'orders') setView('admin-orders');
                        else if(page === 'customers') setView('admin-customers');
                        else if(page === 'employees') setView('admin-employees');
                        else if(page === 'settings') setView('admin-settings');
                        else if(page === 'profile') setView('admin-profile');
                        else if(page === 'dashboard') setView('admin-dashboard');
                        else console.log("Navegación pendiente:", page);
                    }} 
                />
            </AdminLayout>
        );
    } else if (view === 'admin-products' && (currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN' || currentUser?.role === 'EMPLOYEE')) {
        currentView = (
             <AdminLayout 
                user={currentUser} 
                activeTab="products"
                onGoToClientView={() => setView('home')} 
                onLogout={handleLogout}
                onNavigate={(page) => {
                    if(page === 'dashboard') setView('admin-dashboard');
                    else if(page === 'categories') setView('admin-categories');
                    else if(page === 'orders') setView('admin-orders');
                    else if(page === 'customers') setView('admin-customers');
                    else if(page === 'employees') setView('admin-employees');
                    else if(page === 'settings') setView('admin-settings');
                    else if(page === 'products') setView('admin-products'); // Quedarse aquí
                    else setView(page);
                }}
            >
                <AdminProducts onBack={() => setView('admin-dashboard')} user={currentUser} />
            </AdminLayout>
        );
    } else if (view === 'admin-categories' && (currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN')) {
         currentView = (
             <AdminLayout 
                user={currentUser} 
                activeTab="categories"
                onGoToClientView={() => setView('home')} 
                onLogout={handleLogout}
                onNavigate={(page) => {
                    if(page === 'dashboard') setView('admin-dashboard');
                    else if(page === 'products') setView('admin-products');
                    else if(page === 'orders') setView('admin-orders');
                    else if(page === 'employees') setView('admin-employees');
                    else if(page === 'customers') setView('admin-customers');
                    else if(page === 'settings') setView('admin-settings');
                    else if(page === 'categories') setView('admin-categories'); // Quedarse aquí
                    else setView(page);
                }}
            >
                <AdminCategories onBack={() => setView('admin-dashboard')} />
            </AdminLayout>
        );
    } else if (view === 'admin-orders' && (currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN' || currentUser?.role === 'EMPLOYEE')) {
         currentView = (
             <AdminLayout 
                user={currentUser} 
                activeTab="orders"
                onGoToClientView={() => setView('home')} 
                onLogout={handleLogout}
                onNavigate={(page) => {
                    if(page === 'dashboard') setView('admin-dashboard');
                    else if(page === 'products') setView('admin-products');
                    else if(page === 'employees') setView('admin-employees');
                    else if(page === 'categories') setView('admin-categories');
                    else if(page === 'customers') setView('admin-customers');
                    else if(page === 'settings') setView('admin-settings');
                    else if(page === 'orders') setView('admin-orders'); // Quedarse aquí
                    else setView(page);
                }}
            >
                <AdminOrders user={currentUser} />
            </AdminLayout>
        );
    } else if (view === 'admin-customers' && (currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN')) {
         currentView = (
             <AdminLayout 
                user={currentUser} 
                activeTab="customers"
                onGoToClientView={() => setView('home')} 
                onLogout={handleLogout}
                onNavigate={(page) => {
                    if(page === 'dashboard') setView('admin-dashboard');
                    else if(page === 'products') setView('admin-products');
                    else if(page === 'categories') setView('admin-categories');
                    else if(page === 'orders') setView('admin-orders');
                    else if(page === 'employees') setView('admin-employees');
                    else if(page === 'settings') setView('admin-settings');
                    else if(page === 'customers') setView('admin-customers'); // Quedarse aquí
                    else setView(page);
                }}
            >
                <AdminCustomers />
            </AdminLayout>
        );

    } else if (view === 'admin-employees' && (currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN')) {
        currentView = (
            <AdminLayout 
               user={currentUser} 
               activeTab="employees"
               onGoToClientView={() => setView('home')} 
               onLogout={handleLogout}
               onNavigate={(page) => {
                   if(page === 'dashboard') setView('admin-dashboard');
                   else if(page === 'products') setView('admin-products');
                   else if(page === 'categories') setView('admin-categories');
                   else if(page === 'orders') setView('admin-orders');
                   else if(page === 'customers') setView('admin-customers');
                   else if(page === 'settings') setView('admin-settings');
                   else if(page === 'employees') setView('admin-employees'); // Quedarse aquí
                   else setView(page);
               }}
           >
               <AdminEmployees /> 
           </AdminLayout>
       );

    } else if (view === 'admin-settings' && (currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN')) {
        currentView = (
            <AdminLayout 
               user={currentUser} 
               activeTab="settings"
               onGoToClientView={() => setView('home')} 
               onLogout={handleLogout}
               onNavigate={(page) => {
                   if(page === 'dashboard') setView('admin-dashboard');
                   else if(page === 'products') setView('admin-products');
                   else if(page === 'employees') setView('admin-employees');
                   else if(page === 'categories') setView('admin-categories');
                   else if(page === 'orders') setView('admin-orders');
                   else if(page === 'customers') setView('admin-customers');
                   else if(page === 'settings') setView('admin-settings'); // Quedarse aquí
                   else if(page === 'profile') setView('admin-profile'); 
                   else setView(page);
               }}
           >
               <AdminSettings /> 
           </AdminLayout>
       );

    } else if (view === 'admin-profile') {
        currentView = (
            <AdminLayout 
               user={currentUser} 
               activeTab="profile"
               onGoToClientView={() => setView('home')} 
               onLogout={handleLogout}
               onNavigate={(page) => {
                   if(page === 'dashboard') setView('admin-dashboard');
                   else if(page === 'products') setView('admin-products');
                   else if(page === 'categories') setView('admin-categories');
                   else if(page === 'orders') setView('admin-orders');
                   else if(page === 'customers') setView('admin-customers');
                   else if(page === 'employees') setView('admin-employees');
                   else if(page === 'settings') setView('admin-settings');
                   else if(page === 'profile') setView('admin-profile'); // Quedarse aquí
                   else setView(page);
               }}
           >
               <UserProfilePage user={currentUser} onLogout={handleLogout} onBack={() => setView('admin-dashboard')} isAdminSection={true} /> 
           </AdminLayout>
       );

    } else if (view === 'checkout') {
        currentView = <CheckoutPage 
            onBack={() => navigateTo('home')} 
            onSuccess={(orderData) => {
                // Navegar a éxito pasando los datos del pedido
                navigateTo('success', orderData);
            }}
            config={storeConfig}
        />;
    } else if (view === 'success') {
        currentView = <OrderSuccessPage onBackHome={() => navigateTo('home')} lastOrder={lastOrder} config={storeConfig} />;
    } else if (view === 'catalog') {
        currentView = <CatalogPage 
            onProductClick={(p) => navigateTo('product-detail', p)} 
            initialSearch={globalSearch} 
            initialCategory={targetCategory}
        />;
    } else if (view === 'product-detail' && selectedProduct) {
        currentView = <ProductDetailPage product={selectedProduct} onBack={() => navigateTo('catalog')} />;
    } else {
        // VISTA HOME (Por defecto)
        currentView = (
            <main>
                <HeroSection 
                    onCtaClick={() => navigateTo('catalog')} 
                    config={storeConfig}
                />
                <CategoriesSection 
                    categories={categories} // Pasamos las categorías desde la BD
                    onCategoryClick={(catId) => navigateTo('catalog', catId)} 
                />
                
                {/* Sección Productos Destacados */}
                <section className='container mx-auto px-4 md:px-6 py-16'>
                    <div className='flex justify-between items-end mb-10'>
                        <div>
                            <h3 className='text-3xl md:text-4xl font-display font-bold mb-2 text-white'>
                                Los Más Vendidos 🔥
                            </h3>
                        </div>
                        <button onClick={() => navigateTo('catalog')} className='text-brand-orange font-bold hover:underline hidden md:block'>
                            Ver todo el catálogo →
                        </button>
                    </div>
                    {loading ? (
                        <div className='text-white'>Cargando...</div>
                    ) : (
                        <div className='flex gap-6 overflow-x-auto pb-8 no-scrollbar snap-x snap-mandatory'>
                            {bestSellers.map(product => (
                                <div key={product.id} onClick={() => setQuickViewProduct(product)} className='cursor-pointer w-[280px] md:w-[320px] shrink-0 snap-start'>
                                    <ProductCard 
                                        product={product} 
                                        onAdd={(e) => {
                                            if (e) e.stopPropagation();
                                            addToCart(product);
                                        }} 
                                        onQuickView={setQuickViewProduct}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </section>
                
                {/* --- BANNER PROMOCIONAL DINÁMICO --- */}
                <section className="py-16 container mx-auto px-4">
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl h-80 flex items-center justify-center text-center">
                        
                        {/* Fondo: Imagen o Color Solido si no hay imagen */}
                        {storeConfig?.promo_image_url ? (
                            <img src={storeConfig.promo_image_url.startsWith('http') ? storeConfig.promo_image_url : `${SERVER_URL}${storeConfig.promo_image_url}`} alt="Promo" className="absolute inset-0 w-full h-full object-cover brightness-50" />
                        ) : (
                            <div className="absolute inset-0 bg-gradient-to-r from-brand-orange to-red-900"></div>
                        )}
                        
                        <div className="relative z-10 px-6 max-w-2xl">
                            <h2 
                                className={`font-display font-bold mb-4 drop-shadow-lg ${getSizeClass(storeConfig?.promo_title_size || '3xl')}`}
                                style={{ color: storeConfig?.promo_title_color || '#FFFFFF' }}
                            >
                                {storeConfig?.promo_title || "¿Buscas Combos Parrilleros?"}
                            </h2>
                            <p 
                                className={`mb-8 drop-shadow-md ${getSizeClass(storeConfig?.promo_subtitle_size || 'lg')}`}
                                style={{ color: storeConfig?.promo_subtitle_color || '#e5e7eb' }}
                            >
                                {storeConfig?.promo_subtitle || "Tenemos los mejores paquetes para tu fin de semana."}
                            </p>
                            
                            <button 
                                onClick={() => navigateTo('catalog', storeConfig?.promo_category_id || 2)}
                                className="bg-white text-brand-brown-dark hover:bg-brand-brown hover:text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest transition-all shadow-lg transform hover:scale-105"
                            >
                                Ver Productos
                            </button>
                        </div>
                    </div>
                </section>

                {/* --- MODAL VISTA RÁPIDA (Reutilizado del Catálogo) --- */}
                {quickViewProduct && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn" onClick={() => setQuickViewProduct(null)}>
                        <div className="bg-brand-brown border border-brand-brown-light/30 rounded-3xl overflow-hidden max-w-4xl w-full flex flex-col md:flex-row shadow-2xl relative" onClick={e => e.stopPropagation()}>
                            
                            <button onClick={() => setQuickViewProduct(null)} className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-red-500 text-white p-2 rounded-full transition-colors"><FaTimes /></button>

                            <div className="w-full md:w-1/2 h-64 md:h-auto bg-gray-800" onClick={e => e.stopPropagation()}>
                                <img src={quickViewProduct.image_url ? (quickViewProduct.image_url.startsWith('http') ? quickViewProduct.image_url : `${SERVER_URL}${quickViewProduct.image_url}`) : ''} alt={quickViewProduct.name} className="w-full h-full object-cover" />
                            </div>

                            <div className="p-8 md:w-1/2 flex flex-col relative" onClick={e => e.stopPropagation()}>
                                <h2 className="text-3xl font-display font-bold mb-2 text-white">{quickViewProduct.name}</h2>
                                <div className="flex items-center gap-3 mb-4">
                                    <span className={`text-3xl font-bold ${quickViewProduct.compare_price > quickViewProduct.price ? 'text-green-400' : 'text-brand-orange'}`}>
                                        ${Number(quickViewProduct.price).toFixed(2)}
                                    </span>
                                    {quickViewProduct.compare_price && (
                                        <span className="text-gray-500 line-through text-lg">${quickViewProduct.compare_price}</span>
                                    )}
                                </div>
                                
                                <p className="text-gray-300 mb-6 leading-relaxed flex-1">{quickViewProduct.description}</p>
                                
                                <div className="mt-auto flex gap-3">
                                    <button 
                                        onClick={(e) => { 
                                            e.stopPropagation(); 
                                            addToCart(quickViewProduct);
                                            setTimeout(() => setQuickViewProduct(null), 100);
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
            </main>
        );
    }

    // Función auxiliar para saber si es vista de admin
    const isAdminView = view.startsWith('admin-');

    return (
        <div className='min-h-screen bg-brand-brown-dark font-sans text-brand-white overflow-x-hidden'>
            {/* Ocultamos Navbar público en login, register y cualquier vista de admin */}
            {!isAdminView && view !== 'login' && view !== 'register' && (
                <Navbar 
                    onNavigate={navigateTo} 
                    onSearch={handleSearch}
                    onUserClick={() => {
                        if (currentUser) {
                            // Si es admin, vuelve al dashboard. Si es cliente, al perfil
                            if(currentUser.role === 'OWNER' || currentUser.role === 'ADMIN' || currentUser.role === 'EMPLOYEE') setView('admin-dashboard');
                            else setView('profile'); 
                        } else {
                            setView('login');
                        }
                    }}
                    currentUser={currentUser}
                    onLogout={handleLogout}
                    config={storeConfig}
                />
            )}
            
            {/* BOTÓN FLOTANTE "VOLVER AL ADMIN" (Solo visible si es admin y ESTÁ EN LA TIENDA PÚBLICA) */}
            {(currentUser?.role === 'OWNER' || currentUser?.role === 'ADMIN') && !isAdminView && (
                <div className="fixed bottom-6 right-20 z-50 animate-bounce-slow">
                    <button 
                        onClick={() => setView('admin-dashboard')}
                        className="bg-brand-brown border-2 border-brand-orange text-brand-orange hover:bg-brand-orange hover:text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center gap-3 transition-all hover:scale-105"
                    >
                        <FaUserShield size={20} />
                        Volver al Admin
                    </button>
                </div>
            )}
            
            <CartDrawer 
                onCheckout={() => navigateTo('checkout')} 
            />

            {!isAdminView && <WhatsAppButton />}

            {currentView}

            {!view.startsWith('admin-') && view !== 'login' && view !== 'register' && (
                <Footer config={storeConfig} onNavigate={navigateTo} />
            )}
        </div>
    );
};


export default function App() {
    return (
        <ConfigProvider>
            <CurrencyProvider>
                <CartProvider>
                    <MainContent />
                </CartProvider>
            </CurrencyProvider>
        </ConfigProvider>
    );
}

// Nota: Asegúrate de borrar cualquier archivo 'AdminLogin.jsx' antiguo si existía, 
// ya que ahora todo se maneja desde 'LoginPage.jsx' y este 'App.jsx'.