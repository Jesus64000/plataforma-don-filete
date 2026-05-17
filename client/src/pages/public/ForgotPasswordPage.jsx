import React, { useState } from 'react';
import { api } from '../../services/api';
import { FaEnvelope, FaPaperPlane, FaArrowLeft } from 'react-icons/fa';
import logo from '../../assets/LOGO_DON_FILETE.png';

export const ForgotPasswordPage = ({ onBack }) => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('');

        try {
            await api.post('/auth/forgot-password', { email });
            setStatus('success');
            setMessage('¡Correo enviado! Revisa tu bandeja de entrada (y spam).');
        } catch (error) {
            setStatus('error');
            setMessage(error.response?.data?.message || 'Error al enviar la solicitud.');
        }
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark flex flex-col justify-center items-center p-4 font-sans text-brand-white">
            <div className="w-full max-w-md bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl relative overflow-hidden">
                <div className="text-center mb-8 flex flex-col items-center">
                    <img src={logo} alt="Don Filete" className="h-20 w-auto object-contain mb-4 opacity-80" />
                    <h2 className="text-2xl font-display font-bold mt-2 text-white">Recuperar Contraseña</h2>
                    <p className="text-brand-gray text-sm mt-1">Ingresa tu email para recibir el enlace de recuperación.</p>
                </div>

                {status === 'success' ? (
                    <div className="text-center space-y-6 animate-fade-in">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto text-green-500">
                            <FaPaperPlane className="text-3xl" />
                        </div>
                        <p className="text-green-400 font-bold">{message}</p>
                        <button 
                            onClick={onBack}
                            className="text-brand-gray hover:text-white underline text-sm"
                        >
                            Volver al Login
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-brand-gray ml-2">Email Registrado</label>
                            <div className="relative">
                                <FaEnvelope className="absolute top-4 left-4 text-brand-gray" />
                                <input 
                                    type="email" 
                                    required
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-orange outline-none transition-colors"
                                    placeholder="ejemplo@correo.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <p className="text-xs text-brand-gray/80 text-center mt-2">
                                💡 Tip: Si tu correo es de Gmail, puedes simplemente volver y usar el botón de <b>Iniciar sesión con Google</b>, ¡no necesitas recordar tu contraseña!
                            </p>
                        </div>

                        {status === 'error' && (
                            <p className="text-red-400 text-sm text-center bg-red-900/20 p-2 rounded-lg">{message}</p>
                        )}

                        <button 
                            type="submit" 
                            disabled={status === 'loading'}
                            className="w-full bg-brand-orange text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                        >
                            {status === 'loading' ? 'Enviando...' : 'Enviar Link de Recuperación'}
                        </button>

                        <button 
                            type="button"
                            onClick={onBack}
                            className="w-full text-brand-gray hover:text-white text-sm flex items-center justify-center gap-2"
                        >
                            <FaArrowLeft /> Volver
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};