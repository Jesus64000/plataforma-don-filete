import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Swal from 'sweetalert2';
import { FaSave, FaStore, FaWhatsapp, FaImage, FaPalette, FaFont, FaFacebook, FaInstagram, FaTiktok, FaMapMarkerAlt, FaPhone, FaEnvelope, FaTag, FaLock, FaMoneyBillWave, FaSync } from 'react-icons/fa';
import { SketchPicker } from 'react-color';
import { useConfig } from '../../context/ConfigContext';
import { resolveImageUrl } from '../../utils/imageUrl';

// Reusable Style Control Component
const StyleControls = ({ label, sizeKey, colorKey, config, setConfig }) => {
    const [showColorPicker, setShowColorPicker] = useState(false);

    return (
        <div className="bg-brand-brown-dark/50 p-4 rounded-xl border border-brand-brown-light/10 mb-4 transition-all hover:border-brand-orange/30">
            <label className="text-xs font-bold text-white uppercase mb-3 block border-b border-brand-brown-light/10 pb-2 flex justify-between items-center">
                {label}
                <FaPalette className="text-brand-gray/50" />
            </label>
            <div className="grid grid-cols-2 gap-4">
                <div className="w-full">
                    <label className="text-[10px] text-brand-gray font-bold uppercase block mb-1">Tamaño</label>
                    <select 
                        value={config[sizeKey] || ''}
                        onChange={(e) => setConfig({...config, [sizeKey]: e.target.value})}
                        className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-lg p-2 text-white text-xs outline-none focus:border-brand-orange transition-colors"
                    >
                        <option value="xs">XS</option>
                        <option value="sm">SM</option>
                        <option value="md">MD (Normal)</option>
                        <option value="lg">LG</option>
                        <option value="xl">XL</option>
                        <option value="2xl">2XL</option>
                        <option value="3xl">3XL</option>
                        <option value="4xl">4XL</option>
                        <option value="5xl">5XL</option>
                        <option value="6xl">6XL</option>
                        <option value="7xl">7XL</option>
                    </select>
                </div>
                <div className="w-full relative">
                    <label className="text-[10px] text-brand-gray font-bold uppercase block mb-1">Color</label>
                    <button 
                        type="button"
                        className="w-full h-9 rounded-lg border border-brand-brown-light/30 cursor-pointer flex items-center justify-center gap-2 hover:border-brand-orange transition-colors bg-brand-brown"
                        onClick={() => setShowColorPicker(!showColorPicker)}
                    >
                        <div className="w-4 h-4 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: config[colorKey] || '#ffffff' }}></div>
                        <span className="text-xs font-mono text-brand-gray/80">{config[colorKey] || '#ffffff'}</span>
                    </button>
                    {showColorPicker && (
                        <div className="absolute z-50 top-full right-0 mt-2 shadow-2xl rounded-lg overflow-hidden border border-brand-brown-light/20">
                            <div className="fixed inset-0" onClick={() => setShowColorPicker(false)}></div>
                            <SketchPicker 
                                color={config[colorKey] || '#ffffff'}
                                onChange={(color) => setConfig({...config, [colorKey]: color.hex})}
                                disableAlpha
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Helper Component for consistent inputs
const InputGroup = ({ label, icon: Icon, value, onChange, placeholder = '' }) => (
    <div>
        <label className="text-xs font-bold text-brand-gray uppercase mb-1 flex items-center gap-2">
            {Icon && <Icon className="text-brand-orange" />} {label}
        </label>
        <input 
            value={value || ''} 
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none transition-colors shadow-inner"
            placeholder={placeholder}
        />
    </div>
);


// Componente de Cambio de Contraseña (Interno)
const PasswordChangeForm = () => {
    const [passData, setPassData] = useState({ current: '', new: '', confirm: '' });
    const [loading, setLoading] = useState(false);

    const handleChangePass = async (e) => {
        e.preventDefault();
        
        if (!passData.current || !passData.new) return alert("Completa los campos");
        if (passData.new !== passData.confirm) return alert("Las contraseñas nuevas no coinciden");
        if (passData.new.length < 6) return alert("La contraseña debe tener al menos 6 caracteres");

        setLoading(true);
        try {
            await api.post('/auth/change-password', {
                currentPassword: passData.current,
                newPassword: passData.new
            });
            alert("Contraseña actualizada con éxito ✅");
            setPassData({ current: '', new: '', confirm: '' });
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Error al cambiar contraseña");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleChangePass} className="space-y-6">
            <div>
                <label className="text-sm font-bold text-brand-gray mb-1 block">Contraseña Actual</label>
                <input 
                    type="password" 
                    value={passData.current}
                    onChange={e => setPassData({...passData, current: e.target.value})}
                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none placeholder-brand-gray/30"
                    placeholder="************"
                />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="text-sm font-bold text-brand-gray mb-1 block">Nueva Contraseña</label>
                    <input 
                        type="password" 
                        value={passData.new}
                        onChange={e => setPassData({...passData, new: e.target.value})}
                        className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none placeholder-brand-gray/30"
                        placeholder="Mínimo 6 caracteres"
                    />
                </div>
                <div>
                    <label className="text-sm font-bold text-brand-gray mb-1 block">Confirmar Nueva</label>
                    <input 
                        type="password" 
                        value={passData.confirm}
                        onChange={e => setPassData({...passData, confirm: e.target.value})}
                        className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none placeholder-brand-gray/30"
                        placeholder="Repite la nueva contraseña"
                    />
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <button 
                    type="button"
                    onClick={handleChangePass}
                    disabled={loading}
                    className="bg-brand-orange text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors disabled:opacity-50 shadow-lg flex items-center gap-2"
                >
                    {loading ? 'Actualizando...' : <><FaSave /> Actualizar Contraseña</>}
                </button>
            </div>
        </form>
    );
};

// COMPONENTE PRINCIPAL
export const AdminSettings = () => {
    const { refreshConfig } = useConfig();
    // ESTADOS
    const [activeTab, setActiveTab] = useState('identity'); // 'identity' | 'hero' | 'promo' | 'security'
    const [config, setConfig] = useState({
        hero_title: '',
        hero_subtitle: '',
        hero_badge: '',
        hero_description: '',
        whatsapp_number: '',
        hero_image_url: '',
        logo_url: '',
        
        // Styles - Hero
        hero_title_size: '5xl',
        hero_title_color: '#FFFFFF',
        hero_subtitle_size: 'xl',
        hero_subtitle_color: '#9ca3af',
        hero_badge_size: 'sm',
        hero_badge_color: '#ff7043',

        // Styles - Promo
        promo_title_size: '3xl',
        promo_title_color: '#FFFFFF',
        promo_subtitle_size: 'lg',
        promo_subtitle_color: '#e5e7eb',

        // Social & Contact
        facebook_url: '',
        instagram_url: '',
        tiktok_url: '',
        store_address: '',
        store_phone: '',
        promo_title: '',
        promo_subtitle: '',
        promo_image_url: '',
        promo_category_id: '',

        // BCV Rate
        bcv_rate: '',
        bcv_last_update: ''
    });
    
    // Estados para archivos
    const [heroFile, setHeroFile] = useState(null);
    const [promoFile, setPromoFile] = useState(null);
    const [logoFile, setLogoFile] = useState(null);
    
    // Previews
    const [heroPreview, setHeroPreview] = useState(null);
    const [promoPreview, setPromoPreview] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);

    // UX States
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        api.get('/config').then(res => {
            const data = res.data;
            setConfig({ 
                ...data, 
                // Defaults if missing to ensure controlled inputs
                hero_title_size: data.hero_title_size || '5xl',
                hero_title_color: data.hero_title_color || '#FFFFFF',
                hero_subtitle_size: data.hero_subtitle_size || 'xl',
                hero_subtitle_color: data.hero_subtitle_color || '#9ca3af',
                hero_badge_size: data.hero_badge_size || 'sm',
                hero_badge_color: data.hero_badge_color || '#ff7043',
                promo_title_size: data.promo_title_size || '3xl',
                promo_title_color: data.promo_title_color || '#FFFFFF',
                promo_subtitle_size: data.promo_subtitle_size || 'lg',
                promo_subtitle_color: data.promo_subtitle_color || '#e5e7eb',
                bcv_rate: data.bcv_rate || '',
                bcv_last_update: data.bcv_last_update || ''
            }); 
            setHeroPreview(resolveImageUrl(data.hero_image_url));
            setPromoPreview(resolveImageUrl(data.promo_image_url));
            setLogoPreview(resolveImageUrl(data.logo_url));
        });
        
        api.get('/categories').then(res => setCategories(res.data));
    }, []);

    const handleReset = async () => {
        const result = await Swal.fire({
            title: '¿Restablecer configuración?',
            text: '¿Estás seguro de restablecer TODO a los valores por defecto? Se perderán las fotos, colores y textos actuales.',
            icon: 'warning',
            iconColor: '#EF4444',
            showCancelButton: true,
            confirmButtonText: 'Sí, restablecer',
            cancelButtonText: 'Cancelar',
            background: '#2A1B12',
            color: '#F3F4F6',
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95',
                title: 'text-2xl font-display font-bold text-white mb-2',
                htmlContainer: 'text-brand-gray text-base mb-4',
                confirmButton: 'bg-red-600 px-8 py-3 rounded-xl font-bold text-white shadow-lg hover:scale-105 transition-all mx-2',
                cancelButton: 'bg-brand-brown-light/20 px-8 py-3 rounded-xl font-bold text-brand-gray hover:bg-brand-brown-light/40 transition-all mx-2',
                actions: 'mt-6'
            }
        });

        if (!result.isConfirmed) return;
        
        setLoading(true);
        try {
            const res = await api.post('/config/reset');
            setConfig(res.data.config);
            setLogoPreview(resolveImageUrl(res.data.config.logo_url));
            setHeroPreview(resolveImageUrl(res.data.config.hero_image_url));
            setPromoPreview(resolveImageUrl(res.data.config.promo_image_url));
            refreshConfig();
            
            Swal.fire({
                title: '¡Restablecido!',
                text: 'La configuración ha sido restablecida correctamente.',
                icon: 'success',
                iconColor: '#22c55e',
                timer: 1500,
                showConfirmButton: false,
                background: '#2A1B12',
                color: '#F3F4F6',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white mb-2',
                    htmlContainer: 'text-brand-gray text-sm'
                }
            });
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: 'Error',
                text: "Error al restablecer: " + (error.response?.data?.error || error.message),
                icon: 'error',
                iconColor: '#EF4444',
                background: '#2A1B12',
                color: '#F3F4F6',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white mb-2',
                    htmlContainer: 'text-brand-gray text-sm'
                }
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        // Base
        formData.append('is_open', 1); 
        formData.append('whatsapp_number', config.whatsapp_number);
        
        // Hero Content
        formData.append('hero_title', config.hero_title);
        formData.append('hero_subtitle', config.hero_subtitle);
        formData.append('hero_badge', config.hero_badge);
        formData.append('hero_description', config.hero_description);

        // Hero Styles
        formData.append('hero_title_size', config.hero_title_size);
        formData.append('hero_title_color', config.hero_title_color);
        formData.append('hero_subtitle_size', config.hero_subtitle_size);
        formData.append('hero_subtitle_color', config.hero_subtitle_color);
        formData.append('hero_badge_size', config.hero_badge_size);
        formData.append('hero_badge_color', config.hero_badge_color);

        // Social & Identity
        formData.append('facebook_url', config.facebook_url || '');
        formData.append('instagram_url', config.instagram_url || '');
        formData.append('tiktok_url', config.tiktok_url || '');
        formData.append('store_address', config.store_address || '');
        formData.append('store_phone', config.store_phone || '');
        formData.append('store_email', config.store_email || '');
        
        // Promo Content
        formData.append('promo_title', config.promo_title || '');
        formData.append('promo_subtitle', config.promo_subtitle || '');
        formData.append('promo_category_id', config.promo_category_id || '');

        // Promo Styles
        formData.append('promo_title_size', config.promo_title_size);
        formData.append('promo_title_color', config.promo_title_color);
        formData.append('promo_subtitle_size', config.promo_subtitle_size);
        formData.append('promo_subtitle_color', config.promo_subtitle_color);

        // Files
        if (heroFile) formData.append('hero_image', heroFile);
        if (promoFile) formData.append('promo_image', promoFile);
        if (logoFile) formData.append('logo', logoFile);

        try {
            const res = await api.put('/config', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
            if (res?.data?.config) {
                const updated = res.data.config;
                setConfig(prev => ({ ...prev, ...updated }));
                setHeroPreview(resolveImageUrl(updated.hero_image_url));
                setPromoPreview(resolveImageUrl(updated.promo_image_url));
                setLogoPreview(resolveImageUrl(updated.logo_url));
            }
            alert("¡Configuración guardada y actualizada correctamente!");
            refreshConfig();
        } catch (error) {
            console.error(error);
            alert("Error al guardar: " + (error.response?.data?.error || error.message));
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e, setFile, setPreview) => {
        const file = e.target.files[0];
        if (file) {
            setFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSyncBcv = async () => {
        setLoading(true);
        try {
            const res = await api.post('/config/bcv/sync');
            setConfig(prev => ({
                ...prev,
                bcv_rate: res.data.bcv_rate,
                bcv_last_update: new Date().toISOString()
            }));
            alert(res.data.message);
        } catch (error) {
            alert(error.response?.data?.error || "Error sincronizando tasa BCV");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateBcvManual = async () => {
        if (!config.bcv_rate) return alert("Ingrese una tasa válida");
        setLoading(true);
        try {
            const res = await api.put('/config/bcv', { bcv_rate: config.bcv_rate });
            setConfig(prev => ({
                ...prev,
                bcv_rate: res.data.bcv_rate,
                bcv_last_update: new Date().toISOString()
            }));
            alert(res.data.message);
        } catch (error) {
            alert(error.response?.data?.error || "Error actualizando tasa BCV");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen">
            <div className='flex flex-col md:flex-row justify-between items-center mb-8 gap-4'>
                <h1 className="text-3xl font-display font-bold text-white tracking-tight">Personalización y Contenido</h1>
                <div className="flex gap-4">
                    <button 
                        onClick={handleReset}
                        disabled={loading} 
                        className="bg-brand-brown-dark hover:bg-brand-brown-light border border-brand-brown-light/30 text-white px-6 py-3 rounded-full font-bold shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        {loading ? '...' : <><FaSync /> RESTABLECER DEFAULT</>}
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={loading} 
                        className="bg-brand-orange hover:bg-orange-600 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-orange-500/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
                    >
                        {loading ? 'Guardando...' : <><FaSave /> GUARDAR CAMBIOS</>}
                    </button>
                </div>
            </div>

            <div className='flex gap-4 mb-6 border-b border-brand-brown-light/20 overflow-x-auto pb-1'>
                {[
                    {id: 'identity', label: 'Marca y Contacto', icon: FaStore},
                    {id: 'hero', label: 'Portada (Hero)', icon: FaImage},
                    {id: 'promo', label: 'Promociones', icon: FaPalette},
                    {id: 'bcv', label: 'Moneda (BCV)', icon: FaMoneyBillWave},
                    {id: 'security', label: 'Seguridad', icon: FaLock},
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all whitespace-nowrap relative ${
                            activeTab === tab.id 
                            ? 'bg-brand-brown text-brand-orange shadow-inner' 
                            : 'text-brand-gray hover:text-white hover:bg-brand-brown/30'
                        }`}
                    >
                        <tab.icon className={activeTab === tab.id ? 'text-brand-orange' : ''} /> 
                        {tab.label}
                        {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-orange rounded-t-full"></div>
                        )}
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit} className="bg-brand-brown p-6 md:p-8 rounded-2xl border border-brand-brown-light/20 shadow-2xl">
                
                {/* --- TAB: IDENTIDAD --- */}
                {activeTab === 'identity' && (
                    <div className="space-y-8 animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2"><div className="w-1 h-6 bg-brand-orange rounded-full"></div> Logotipo</h3>
                                <div className="relative group cursor-pointer border-2 border-dashed border-brand-brown-light/30 rounded-xl overflow-hidden hover:border-brand-orange transition-colors h-64 bg-brand-brown-dark/50 flex items-center justify-center">
                                    {logoPreview ? (
                                        <img src={logoPreview} alt="Logo" className="max-w-[80%] max-h-[80%] object-contain drop-shadow-lg" />
                                    ) : (
                                        <div className="flex flex-col items-center text-brand-gray">
                                            <FaImage className="text-4xl mb-2 opacity-50" />
                                            <span>Click para subir Logo (PNG)</span>
                                        </div>
                                    )}
                                    <input type="file" onChange={(e) => handleFileChange(e, setLogoFile, setLogoPreview)} className="absolute inset-0 opacity-0 z-10 cursor-pointer" accept="image/*" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-white font-bold bg-brand-orange px-4 py-2 rounded-full shadow-lg">Cambiar Imagen</span>
                                    </div>
                                </div>
                                <p className="text-xs text-brand-gray text-center">Recomendado: PNG Transparente, 500x500px</p>
                            </div>

                            <div className="space-y-4">
                                <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2"><div className="w-1 h-6 bg-brand-orange rounded-full"></div> Contacto</h3>
                                <div className="space-y-3 bg-brand-brown-dark/30 p-4 rounded-xl">
                                    <InputGroup label="WhatsApp (Pedidos)" icon={FaWhatsapp} value={config.whatsapp_number} onChange={v => setConfig({...config, whatsapp_number: v})} placeholder="Ej: 58412..." />
                                    <InputGroup label="Teléfono Local" icon={FaPhone} value={config.store_phone} onChange={v => setConfig({...config, store_phone: v})} />
                                    <InputGroup label="Email" icon={FaEnvelope} value={config.store_email} onChange={v => setConfig({...config, store_email: v})} />
                                </div>
                                
                                <div className='mt-4'>
                                    <label className="text-xs font-bold text-brand-gray uppercase mb-1 flex items-center gap-2"><FaMapMarkerAlt className="text-brand-orange" /> Dirección Física</label>
                                    <div className='flex items-center gap-2 bg-brand-brown-dark rounded-lg border border-brand-brown-light/30 px-3 py-3 focus-within:border-brand-orange transition-colors shadow-inner'>
                                        <textarea 
                                            value={config.store_address || ''} 
                                            onChange={e => setConfig({...config, store_address: e.target.value})}
                                            className="bg-transparent border-none outline-none text-white text-sm w-full h-20 resize-none placeholder-brand-gray/50"
                                            placeholder="Ingresa la dirección completa del local..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-brand-brown-light/10 pt-6">
                            <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2"><div className="w-1 h-6 bg-brand-orange rounded-full"></div> Redes Sociales</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <InputGroup label="Facebook URL" icon={FaFacebook} value={config.facebook_url} onChange={v => setConfig({...config, facebook_url: v})} />
                                <InputGroup label="Instagram URL" icon={FaInstagram} value={config.instagram_url} onChange={v => setConfig({...config, instagram_url: v})} />
                                <InputGroup label="TikTok URL" icon={FaTiktok} value={config.tiktok_url} onChange={v => setConfig({...config, tiktok_url: v})} />
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TAB: HERO (PORTADA) --- */}
                {activeTab === 'hero' && (
                    <div className="space-y-8 animate-fade-in">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-4">
                                <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2"><div className="w-1 h-6 bg-brand-orange rounded-full"></div> Imagen de Fondo</h3>
                                <div className="relative group cursor-pointer border-2 border-dashed border-brand-brown-light/30 rounded-xl overflow-hidden hover:border-brand-orange transition-colors h-64 md:h-80 shadow-xl">
                                    {heroPreview ? (
                                        <img src={heroPreview} alt="Hero" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-brand-brown-dark/50">
                                            <span className="text-brand-gray">Sin imagen de fondo</span>
                                        </div>
                                    )}
                                    <input type="file" onChange={(e) => handleFileChange(e, setHeroFile, setHeroPreview)} className="absolute inset-0 opacity-0 z-10 cursor-pointer" accept="image/*" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-white font-bold bg-brand-orange px-4 py-2 rounded-full shadow-lg">Cambiar Fondo</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 bg-brand-brown-dark/20 p-4 rounded-xl border border-brand-brown-light/10">
                                    <div className="md:col-span-2">
                                        <InputGroup label="Texto Badge (Etiqueta Superior)" icon={FaTag} value={config.hero_badge} onChange={v => setConfig({...config, hero_badge: v})} placeholder="Ej: Calidad Premium" />
                                    </div>
                                    <InputGroup label="Título Principal" icon={FaFont} value={config.hero_title} onChange={v => setConfig({...config, hero_title: v})} />
                                    <InputGroup label="Subtítulo" icon={FaFont} value={config.hero_subtitle} onChange={v => setConfig({...config, hero_subtitle: v})} />
                                </div>
                                
                                <div className='mt-4'>
                                    <label className="text-xs font-bold text-brand-gray uppercase mb-1 block">Descripción Meta (SEO)</label>
                                    <textarea 
                                        value={config.hero_description || ''} 
                                        onChange={e => setConfig({...config, hero_description: e.target.value})}
                                        className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none h-20 resize-none shadow-inner"
                                        placeholder="Descripción breve para motores de búsqueda..."
                                    />
                                </div>
                            </div>

                            {/* Panel Lateral de Estilos */}
                            <div className="space-y-4 bg-brand-brown-dark/40 p-5 rounded-2xl h-fit border border-brand-brown-light/20 shadow-lg">
                                <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2 border-b border-brand-brown-light/20 pb-3">
                                    <FaPalette className="text-brand-orange" /> Estilos Visuales
                                </h3>
                                
                                <StyleControls 
                                    label="Estilo Badge" 
                                    sizeKey="hero_badge_size" 
                                    colorKey="hero_badge_color" 
                                    config={config} 
                                    setConfig={setConfig} 
                                />
                                
                                <StyleControls 
                                    label="Estilo Título" 
                                    sizeKey="hero_title_size" 
                                    colorKey="hero_title_color" 
                                    config={config} 
                                    setConfig={setConfig} 
                                />

                                <StyleControls 
                                    label="Estilo Subtítulo" 
                                    sizeKey="hero_subtitle_size" 
                                    colorKey="hero_subtitle_color" 
                                    config={config} 
                                    setConfig={setConfig} 
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TAB: PROMO --- */}
                {activeTab === 'promo' && (
                    <div className="space-y-8 animate-fade-in">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2"><div className="w-1 h-6 bg-brand-orange rounded-full"></div> Banner Promocional</h3>
                                <div className="relative group cursor-pointer border-2 border-dashed border-brand-brown-light/30 rounded-xl overflow-hidden hover:border-brand-orange transition-colors h-64 shadow-xl">
                                    {promoPreview ? (
                                        <img src={promoPreview} alt="Promo" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-brand-brown-dark/50">
                                            <span className="text-brand-gray">Sin imagen</span>
                                        </div>
                                    )}
                                    <input type="file" onChange={(e) => handleFileChange(e, setPromoFile, setPromoPreview)} className="absolute inset-0 opacity-0 z-10 cursor-pointer" accept="image/*" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-white font-bold bg-brand-orange px-4 py-2 rounded-full shadow-lg">Cambiar Imagen</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 mt-6">
                                    <h4 className="text-xs font-bold text-brand-gray uppercase mb-2">Personalización de Textos</h4>
                                    <StyleControls 
                                        label="Estilo Título Promo" 
                                        sizeKey="promo_title_size" 
                                        colorKey="promo_title_color" 
                                        config={config} 
                                        setConfig={setConfig} 
                                    />
                                    <StyleControls 
                                        label="Estilo Subtítulo Promo" 
                                        sizeKey="promo_subtitle_size" 
                                        colorKey="promo_subtitle_color" 
                                        config={config} 
                                        setConfig={setConfig} 
                                    />
                                </div>
                            </div>

                            <div className="space-y-6 pt-10">
                                <div className="bg-brand-brown-dark/30 p-6 rounded-xl border border-brand-brown-light/10 space-y-4">
                                    <h4 className="text-sm font-bold text-white uppercase border-b border-brand-brown-light/20 pb-2 mb-4">Contenido del Banner</h4>
                                    
                                    <InputGroup label="Texto Título" icon={FaFont} value={config.promo_title} onChange={v => setConfig({...config, promo_title: v})} />
                                    <InputGroup label="Texto Subtítulo" icon={FaFont} value={config.promo_subtitle} onChange={v => setConfig({...config, promo_subtitle: v})} />
                                    
                                    <div className="mt-4">
                                        <label className="text-xs font-bold text-brand-gray uppercase mb-1 block">Categoría Destino (Link)</label>
                                        <select 
                                            value={config.promo_category_id || ''} 
                                            onChange={(e) => setConfig({...config, promo_category_id: e.target.value})}
                                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none shadow-inner"
                                        >
                                            <option value="">-- Selecciona una categoría --</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                        <p className="text-[10px] text-brand-gray mt-2 ml-1">Al hacer clic en el banner, el usuario será llevado a esta categoría.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TAB: BCV --- */}
                {activeTab === 'bcv' && (
                    <div className="animate-fade-in max-w-2xl mx-auto">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-brand-orange/20 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-orange">
                                <FaMoneyBillWave className="text-3xl" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Tasa de Cambio BCV</h2>
                            <p className="text-brand-gray text-sm">Gestiona la tasa oficial para mostrar precios en Bolívares.</p>
                        </div>
                        
                        <div className="bg-brand-brown-dark/30 p-8 rounded-2xl border border-brand-brown-light/10 shadow-xl space-y-6">
                           
                           <div className="bg-brand-brown p-6 rounded-xl border border-brand-brown-light/20 flex flex-col md:flex-row items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-bold text-brand-gray">Tasa Actual Registrada:</p>
                                    <p className="text-3xl font-display font-bold text-white">
                                        Bs. {config.bcv_rate ? parseFloat(config.bcv_rate).toFixed(2) : '0.00'}
                                    </p>
                                    <p className="text-xs text-brand-gray mt-1">
                                        Última act: {config.bcv_last_update ? new Date(config.bcv_last_update).toLocaleString('es-VE') : 'Desconocida'}
                                    </p>
                                </div>
                                
                                <button 
                                    type="button"
                                    onClick={handleSyncBcv}
                                    disabled={loading}
                                    className="bg-brand-orange text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors flex items-center gap-2 shadow-lg disabled:opacity-50"
                                >
                                    <FaSync className={loading ? 'animate-spin' : ''} />
                                    Sincronizar API
                                </button>
                           </div>

                           <div className="border-t border-brand-brown-light/10 pt-6">
                                <h3 className="text-sm font-bold text-white mb-4">Actualización Manual (Plan B)</h3>
                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <input 
                                            type="number"
                                            step="0.01"
                                            value={config.bcv_rate || ''}
                                            onChange={e => setConfig({...config, bcv_rate: e.target.value})}
                                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none"
                                            placeholder="Ej: 36.25"
                                        />
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={handleUpdateBcvManual}
                                        disabled={loading}
                                        className="bg-brand-brown-light/20 text-white px-6 py-3 rounded-lg hover:bg-brand-brown-light/40 transition-colors font-bold"
                                    >
                                        Guardar Manual
                                    </button>
                                </div>
                           </div>
                        </div>
                    </div>
                )}

                {/* --- TAB: SEGURIDAD --- */}
                {activeTab === 'security' && (
                    <div className="animate-fade-in max-w-2xl mx-auto">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-brand-orange/20 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-orange">
                                <FaLock className="text-3xl" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Seguridad de la Cuenta</h2>
                            <p className="text-brand-gray text-sm">Actualiza tu contraseña de acceso al panel administrativo.</p>
                        </div>
                        
                        <div className="bg-brand-brown-dark/30 p-8 rounded-2xl border border-brand-brown-light/10 shadow-xl">
                           <PasswordChangeForm />
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
};
