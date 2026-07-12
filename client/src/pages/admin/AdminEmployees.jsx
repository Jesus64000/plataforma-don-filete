import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaUserPlus, FaUserTie, FaEnvelope, FaTrash, FaEdit, FaSearch, FaTimes, FaSave, FaUserShield, FaUserCog } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { resolveImageUrl } from '../../utils/imageUrl';

export const AdminEmployees = () => {
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        role: 'EMPLOYEE',
        password: '' // Solo requerido en creación
    });

    const loadEmployees = () => {
        api.get('/users/employees').then(res => setEmployees(res.data)).catch(console.error);
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    const handleOpenCreateModal = () => {
        setEditingEmployee(null);
        setFormData({
            full_name: '',
            email: '',
            role: 'EMPLOYEE',
            password: ''
        });
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (employee) => {
        setEditingEmployee(employee);
        setFormData({
            full_name: employee.full_name,
            email: employee.email,
            role: employee.role,
            password: '' // Dejar vacío si no se quiere cambiar
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id, name) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: `Vas a eliminar a ${name}. Esta acción no se puede deshacer.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e0592a',
            cancelButtonColor: '#5c483f',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            background: '#3a2d28',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/users/employees/${id}`);
                Swal.fire({
                    title: 'Eliminado',
                    text: 'El empleado ha sido eliminado.',
                    icon: 'success',
                    background: '#3a2d28',
                    color: '#fff',
                    confirmButtonColor: '#e0592a'
                });
                loadEmployees();
            } catch (error) {
                Swal.fire({
                    title: 'Error',
                    text: error.response?.data?.message || 'No se pudo eliminar',
                    icon: 'error',
                    background: '#3a2d28',
                    color: '#fff',
                    confirmButtonColor: '#e0592a'
                });
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const processedEmail = formData.email.trim() === '' 
                ? '' 
                : formData.email.includes('@donfilete.com') 
                    ? formData.email.trim() 
                    : `${formData.email.trim()}@donfilete.com`;

            const payload = {
                ...formData,
                email: processedEmail
            };

            if (editingEmployee) {
                // Editar
                await api.put(`/users/employees/${editingEmployee.id}`, payload);
                Swal.fire({
                    title: 'Actualizado',
                    text: 'Datos actualizados correctamente.',
                    icon: 'success',
                    background: '#3a2d28',
                    color: '#fff',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                // Crear
                if (!formData.password) {
                    Swal.fire({
                        title: 'Error',
                        text: 'La contraseña es obligatoria para nuevos empleados.',
                        icon: 'error',
                        background: '#3a2d28',
                        color: '#fff',
                        confirmButtonColor: '#e0592a'
                    });
                    return;
                }
                
                await api.post('/users/employees', payload);
                Swal.fire({
                    title: 'Creado',
                    text: 'Nuevo empleado registrado.',
                    icon: 'success',
                    background: '#3a2d28',
                    color: '#fff',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
            
            setIsModalOpen(false);
            loadEmployees();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: error.response?.data?.message || 'Ocurrió un error al guardar.',
                icon: 'error',
                background: '#3a2d28',
                color: '#fff',
                confirmButtonColor: '#e0592a'
            });
        }
    };

    const filteredEmployees = employees.filter(emp => 
        emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 font-sans text-brand-white bg-brand-brown-dark min-h-screen relative">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                     <h1 className="text-3xl font-display font-bold">Gestión de Personal</h1>
                     <p className="text-brand-gray text-sm mt-1">Administra usuarios con acceso al panel.</p>
                </div>
               
                <button 
                    onClick={handleOpenCreateModal}
                    className="flex items-center gap-2 bg-brand-orange hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-orange-500/20"
                >
                    <FaUserPlus /> Nuevo Empleado
                </button>
            </div>

            {/* SEARCH BAR */}
            <div className="mb-8 relative max-w-md">
                <input
                    type="text"
                    placeholder="Buscar empleado..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-brand-orange shadow-inner placeholder-brand-gray/50"
                />
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredEmployees.map(emp => (
                    <div key={emp.id} className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 shadow-lg relative group">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl overflow-hidden
                                ${emp.role === 'ADMIN' ? 'bg-gradient-to-br from-purple-600 to-indigo-600 shadow-purple-500/20' : 'bg-gradient-to-br from-blue-600 to-cyan-600 shadow-blue-500/20'}`}>
                                {emp.profile_image_url ? (
                                    <img src={resolveImageUrl(emp.profile_image_url)} alt={emp.full_name} className="w-full h-full object-cover" />
                                ) : (
                                    emp.role === 'ADMIN' ? <FaUserShield /> : <FaUserCog />
                                )}
                            </div>
                            
                            <div className="bg-black/30 text-xs px-2 py-1 rounded-md font-mono text-brand-gray border border-white/5">
                                {emp.role}
                            </div>
                        </div>

                        <div>
                            <h3 className="font-bold text-white text-lg leading-tight mb-1">{emp.full_name}</h3>
                            <p className="text-sm text-brand-gray flex items-center gap-2 mb-4">
                                <FaEnvelope className="text-brand-orange text-xs" /> {emp.email}
                            </p>
                            
                            <div className="border-t border-brand-brown-light/10 pt-4 flex justify-between items-center">
                                <span className="text-xs text-brand-gray">Registrado: {new Date(emp.created_at).toLocaleDateString()}</span>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleOpenEditModal(emp)}
                                        className="p-2 hover:bg-white/10 rounded-lg text-blue-400 transition-colors" title="Editar"
                                    >
                                        <FaEdit />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(emp.id, emp.full_name)}
                                        className="p-2 hover:bg-white/10 rounded-lg text-red-400 transition-colors" title="Eliminar"
                                    >
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredEmployees.length === 0 && (
                <div className="flex flex-col items-center justify-center p-12 text-brand-gray opacity-50">
                   <FaUserTie size={48} className="mb-4" />
                   <p className="text-lg">No se encontraron empleados.</p>
                </div>
            )}

            {/* MODAL CREAR / EDITAR */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-brand-brown w-full max-w-md rounded-2xl border border-brand-orange/30 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="p-6 border-b border-brand-brown-light/20 flex justify-between items-center bg-brand-brown-dark/50 rounded-t-2xl">
                            <h2 className="text-xl font-bold font-display text-white">
                                {editingEmployee ? 'Editar Empleado' : 'Nuevo Empleado'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-brand-gray hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors">
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-brand-gray uppercase mb-2">Nombre Completo</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl px-4 py-3 text-white focus:border-brand-orange focus:outline-none"
                                    placeholder="Ej. Juan Pérez"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-brand-gray uppercase mb-2">Nombre de Usuario (Email Corporativo)</label>
                                <div className="flex rounded-xl overflow-hidden border border-brand-brown-light/30 focus-within:border-brand-orange bg-brand-brown-dark">
                                    <input
                                        type="text"
                                        required
                                        value={formData.email.replace('@donfilete.com', '')}
                                        onChange={(e) => {
                                            let val = e.target.value;
                                            if (val.includes('@')) {
                                                val = val.split('@')[0];
                                            }
                                            const cleanVal = val.replace(/[^a-zA-Z0-9._-]/g, '').toLowerCase();
                                            setFormData({...formData, email: cleanVal});
                                        }}
                                        className="flex-1 bg-transparent px-4 py-3 text-white focus:outline-none"
                                        placeholder="Ej. juan"
                                    />
                                    <span className="bg-brand-brown-light/30 px-4 py-3 text-brand-gray font-bold text-sm flex items-center border-l border-brand-brown-light/20">
                                        @donfilete.com
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-brand-gray uppercase mb-2">Rol de Acceso</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl px-4 py-3 text-white focus:border-brand-orange focus:outline-none appearance-none"
                                >
                                    <option value="EMPLOYEE">Empleado (Acceso Básico)</option>
                                    <option value="ADMIN">Administrador (Acceso Total)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-brand-gray uppercase mb-2">
                                    {editingEmployee ? 'Nueva Contraseña (Opcional)' : 'Contraseña'}
                                </label>
                                <input
                                    type="password"
                                    required={!editingEmployee}
                                    value={formData.password}
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl px-4 py-3 text-white focus:border-brand-orange focus:outline-none"
                                    placeholder={editingEmployee ? 'Dejar vacío para mantener actual' : 'Mínimo 6 caracteres'}
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-transparent border border-brand-gray/30 text-brand-gray hover:text-white rounded-xl font-bold transition-colors">
                                    Cancelar
                                </button>
                                <button type="submit" className="flex-1 py-3 bg-brand-orange hover:bg-orange-600 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
                                    <FaSave /> Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
