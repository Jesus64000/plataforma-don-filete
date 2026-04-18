import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import { resolveImageUrl } from '../../utils/imageUrl';
import { FaShoppingCart, FaBars, FaTimes, FaUserCircle, FaSearch } from 'react-icons/fa';

export const Navbar = ({ config, onNavigate, onUserClick, currentUser, onSearch }) => {

    const { totalItems, setIsCartOpen } = useCart();
    const { currency, setCurrency, bcvRate } = useCurrency(); // Extraer variables del context
    const [isMenuOpen, setIsMenuOpen] = useState(false); // Estado para menú móvil
    const [searchTerm, setSearchTerm] = useState('');

    const navLinks = [
        { label: 'Inicio', action: 'home' },
        { label: 'Catálogo', action: 'catalog' },
    ];

    const handleNav = (action) => {
        if (action === 'cart') {
            setIsCartOpen(true);
        } else {
            onNavigate(action);
        }
        setIsMenuOpen(false); // Cerrar menú al hacer click
    };

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        if(onSearch) onSearch(val);
    };

    return (
        <nav className="fixed w-full z-50 top-0 start-0 border-b border-brand-brown-light/20 bg-brand-brown-dark/95 backdrop-blur-md transition-all shadow-lg">
            <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4 gap-4">
                
                {/* 1. LOGO */}
                <button onClick={() => handleNav('home')} className="flex items-center space-x-3 rtl:space-x-reverse flex-shrink-0 hover:scale-105 transition-transform">
                    {config?.logo_url ? (
                        <img src={resolveImageUrl(config.logo_url)} className="h-10 object-contain" alt="Logo" />
                    ) : (

                        <span className="self-center text-2xl font-display font-bold whitespace-nowrap text-brand-orange drop-shadow-md">
                            DON FILETE
                        </span>
                    )}
                </button>

                {/* 2. SEARCH BAR (Responsive) */}
                <div className="order-3 w-full md:w-auto md:order-2 flex-grow max-w-md mx-auto md:mx-4">
                    <div className="relative group">
                        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                            <FaSearch className="w-4 h-4 text-brand-gray group-hover:text-brand-orange transition-colors" />
                        </div>
                        <input 
                            type="search" 
                            className="block w-full p-2.5 ps-10 text-sm text-white border border-brand-brown-light/30 rounded-full bg-brand-brown focus:ring-2 focus:ring-brand-orange focus:border-brand-orange placeholder-brand-gray/50 transition-all hover:bg-brand-brown-light/10 shadow-inner" 
                            placeholder="Buscar cortes, combos..." 
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />
                    </div>
                </div>

                {/* 3. BOTONES DERECHA (Carrito + Menu + User) */}
                <div className="flex order-2 md:order-3 space-x-2 md:space-x-4 items-center flex-shrink-0">
                    
                    {/* Toggle Moneda Avanzado (Global) */}
                    <div className="hidden md:flex items-center gap-3 bg-brand-brown-dark p-2 rounded-full border border-brand-brown-light/30 shadow-inner">
                        <span className="text-xs text-brand-gray font-bold pl-2">Tasa: Bs. {bcvRate ? Number(bcvRate).toFixed(2) : '...'}</span>
                        <div className="flex bg-black/50 rounded-full p-1 cursor-pointer">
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

                    {/* Carrito */}
                    <button onClick={() => handleNav('cart')} className="relative p-2 text-brand-orange hover:text-white transition-all transform hover:scale-110 group">
                        <FaShoppingCart size={22} className="drop-shadow-lg" />
                        {totalItems > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-lg border-2 border-brand-brown-dark animate-bounce-slow">
                                {totalItems}
                            </span>
                        )}
                    </button>

                    {/* Usuario (Desktop) */}
                    <button onClick={onUserClick} className="hidden md:flex items-center gap-2 bg-brand-brown hover:bg-brand-orange text-white font-bold py-2 px-4 rounded-full border border-brand-brown-light/30 transition-all text-sm shadow-md hover:shadow-orange-500/20 group">
                        {currentUser?.profile_image_url ? (
                            <img src={resolveImageUrl(currentUser.profile_image_url)} className="w-6 h-6 rounded-full object-cover border border-white/20" alt="Avatar" />
                        ) : (
                            <FaUserCircle size={18} className="group-hover:scale-110 transition-transform" />
                        )}
                        <span className="max-w-[100px] truncate">
                            {currentUser 
                                ? (currentUser.name || currentUser.full_name || 'Usuario').split(' ')[0] 
                                : 'Ingresar'}
                        </span>
                    </button>


                    {/* Botón Hamburguesa (Móvil) */}
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="inline-flex items-center p-2 w-10 h-10 justify-center text-brand-gray rounded-lg md:hidden hover:bg-brand-brown focus:outline-none focus:ring-2 focus:ring-brand-orange transition-colors"
                    >
                        {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                    </button>
                </div>

                {/* 4. LINKS (Desktop & Mobile) */}
                <div className={`items-center justify-between w-full md:flex md:w-auto md:order-1 ${isMenuOpen ? 'block' : 'hidden md:block'} order-4 md:order-2`}>
                   
                   {/* MOBILE MENU */}
                   <ul className="flex flex-col p-4 md:hidden mt-4 font-bold border border-brand-brown-light/20 rounded-2xl bg-brand-brown space-y-2 shadow-2xl">
                        {navLinks.map((link) => (
                            <li key={link.action}>
                                <button 
                                    onClick={() => handleNav(link.action)}
                                    className="block w-full text-left py-2 px-3 text-white rounded hover:bg-brand-orange transition-colors uppercase tracking-wide text-xs"
                                >
                                    {link.label}
                                </button>
                            </li>
                        ))}
                        <li className="pt-2 border-t border-brand-brown-light/20">
                            <button onClick={() => { onUserClick(); setIsMenuOpen(false); }} className="flex items-center gap-2 w-full text-left py-2 px-3 text-brand-orange font-bold">
                                <FaUserCircle /> {currentUser ? 'Mi Cuenta' : 'Iniciar Sesión'}
                            </button>
                        </li>
                   </ul>

                   {/* DESKTOP LINKS (Solo se ve en md+) */}
                   <ul className="hidden md:flex space-x-6 font-bold text-sm tracking-wide uppercase text-white/80">
                        {navLinks.map((link) => (
                            <li key={link.action}>
                                <button 
                                    onClick={() => handleNav(link.action)}
                                    className="hover:text-brand-orange transition-colors relative group"
                                >
                                    {link.label}
                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-orange transition-all group-hover:w-full"></span>
                                </button>
                            </li>
                        ))}
                   </ul>

                </div>
            </div>
        </nav>
    );
};