import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaLock, FaCheckCircle, FaArrowRight } from 'react-icons/fa';
import logo from '../../assets/LOGO_DON_FILETE.png';

// Importamos useParams de una manera "hacky" o asumimos que se pasa via prop si usamos router custom en App.jsx
// Pero como App.jsx parece usar un router custom basado en estado ("currentView"), 
// necesitamos que App.jsx extraiga el token de la URL y se lo pase a este componente.
// OJO: Si usáramos react-router-dom sería useParams(), pero viendo App.jsx parece ser SPA manual.
// Revisaremos App.jsx para ver cómo maneja el routing. Si no hay router, leeremos window.location.

export const ResetPasswordPage = ({ token, onSuccess }) => {
    const [passData, setPassData] = useState({ new: '', confirm: '' });
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (passData.new !== passData.confirm) {
            setStatus('error');
            setMessage('Las contraseñas no coinciden');
            return;
        }

        const validatePasswordStrength = (password) => {
            if (!password || password.length < 10) return "La contraseña debe tener al menos 10 caracteres.";
            if (!/[A-Za-z]/.test(password)) return "La contraseña debe contener al menos una letra.";
            if (!/[0-9]/.test(password)) return "La contraseña debe contener al menos un número.";
            if (!/[^A-Za-z0-9]/.test(password)) return "La contraseña debe contener al menos un carácter especial (ej. !, @, #, $, etc.).";
            return null;
        };

        const pwdError = validatePasswordStrength(passData.new);
        if (pwdError) {
            setStatus('error');
            setMessage(pwdError);
            return;
        }

        setStatus('loading');
        
        try {
            // PUT /auth/reset-password/:token
            await api.put(`/auth/reset-password/${token}`, { password: passData.new });
            setStatus('success');
            setMessage('¡Contraseña restablecida con éxito!');
            setTimeout(() => {
                onSuccess(); // Debería llevar al login
            }, 3000);
        } catch (error) {
            setStatus('error');
            setMessage(error.response?.data?.message || 'El enlace es inválido o ha expirado.');
        }
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark flex flex-col justify-center items-center p-4 font-sans text-brand-white">
            <div className="w-full max-w-md bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl relative overflow-hidden">
                <div className="text-center mb-8 flex flex-col items-center">
                    <img src={logo} alt="Don Filete" className="h-20 w-auto object-contain mb-4 opacity-80" />
                    <h2 className="text-2xl font-display font-bold mt-2 text-white">Nueva Contraseña</h2>
                    <p className="text-brand-gray text-sm mt-1">Ingresa tu nueva clave segura.</p>
                </div>

                {status === 'success' ? (
                    <div className="text-center space-y-6 animate-fade-in">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto text-green-500">
                            <FaCheckCircle className="text-3xl" />
                        </div>
                        <h3 className="text-xl font-bold text-white">¡Todo listo!</h3>
                        <p className="text-brand-gray">Tu contraseña ha sido actualizada. Redirigiendo al login...</p>
                        <button 
                            onClick={onSuccess}
                            className="bg-brand-orange text-white px-6 py-2 rounded-lg font-bold hover:bg-orange-600 transition-colors"
                        >
                            Ir al Login ahora
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-brand-gray ml-2">Nueva Contraseña</label>
                            <div className="relative">
                                <FaLock className="absolute top-4 left-4 text-brand-gray" />
                                <input 
                                    type="password" 
                                    required
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-orange outline-none transition-colors"
                                    placeholder="Mín. 10 caracteres, letras, números y símbolos"
                                    value={passData.new}
                                    onChange={(e) => setPassData({...passData, new: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-brand-gray ml-2">Confirmar</label>
                            <div className="relative">
                                <FaLock className="absolute top-4 left-4 text-brand-gray" />
                                <input 
                                    type="password" 
                                    required
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-orange outline-none transition-colors"
                                    placeholder="Repite la contraseña"
                                    value={passData.confirm}
                                    onChange={(e) => setPassData({...passData, confirm: e.target.value})}
                                />
                            </div>
                        </div>

                        {status === 'error' && (
                            <p className="text-red-400 text-sm text-center bg-red-900/20 p-2 rounded-lg animate-pulse">{message}</p>
                        )}

                        <button 
                            type="submit" 
                            disabled={status === 'loading'}
                            className="w-full bg-brand-orange text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 mt-4"
                        >
                            {status === 'loading' ? 'Guardando...' : 'Restablecer Contraseña'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};