import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaSave, FaStore, FaWhatsapp, FaImage, FaToggleOn, FaToggleOff } from 'react-icons/fa';

export const AdminSettings = () => {
    const [config, setConfig] = useState({
        hero_title: '',
        hero_subtitle: '',
        hero_badge: '',
        hero_description: '',
        whatsapp_number: '',
        hero_image_url: ''
    });
    const [newImage, setNewImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/config').then(res => {
            const data = res.data;
            setConfig({ ...data }); // Quitamos is_open
            setPreview(data.hero_image_url);
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('is_open', 1); // SIEMPRE ABIERTO
        formData.append('hero_title', config.hero_title);
        formData.append('hero_subtitle', config.hero_subtitle);
        formData.append('hero_badge', config.hero_badge);
        formData.append('hero_description', config.hero_description);
        formData.append('whatsapp_number', config.whatsapp_number);
        if (newImage) formData.append('image', newImage);

        try {
            await api.put('/config', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
            alert("¡Configuración guardada!");
        } catch (error) {
            alert("Error al guardar");
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setNewImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    return (
        <div className="p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen">
            <h1 className="text-3xl font-display font-bold mb-8">Configuración de Tienda</h1>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* 1. CONTROL OPERATIVO - ELIMINADO */}
                {/* 2. APARIENCIA (Marketing) + CONFIG GRL */}
                <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 space-y-6">
                    <h3 className="font-bold text-xl flex items-center gap-2 border-b border-brand-brown-light/10 pb-4">
                        <FaImage className="text-brand-orange"/> Portada y Contacto
                    </h3>

                    <div className="relative group cursor-pointer border-2 border-dashed border-brand-brown-light/30 rounded-xl overflow-hidden hover:border-brand-orange transition-colors h-48">
                        {preview ? (
                            <img src={preview} alt="Hero" className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-brand-brown-dark/50">
                                <FaImage className="text-4xl text-brand-gray mb-2" />
                                <span className="text-brand-gray">Sin imagen actual</span>
                            </div>
                        )}
                        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <FaImage className="text-3xl mb-2 text-white" />
                            <span className="text-sm font-bold text-white shadow-black drop-shadow-md">Click para cambiar imagen</span>
                        </div>
                        <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-brand-gray uppercase">Etiqueta Superior (Badge)</label>
                            <input value={config.hero_badge} onChange={(e) => setConfig({...config, hero_badge: e.target.value})} className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none" placeholder="Ej: Calidad Premium Garantizada" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-brand-gray uppercase">Título Principal</label>
                            <input value={config.hero_title} onChange={(e) => setConfig({...config, hero_title: e.target.value})} className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-brand-gray uppercase">Subtítulo</label>
                            <input value={config.hero_subtitle} onChange={(e) => setConfig({...config, hero_subtitle: e.target.value})} className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-brand-gray uppercase">Descripción</label>
                            <textarea 
                                value={config.hero_description} 
                                onChange={(e) => setConfig({...config, hero_description: e.target.value})} 
                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white focus:border-brand-orange outline-none h-24 resize-none"
                                placeholder="Escribe aquí la descripción principal..."
                            />
                        </div>
                         <div>
                            <label className="text-xs font-bold text-brand-gray uppercase ml-1 flex items-center gap-2">
                                <FaWhatsapp /> WhatsApp de Pedidos
                            </label>
                            <input 
                                value={config.whatsapp_number} 
                                onChange={(e) => setConfig({...config, whatsapp_number: e.target.value})}
                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange mt-2" 
                            />
                            <p className="text-xs text-brand-gray mt-2">Número al que se enviarán los mensajes del checkout.</p>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <button disabled={loading} className="w-full bg-brand-orange hover:bg-orange-600 text-white py-4 rounded-xl font-bold shadow-lg transition-all flex justify-center items-center gap-2 disabled:opacity-50">
                        {loading ? 'Guardando...' : <><FaSave /> GUARDAR CONFIGURACIÓN</>}
                    </button>
                </div>
            </form>
        </div>
    );
};
