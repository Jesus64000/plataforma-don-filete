import React, { useState, useEffect } from 'react';
import { FaChartLine, FaBoxOpen, FaClipboardList, FaUsers, FaSignOutAlt, FaEye, FaTag, FaCog, FaUserTie, FaBars, FaTimes, FaUserCircle } from 'react-icons/fa';
import { api, BASE_URL } from '../../services/api';
import { resolveImageUrl } from '../../utils/imageUrl';
import { useCurrency } from '../../context/CurrencyContext';
import { useConfig } from '../../context/ConfigContext';
import logo from '../../assets/LOGO_DON_FILETE.png';

const SidebarContent = ({ user, activeTab, onNavigate, onLogout, pendingCount, setIsMobileMenuOpen, dynamicLogoUrl }) => (
    <>
        <div className="p-8 border-b border-brand-brown-light/20 flex flex-col items-center gap-4">
            <img 
                src={dynamicLogoUrl ? resolveImageUrl(dynamicLogoUrl) : logo} 
                alt="Don Filete" 

                className="h-20 w-auto object-contain hover:scale-105 transition-transform duration-500 drop-shadow-xl" 
            />
            <span className="text-[10px] text-brand-orange font-bold uppercase tracking-[0.3em] bg-brand-orange/10 px-3 py-1 rounded-full border border-brand-orange/20 shadow-sm shadow-orange-500/10">
                {user?.role === 'EMPLOYEE' ? 'Empleado' : 'Panel Admin'}
            </span>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
            <p className="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mb-2 mt-4">Gestión</p>
            
            <NavItem 
                active={activeTab === 'dashboard'} 
                onClick={() => { onNavigate('dashboard'); setIsMobileMenuOpen(false); }} 
                icon={<FaChartLine />} 
                label="Menú Principal" 
            />
            <NavItem 
                active={activeTab === 'products'} 
                onClick={() => { onNavigate('products'); setIsMobileMenuOpen(false); }} 
                icon={<FaBoxOpen />} 
                label="Productos" 
            />
            <NavItem 
                active={activeTab === 'orders'} 
                onClick={() => { onNavigate('orders'); setIsMobileMenuOpen(false); }} 
                icon={<FaClipboardList />} 
                label="Pedidos" 
                badge={pendingCount > 0 ? pendingCount : null}
            />
            
            {(user?.role === 'ADMIN' || user?.role === 'OWNER') && (
                <>
                    <NavItem 
                        active={activeTab === 'categories'} 
                        onClick={() => { onNavigate('categories'); setIsMobileMenuOpen(false); }} 
                        icon={<FaTag />} 
                        label="Categorías" 
                    />
                     <NavItem 
                        active={activeTab === 'customers'} 
                        onClick={() => { onNavigate('customers'); setIsMobileMenuOpen(false); }} 
                        icon={<FaUsers />} 
                        label="Clientes" 
                    />
                    <NavItem 
                        active={activeTab === 'employees'} 
                        onClick={() => { onNavigate('employees'); setIsMobileMenuOpen(false); }} 
                        icon={<FaUserTie />} 
                        label="Empleados" 
                    />

                    <p className="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mb-2 mt-4">Sistema</p>
                    <NavItem 
                        active={activeTab === 'settings'} 
                        onClick={() => { onNavigate('settings'); setIsMobileMenuOpen(false); }} 
                        icon={<FaCog />} 
                        label="Configuración" 
                    />
                </>
            )}

            <p className="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mb-2 mt-4">Personal</p>
            <NavItem 
                active={activeTab === 'profile'} 
                onClick={() => { onNavigate('profile'); setIsMobileMenuOpen(false); }} 
                icon={<FaUserCircle />} 
                label="Mi Perfil" 
            />
        </nav>

        <div className="p-4 border-t border-brand-brown-light/20 bg-black/20">
            <button 
                onClick={onLogout}
                className="flex items-center gap-3 text-brand-gray hover:text-red-400 transition-colors w-full px-4 py-3 rounded-xl hover:bg-red-500/10 font-medium"
            >
                <FaSignOutAlt /> Cerrar Sesión
            </button>
        </div>
    </>
);

export const AdminLayout = ({ children, activeTab, onNavigate, onLogout, onGoToClientView, user }) => {
    const { currency, setCurrency, bcvRate } = useCurrency();
    const { config } = useConfig();
    const [pendingCount, setPendingCount] = useState(0);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const tabNames = {
        dashboard: 'Menú Principal',
        products: 'Inventario de Productos',
        orders: 'Gestión de Pedidos',
        categories: 'Categorías de Productos',
        customers: 'Directorio de Clientes',
        employees: 'Gestión de Empleados',
        settings: 'Configuración del Sistema',
        profile: 'Mi Perfil de Usuario'
    };

    useEffect(() => {
        const fetchPendingOrders = async () => {
            try {
                const res = await api.get('/dashboard', { params: { period: 'today' } }); 
                if (res.data && res.data.pendingOrders !== undefined) {
                    setPendingCount(res.data.pendingOrders);
                }
            } catch (error) {
                console.warn("No se pudo cargar contador de pendientes admin:", error);
            }
        };

        fetchPendingOrders();
        const interval = setInterval(fetchPendingOrders, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white flex font-sans">
            <aside className="w-64 bg-brand-brown border-r border-brand-brown-light/20 flex-shrink-0 hidden md:flex flex-col shadow-2xl z-30 sticky top-0 h-screen">
                <SidebarContent user={user} activeTab={activeTab} onNavigate={onNavigate} onLogout={onLogout} pendingCount={pendingCount} setIsMobileMenuOpen={setIsMobileMenuOpen} dynamicLogoUrl={config?.logo_url} />
            </aside>

            <div className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ${isMobileMenuOpen ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'}`}>
                 <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
                 <div className={`absolute left-0 top-0 h-full w-3/4 max-w-xs bg-brand-brown shadow-2xl transition-transform duration-300 flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                      <button 
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="absolute top-4 right-4 text-brand-gray hover:text-white p-2 z-10"
                      >
                        <FaTimes size={24} />
                      </button>
                      <SidebarContent user={user} activeTab={activeTab} onNavigate={onNavigate} onLogout={onLogout} pendingCount={pendingCount} setIsMobileMenuOpen={setIsMobileMenuOpen} dynamicLogoUrl={config?.logo_url} />
                 </div>
            </div>

            <main className="flex-1 overflow-y-auto h-screen relative w-full">
                 <header className="bg-brand-brown/95 backdrop-blur-md border-b border-brand-brown-light/20 p-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden text-brand-orange p-2 hover:bg-brand-brown-light/10 rounded-lg transition-colors">
                            <FaBars size={24} />
                        </button>
                        <h1 className="text-xl md:text-2xl font-display font-bold px-1 ml-1 truncate max-w-[200px] sm:max-w-none">
                            {tabNames[activeTab] || 'Panel de Administración'}
                        </h1>
                    </div>
                    
                    <div className="flex items-center gap-4 px-4">
                        {/* Toggle Moneda Avanzado (Global Admin) */}
                        <div className="hidden md:flex items-center gap-2 bg-brand-brown-dark rounded-full border border-brand-brown-light/30 shadow-inner px-2">
                            <span className="text-xs text-brand-gray font-bold hidden lg:inline">Bs. {bcvRate ? Number(bcvRate).toFixed(2) : '...'}</span>
                            <div className="flex bg-black/50 rounded-full cursor-pointer p-1 scale-90">
                                <button 
                                    onClick={() => setCurrency('USD')} 
                                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${currency === 'USD' ? 'bg-brand-orange text-white' : 'text-brand-gray hover:text-white'}`}
                                >
                                    $ USD
                                </button>
                                <button 
                                    onClick={() => setCurrency('VES')} 
                                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${currency === 'VES' ? 'bg-brand-orange text-white' : 'text-brand-gray hover:text-white'}`}
                                >
                                    Bs VES
                                </button>
                            </div>
                        </div>

                        <button 
                            onClick={onGoToClientView}
                            className="flex items-center gap-2 bg-brand-brown-light/30 hover:bg-brand-orange border border-brand-brown-light/50 text-white px-4 py-2 rounded-full transition-all text-sm font-bold group shadow-md"
                        >
                            <FaEye className="text-brand-gray group-hover:text-white" />
                            <span className="hidden sm:inline">Ver Tienda</span>
                        </button>

                        <div className="w-10 h-10 rounded-full bg-brand-orange flex items-center justify-center font-bold text-white border-2 border-brand-brown-dark shadow-lg ring-2 ring-brand-brown/50 overflow-hidden">
                            {user?.profile_image_url ? (
                                <img src={resolveImageUrl(user.profile_image_url)} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <span>{user?.name?.charAt(0)}</span>
                            )}
                        </div>
                    </div>
                </header>

                <div className="p-4 md:p-8 max-w-7xl mx-auto pb-20">
                    {children}
                </div>
            </main>
        </div>
    );
};

const NavItem = ({ active, onClick, icon, label, badge }) => (
    <button 
        onClick={onClick} 
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-left relative ${
            active 
            ? 'bg-gradient-to-r from-brand-orange to-orange-600 text-white shadow-lg translate-x-1' 
            : 'text-brand-gray hover:bg-brand-brown-light/20 hover:text-white'
        }`}
    >
        <span className={active ? 'text-white' : 'text-brand-gray/70 group-hover:text-white'}>{icon}</span>
        {label}
        {badge && (
            <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
                active ? 'bg-white text-brand-orange' : 'bg-brand-orange text-white'
            }`}>
                {badge}
            </span>
        )}
    </button>
);
