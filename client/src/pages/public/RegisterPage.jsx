import React, { useState } from 'react';
import { api } from '../../services/api';
import { FaUser, FaEnvelope, FaLock, FaIdCard } from 'react-icons/fa';
import logo from '../../assets/LOGO_DON_FILETE.png';
import { GoogleLogin } from '@react-oauth/google';

export const RegisterPage = ({ onRegisterAndLoginSuccess, onLoginClick, onBack }) => {
    const [formData, setFormData] = useState({ full_name: '', email: '', password: '', ci: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Por defecto, el backend asigna rol 'CUSTOMER' y ahora devuelve el token
            const response = await api.post('/auth/register', formData);
            
            const { token, user } = response.data;
            
            // Auto Login Instantáneo
            localStorage.setItem('don_filete_token', token);
            localStorage.setItem('don_filete_user', JSON.stringify(user));

            onRegisterAndLoginSuccess(user); 

        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrarse');
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const response = await api.post('/auth/google', { credential: credentialResponse.credential });
            const { token, user } = response.data;
            
            localStorage.setItem('don_filete_token', token);
            localStorage.setItem('don_filete_user', JSON.stringify(user));

            onRegisterAndLoginSuccess(user);
        } catch (err) {
            setError('Error al registrarse con Google.');
        }
    };

    const handleGoogleError = () => {
        setError('No se pudo registrar con Google.');
    };

    return (
        <div className="min-h-screen bg-brand-brown-dark flex flex-col justify-center items-center p-4 font-sans text-brand-white">
            <div className="w-full max-w-md bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl relative overflow-hidden">
                <div className="text-center mb-8 flex flex-col items-center">
                    <img src={logo} alt="Don Filete" className="h-20 w-auto object-contain mb-4 drop-shadow-lg opacity-90" />
                    <h2 className="text-2xl font-display font-bold text-brand-orange">Únete al Club del Asado 🔥</h2>
                    <p className="text-brand-gray text-sm mt-1">Crea tu cuenta en segundos</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative">
                        <FaUser className="absolute top-4 left-4 text-brand-gray" />
                        <input 
                            type="text" required placeholder="Nombre Completo"
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white outline-none focus:border-brand-orange"
                            onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                        />
                    </div>
                    <div className="relative">
                        <FaEnvelope className="absolute top-4 left-4 text-brand-gray" />
                        <input 
                            type="email" required placeholder="Email"
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white outline-none focus:border-brand-orange"
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                    </div>
                    <div className="relative">
                        <FaIdCard className="absolute top-4 left-4 text-brand-gray" />
                        <input 
                            type="text" required placeholder="Cédula"
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white outline-none focus:border-brand-orange"
                            onChange={(e) => setFormData({...formData, ci: e.target.value})}
                        />
                    </div>
                    <div className="relative">
                        <FaLock className="absolute top-4 left-4 text-brand-gray" />
                        <input 
                            type="password" required placeholder="Contraseña"
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white outline-none focus:border-brand-orange"
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                        />
                    </div>

                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                    <button type="submit" className="w-full bg-brand-orange text-white py-4 rounded-xl font-bold hover:bg-orange-600 shadow-lg shadow-orange-500/20">
                        Crear Cuenta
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
                            text="signup_with"
                        />
                    </div>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-sm text-brand-gray">
                        ¿Ya tienes cuenta?{' '}
                        <button onClick={onLoginClick} className="text-brand-orange font-bold hover:underline">Inicia Sesión</button>
                    </p>
                    <button onClick={onBack} className="text-xs text-brand-gray mt-4 hover:text-white">Cancelar</button>
                </div>
            </div>
        </div>
    );
};
