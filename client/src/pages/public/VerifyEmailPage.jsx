import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaCheckCircle, FaTimesCircle, FaSpinner, FaEnvelopeOpenText } from 'react-icons/fa';
import logo from '../../assets/LOGO_DON_FILETE.png';

export const VerifyEmailPage = ({ token, onSuccess }) => {
    const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error' | 'resend-success' | 'resend-loading'
    const [message, setMessage] = useState('Verificando tu cuenta de Don Filete...');
    const [email, setEmail] = useState('');

    useEffect(() => {
        const verify = async () => {
            if (!token) {
                setStatus('error');
                setMessage('Token de verificación no proporcionado.');
                return;
            }

            try {
                // GET /auth/verify-email/:token
                const response = await api.get(`/auth/verify-email/${token}`);
                setStatus('success');
                setMessage(response.data.message || '¡Tu cuenta ha sido verificada con éxito! 🎉');
            } catch (error) {
                // Si el error es 4xx, igual puede ser que la cuenta ya esté verificada
                const data = error.response?.data;
                if (data?.alreadyVerified) {
                    setStatus('success');
                    setMessage(data.message || '¡Tu cuenta ya está activa! Ya puedes iniciar sesión.');
                } else {
                    setStatus('error');
                    setMessage(data?.message || 'El enlace de verificación es inválido o ha expirado.');
                    if (data?.email) setEmail(data.email);
                }
            }
        };

        verify();
    }, [token]);

    const handleResend = async () => {
        if (!email) {
            // Si no tenemos el email guardado, preguntar al usuario
            const userEmail = prompt("Por favor, ingresa tu correo electrónico para reenviar el enlace:");
            if (!userEmail) return;
            setEmail(userEmail);
            await resendEmail(userEmail);
        } else {
            await resendEmail(email);
        }
    };

    const resendEmail = async (targetEmail) => {
        setStatus('resend-loading');
        try {
            const response = await api.post('/auth/resend-verification', { email: targetEmail });
            // Si la cuenta ya estaba verificada, mostrar pantalla de éxito directamente
            if (response.data?.alreadyVerified) {
                setStatus('success');
                setMessage(response.data.message || '¡Tu cuenta ya está activa! Ya puedes iniciar sesión.');
            } else {
                setStatus('resend-success');
                setMessage(response.data.message || 'Enlace de verificación reenviado con éxito. 📧');
            }
        } catch (error) {
            setStatus('error');
            setMessage(error.response?.data?.message || 'Error al reenviar el correo de verificación.');
        }
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark flex flex-col justify-center items-center p-4 font-sans text-brand-white">
            <div className="w-full max-w-md bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl relative overflow-hidden text-center">
                <div className="flex flex-col items-center mb-8">
                    <img src={logo} alt="Don Filete" className="h-20 w-auto object-contain mb-4 opacity-90" />
                    <h2 className="text-2xl font-display font-bold text-brand-orange">Confirmación de Cuenta</h2>
                </div>

                {status === 'loading' && (
                    <div className="space-y-6 animate-pulse">
                        <div className="w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center mx-auto text-brand-orange">
                            <FaSpinner className="text-3xl animate-spin" />
                        </div>
                        <p className="text-brand-gray text-base font-medium">{message}</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto text-green-500 shadow-lg shadow-green-500/10">
                            <FaCheckCircle className="text-3xl animate-bounce" />
                        </div>
                        <h3 className="text-xl font-bold text-white">¡Todo Listo, Socio! 🥩</h3>
                        <p className="text-brand-gray text-sm leading-relaxed">{message}</p>
                        
                        <button 
                            onClick={onSuccess}
                            className="w-full bg-gradient-to-r from-brand-orange to-orange-600 text-white py-3 rounded-xl font-bold hover:scale-[1.03] transition-all shadow-lg shadow-orange-500/20"
                        >
                            Iniciar Sesión
                        </button>
                    </div>
                )}

                {status === 'error' && (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto text-red-500 shadow-lg shadow-red-500/10">
                            <FaTimesCircle className="text-3xl" />
                        </div>
                        <h3 className="text-xl font-bold text-white">Hubo un Inconveniente</h3>
                        <p className="text-brand-gray text-sm leading-relaxed">{message}</p>

                        <div className="space-y-2 pt-2">
                            <button 
                                onClick={handleResend}
                                className="w-full bg-brand-brown-dark hover:bg-brand-brown-light/20 text-brand-orange border border-brand-orange/30 py-3 rounded-xl font-bold transition-all"
                            >
                                Reenviar Correo de Activación
                            </button>
                            <button 
                                onClick={onSuccess}
                                className="w-full text-brand-gray hover:text-white text-xs font-semibold underline py-2 block transition-all"
                            >
                                Volver al Iniciar Sesión
                            </button>
                        </div>
                    </div>
                )}

                {status === 'resend-loading' && (
                    <div className="space-y-6 animate-pulse">
                        <div className="w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center mx-auto text-brand-orange">
                            <FaSpinner className="text-3xl animate-spin" />
                        </div>
                        <p className="text-brand-gray text-base font-medium">Reenviando correo de confirmación...</p>
                    </div>
                )}

                {status === 'resend-success' && (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="w-16 h-16 bg-brand-orange/20 rounded-full flex items-center justify-center mx-auto text-brand-orange shadow-lg shadow-orange-500/10">
                            <FaEnvelopeOpenText className="text-3xl animate-pulse" />
                        </div>
                        <h3 className="text-xl font-bold text-white">¡Correo Enviado! 📧</h3>
                        <p className="text-brand-gray text-sm leading-relaxed">{message}</p>
                        
                        <button 
                            onClick={onSuccess}
                            className="w-full bg-gradient-to-r from-brand-orange to-orange-600 text-white py-3 rounded-xl font-bold hover:scale-[1.03] transition-all shadow-lg shadow-orange-500/20"
                        >
                            Ir al Inicio de Sesión
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
