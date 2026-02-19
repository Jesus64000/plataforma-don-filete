import React, { useState, useEffect } from 'react';
import { FaChartLine, FaBoxOpen, FaClipboardList, FaUsers, FaSignOutAlt, FaEye, FaTag, FaCog } from 'react-icons/fa';
import { api } from '../../services/api';
import logo from '../../assets/LOGO_DON_FILETE.png';

// Layout Compartido para el Admin
export const AdminLayout = ({ children, activeTab, onNavigate, onLogout, onGoToClientView, user }) => {
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        const fetchPendingOrders = async () => {
            try {
                const res = await api.get('/dashboard', { params: { period: 'today' } }); 
                if (res.data && res.data.pendingOrders) {
                    setPendingCount(res.data.pendingOrders);
                }
            } catch (error) {
                // Silenciamos el error para no afectar la UI del layout
                console.warn("No se pudo cargar contador de pendientes admin:", error);
            }
        };

        // Fetch on mount
        fetchPendingOrders();
        
        // Polling cada 5 segundos para mantenerlo en tiempo real
        const interval = setInterval(fetchPendingOrders, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-brand-brown-dark text-brand-white flex font-sans">
            {/* SIDEBAR */}
            <aside className="w-64 bg-brand-brown border-r border-brand-brown-light/20 flex-shrink-0 hidden md:flex flex-col shadow-2xl z-10">
                <div className="p-8 border-b border-brand-brown-light/20 flex flex-col items-center gap-4">
                    <img src={logo} alt="Don Filete" className="h-20 w-auto object-contain hover:scale-105 transition-transform duration-500 drop-shadow-xl" />
                    <span className="text-[10px] text-brand-orange font-bold uppercase tracking-[0.3em] bg-brand-orange/10 px-3 py-1 rounded-full border border-brand-orange/20 shadow-sm shadow-orange-500/10">Panel Admin</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <p className="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mb-2 mt-4">Gestión</p>
                    
                    <NavItem 
                        active={activeTab === 'dashboard'} 
                        onClick={() => onNavigate('dashboard')} 
                        icon={<FaChartLine />} 
                        label="Dashboard" 
                    />
                    <NavItem 
                        active={activeTab === 'products'} 
                        onClick={() => onNavigate('products')} 
                        icon={<FaBoxOpen />} 
                        label="Productos" 
                    />
                    <NavItem 
                        active={activeTab === 'categories'} 
                        onClick={() => onNavigate('categories')} 
                        icon={<FaTag />} 
                        label="Categorías" 
                    />
                    <NavItem 
                        active={activeTab === 'orders'} 
                        onClick={() => onNavigate('orders')} 
                        icon={<FaClipboardList />} 
                        label="Pedidos" 
                        badge={pendingCount > 0 ? pendingCount : null}
                    />
                    <NavItem 
                        active={activeTab === 'customers'} 
                        onClick={() => onNavigate('customers')} 
                        icon={<FaUsers />} 
                        label="Clientes" 
                    />

                    <p className="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mb-2 mt-4">Sistema</p>
                    <NavItem 
                        active={activeTab === 'settings'} 
                        onClick={() => onNavigate('settings')} 
                        icon={<FaCog />} 
                        label="Configuración" 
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
            </aside>

            {/* CONTENIDO PRINCIPAL */}
            <main className="flex-1 overflow-y-auto h-screen relative">
                 {/* Header Superior Flotante dentro del Main */}
                 <header className="bg-brand-brown/80 backdrop-blur-md border-b border-brand-brown-light/20 p-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
                    <h1 className="text-2xl font-display font-bold px-4">{activeTab === 'dashboard' ? 'Resumen General' : activeTab === 'products' ? 'Inventario' : 'Panel'}</h1>
                    
                    <div className="flex items-center gap-4 px-4">
                        <button 
                            onClick={onGoToClientView}
                            className="flex items-center gap-2 bg-brand-brown-light/30 hover:bg-brand-orange border border-brand-brown-light/50 text-white px-4 py-2 rounded-full transition-all text-sm font-bold group shadow-md"
                        >
                            <FaEye className="text-brand-gray group-hover:text-white" />
                            <span className="hidden sm:inline">Ver Tienda</span>
                        </button>

                        <div className="w-10 h-10 rounded-full bg-brand-orange flex items-center justify-center font-bold text-white border-2 border-brand-brown-dark shadow-lg ring-2 ring-brand-brown/50">
                            {user?.name?.charAt(0)}
                        </div>
                    </div>
                </header>

                <div className="p-6 md:p-8 max-w-7xl mx-auto pb-20">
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
