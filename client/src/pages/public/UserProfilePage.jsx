import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

export const UserProfilePage = () => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [formData, setFormData] = useState({
        full_name: '',
        ci: '',
        phone: '',
        address: ''
    });

    const fetchMyData = async () => {
        try {
            const res = await api.get('/users/profile');
            setFormData({
                full_name: res.data.full_name || '', // Usamos el nombre de tu tabla
                ci: res.data.ci || '', // El backend ya nos lo mandó como 'ci' gracias al truco
                phone: res.data.phone || '',
                address: res.data.address || ''
            });
            // Guardar en localStorage para uso offline/rápido
            localStorage.setItem('don_filete_user', JSON.stringify(res.data));
        } catch (err) { 
            console.error(err); 
        }
    };

    useEffect(() => {
        fetchMyData();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        try {
            const res = await api.put('/users/profile', formData);
            setMessage({ type: 'success', text: res.data.message });
            // Actualizar localStorage con la respuesta
            if (res.data.user) {
                localStorage.setItem('don_filete_user', JSON.stringify(res.data.user));
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Error al actualizar perfil' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark text-white pt-24 pb-12 px-4">
            <div className="container mx-auto max-w-lg">
                <h1 className="text-3xl font-display font-bold mb-8 text-center text-brand-orange">Mi Perfil</h1>
                
                {message && (
                    <div className={`p-4 mb-6 rounded-lg text-center ${message.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="bg-brand-brown p-8 rounded-2xl border border-brand-brown-light/20 space-y-6 shadow-xl">
                    <div>
                        <label className="block text-sm font-bold text-brand-gray mb-2">Nombre Completo</label>
                        <input 
                            name="full_name" 
                            value={formData.full_name} 
                            onChange={handleChange} 
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white focus:border-brand-orange outline-none"
                            placeholder="Tu nombre"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-brand-gray mb-2">Cédula / Identificación</label>
                        <input 
                            name="ci" 
                            value={formData.ci} 
                            onChange={handleChange} 
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white focus:border-brand-orange outline-none"
                            placeholder="V-12345678"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-brand-gray mb-2">Teléfono</label>
                        <input 
                            name="phone" 
                            value={formData.phone} 
                            onChange={handleChange} 
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white focus:border-brand-orange outline-none"
                            placeholder="0414-..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-brand-gray mb-2">Dirección Principal</label>
                        <textarea 
                            name="address" 
                            value={formData.address} 
                            onChange={handleChange} 
                            className="w-full h-32 bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white focus:border-brand-orange outline-none resize-none"
                            placeholder="Av. Principal..."
                        ></textarea>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-brand-orange hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                </form>
            </div>
        </div>
    );
};
