import React, { useState } from 'react';
import { api } from '../../services/api';
import { FaUser, FaEnvelope, FaLock, FaIdCard } from 'react-icons/fa';
import logo from '../../assets/LOGO_DON_FILETE.png';
import { GoogleLogin } from '@react-oauth/google';

export const RegisterPage = ({ onRegisterAndLoginSuccess, onLoginClick, onBack }) => {
    const [formData, setFormData] = useState({ full_name: '', email: '', password: '' });
    const [ciPrefix, setCiPrefix] = useState('V');
    const [ciNumber, setCiNumber] = useState('');
    const [error, setError] = useState('');
    const [isRegistered, setIsRegistered] = useState(false);

    const validatePasswordStrength = (password) => {
        if (!password || password.length < 10) {
            return "La contraseña debe tener al menos 10 caracteres.";
        }
        if (!/[A-Za-z]/.test(password)) {
            return "La contraseña debe contener al menos una letra.";
        }
        if (!/[0-9]/.test(password)) {
            return "La contraseña debe contener al menos un número.";
        }
        if (!/[^A-Za-z0-9]/.test(password)) {
            return "La contraseña debe contener al menos un carácter especial (ej. !, @, #, $, %, etc.).";
        }
        return null;
    };

    const handleCiChange = (e) => {
        const cleanVal = e.target.value.replace(/\D/g, ''); // Solo números
        setCiNumber(cleanVal);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.email && formData.email.toLowerCase().endsWith('@donfilete.com')) {
            setError("No se permite registrar cuentas externas con el dominio corporativo @donfilete.com.");
            return;
        }

        const pwdError = validatePasswordStrength(formData.password);
        if (pwdError) {
            setError(pwdError);
            return;
        }

        if (!ciNumber) {
            setError("Por favor ingresa tu número de cédula.");
            return;
        }

        const combinedCI = `${ciPrefix}-${ciNumber}`;

        try {
            await api.post('/auth/register', {
                ...formData,
                ci: combinedCI
            });
            setIsRegistered(true);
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

    if (isRegistered) {
        return (
            <div className="min-h-screen bg-brand-brown-dark flex flex-col justify-center items-center p-4 font-sans text-brand-white">
                <div className="w-full max-w-md bg-brand-brown p-8 rounded-3xl border border-brand-brown-light/20 shadow-2xl relative overflow-hidden text-center space-y-6 animate-fadeIn">
                    <div className="w-16 h-16 bg-brand-orange/20 rounded-full flex items-center justify-center mx-auto text-brand-orange shadow-lg shadow-orange-500/10">
                        <FaEnvelope className="text-3xl animate-pulse" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-brand-orange">¡Registro Exitoso! 🚀</h2>
                    <p className="text-brand-gray text-sm leading-relaxed">
                        Hemos enviado un enlace de confirmación a tu correo electrónico. 
                        Por favor, revisa tu bandeja de entrada (y la carpeta de spam o promociones) para activar tu cuenta.
                    </p>
                    <button 
                        onClick={onLoginClick}
                        className="w-full bg-gradient-to-r from-brand-orange to-orange-600 text-white py-3.5 rounded-xl font-bold hover:scale-[1.02] transition-all shadow-lg"
                    >
                        Ir al Inicio de Sesión
                    </button>
                </div>
            </div>
        );
    }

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
                    
                    {/* Cédula con desplegable de Nacionalidad/Tipo */}
                    <div className="flex gap-2">
                        <div className="w-1/3 relative">
                            <select 
                                value={ciPrefix} 
                                onChange={(e) => setCiPrefix(e.target.value)}
                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 px-3 text-white outline-none focus:border-brand-orange appearance-none cursor-pointer text-center font-bold"
                            >
                                <option value="V" className="bg-brand-brown text-white">V</option>
                                <option value="E" className="bg-brand-brown text-white">E</option>
                                <option value="J" className="bg-brand-brown text-white">J</option>
                            </select>
                            <span className="absolute right-3 top-4 pointer-events-none text-brand-gray text-xs">▼</span>
                        </div>
                        <div className="w-2/3 relative">
                            <FaIdCard className="absolute top-4 left-4 text-brand-gray" />
                            <input 
                                type="text" required placeholder="Cédula (Solo números)"
                                value={ciNumber}
                                onChange={handleCiChange}
                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 pr-4 text-white outline-none focus:border-brand-orange font-mono"
                            />
                        </div>
                    </div>

                    <div className="relative">
                        <FaLock className="absolute top-4 left-4 text-brand-gray" />
                        <input 
                            type="password" required placeholder="Contraseña (Mín. 10 caracteres)"
                            className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl py-3 pl-10 text-white outline-none focus:border-brand-orange"
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                        />
                    </div>

                    {error && (
                        <p className="text-red-400 text-xs text-center bg-red-900/20 p-2.5 rounded-lg border border-red-500/10">
                            {error}
                        </p>
                    )}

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
