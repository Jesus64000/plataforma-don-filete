import React, { useState } from 'react';
import { api } from '../../services/api';
import { FaUser, FaLock, FaArrowRight } from 'react-icons/fa';
import logo from '../../assets/LOGO_DON_FILETE.png';
import { GoogleLogin } from '@react-oauth/google';

export const LoginPage = ({ onLoginSuccess, onRegisterClick, onForgotPassword, onBack }) => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showResendBtn, setShowResendBtn] = useState(false);
    const [resendStatus, setResendStatus] = useState(''); // 'loading' | 'success' | 'error'

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setShowResendBtn(false);
        setResendStatus('');
        setLoading(true);

        try {
            const response = await api.post('/auth/login', formData);
            const { token, user } = response.data;
            
            // Guardar sesión
            localStorage.setItem('don_filete_token', token);
            localStorage.setItem('don_filete_user', JSON.stringify(user));

            // ¡AQUÍ ESTÁ LA MAGIA! Pasamos el usuario a App.jsx para que decida dónde mandarlo
            onLoginSuccess(user);

        } catch (err) {
            if (err.response?.data?.requiresVerification) {
                setError(err.response.data.message || 'Por favor verifica tu correo para activar tu cuenta.');
                setShowResendBtn(true);
            } else {
                setError(err.response?.data?.message || 'Email o contraseña incorrectos.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleResendVerification = async () => {
        setResendStatus('loading');
        try {
            await api.post('/auth/resend-verification', { email: formData.email });
            setResendStatus('success');
        } catch (err) {
            setResendStatus('error');
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setLoading(true);
            const response = await api.post('/auth/google', { credential: credentialResponse.credential });
            const { token, user } = response.data;
            
            localStorage.setItem('don_filete_token', token);
            localStorage.setItem('don_filete_user', JSON.stringify(user));

            onLoginSuccess(user);
        } catch (err) {
            setError('Error al iniciar sesión con Google.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError('No se pudo iniciar sesión con Google.');
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark flex flex-col justify-center items-center p-4 font-sans text-brand-white">
            <div className="w-full max-w-md bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl relative overflow-hidden">
                {/* Decoración de fondo */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                <div className="text-center mb-8 flex flex-col items-center">
                    <img src={logo} alt="Don Filete" className="h-28 w-auto object-contain mb-6 drop-shadow-2xl hover:scale-105 transition-transform duration-500" />
                    <h2 className="text-2xl font-display font-bold mt-2 text-white">Bienvenido de nuevo</h2>
                    <p className="text-brand-gray text-sm mt-1 font-light">Ingresa tus credenciales para continuar</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-brand-gray ml-2">Email</label>
                        <div className="relative">
                            <FaUser className="absolute top-4 left-4 text-brand-gray" />
                            <input 
                                type="email" 
                                required
                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-orange outline-none transition-colors"
                                placeholder="tu@email.com"
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-brand-gray ml-2">Contraseña</label>
                        <div className="relative">
                            <FaLock className="absolute top-4 left-4 text-brand-gray" />
                            <input 
                                type="password" 
                                required
                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-orange outline-none transition-colors"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button type="button" onClick={onForgotPassword} className="text-xs text-brand-gray hover:text-brand-orange">
                            ¿Olvidaste tu contraseña?
                        </button>
                    </div>

                    {error && (
                        <div className="text-red-400 text-sm text-center bg-red-900/20 p-3 rounded-lg flex flex-col items-center gap-2">
                            <p>{error}</p>
                            {showResendBtn && (
                                <button 
                                    type="button" 
                                    onClick={handleResendVerification}
                                    disabled={resendStatus === 'loading'}
                                    className="bg-brand-orange hover:bg-orange-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all mt-1"
                                >
                                    {resendStatus === 'loading' ? 'Reenviando...' : 
                                     resendStatus === 'success' ? '¡Correo Reenviado! 📧' : 
                                     resendStatus === 'error' ? 'Error al reenviar' : 'Reenviar Enlace de Confirmación'}
                                </button>
                            )}
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-brand-orange text-white py-4 rounded-xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                    >
                        {loading ? 'Ingresando...' : <>Iniciar Sesión <FaArrowRight /></>}
                    </button>

                    <div className="flex items-center my-4">
                        <div className="flex-grow border-t border-brand-brown-light/30"></div>
                        <span className="mx-4 text-xs text-brand-gray uppercase tracking-widest">O</span>
                        <div className="flex-grow border-t border-brand-brown-light/30"></div>
                    </div>

                    <div className="flex justify-center w-full">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            theme="filled_black"
                            shape="pill"
                            width="100%"
                        />
                    </div>
                </form>

                <div className="mt-8 text-center space-y-4">
                    <p className="text-sm text-brand-gray">
                        ¿No tienes cuenta?{' '}
                        <button onClick={onRegisterClick} className="text-brand-orange font-bold hover:underline">
                            Regístrate aquí
                        </button>
                    </p>
                    <button onClick={onBack} className="text-xs text-brand-gray hover:text-white">
                        Volver a la tienda
                    </button>
                </div>
            </div>
        </div>
    );
};
