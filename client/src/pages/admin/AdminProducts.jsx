import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes, FaCamera, FaStar } from 'react-icons/fa';

export const AdminProducts = ({ onBack }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categories, setCategories] = useState([]); // <--- NUEVO ESTADO
    
    // Estado del Modal (Formulario)
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);

    // Estado del Formulario
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', category_id: '', unit_type: 'KG', image: null, is_featured: 0
    });
    const [previewUrl, setPreviewUrl] = useState(null);

    // Cargar Productos
    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        fetchProducts(); 
        // Fetch de categorías
        api.get('/categories').then(res => {
            setCategories(res.data);
            // Si hay categorías, poner la primera por defecto en el form
            if(res.data.length > 0) setFormData(prev => ({...prev, category_id: res.data[0].id}));
        });
    }, []);

    // Manejar inputs del formulario
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    // Manejar subida de archivo
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, image: file });
            setPreviewUrl(URL.createObjectURL(file)); // Previsualización
        }
    };

    // ABRIR MODAL
    const openModal = (product = null) => {
        if (product) {
            setIsEditing(true);
            setCurrentProduct(product);
            setFormData({
                name: product.name,
                description: product.description,
                price: product.price,
                category_id: product.category_id,
                unit_type: product.unit_type,
                image: null,
                is_featured: product.is_featured ? 1 : 0
            });
            setPreviewUrl(product.image_url);
        } else {
            setIsEditing(false);
            setFormData({ name: '', description: '', price: '', category_id: categories.length > 0 ? categories[0].id : 1, unit_type: 'KG', image: null, is_featured: 0 });
            setPreviewUrl(null);
        }
        setShowModal(true);
    };

    // GUARDAR (Submit)
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Usamos FormData porque enviamos Archivos
        const data = new FormData();
        data.append('name', formData.name);
        data.append('description', formData.description);
        data.append('price', formData.price);
        data.append('category_id', formData.category_id);
        data.append('unit_type', formData.unit_type);
        data.append('is_featured', formData.is_featured ? 1 : 0);

        if (formData.image) data.append('image', formData.image);

        try {
            if (isEditing) {
                await api.put(`/products/${currentProduct.id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
            } else {
                await api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } });
            }
            setShowModal(false);
            fetchProducts(); // Recargar tabla
        } catch (error) {
            alert("Error al guardar");
        }
    };

    // BORRAR
    const handleDelete = async (id) => {
        if (window.confirm("¿Seguro que quieres borrar este corte?")) {
            await api.delete(`/products/${id}`);
            fetchProducts();
        }
    };

    // CAMBIAR STOCK (Switch)
    const toggleStock = async (product) => {
        const newStatus = product.stock_status === 'AVAILABLE' ? 'OUT_OF_STOCK' : 'AVAILABLE';
        await api.patch(`/products/${product.id}/stock`, { status: newStatus });
        fetchProducts();
    };

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="font-sans text-brand-white">
            {/* Header (Móvil y Desktop integrado) */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
               <div>
                    <h2 className="text-sm font-bold text-brand-orange uppercase tracking-wider mb-1">Tu Inventario</h2>
                    <p className="text-brand-gray text-sm">Gestiona tus cortes, precios y stock en tiempo real.</p>
               </div>
                <button 
                    onClick={() => openModal()}
                    className="bg-brand-orange text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-orange-600 shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-1 w-full md:w-auto justify-center"
                >
                    <FaPlus /> Nuevo Corte
                </button>
            </div>

            {/* Buscador */}
            <div className="mb-6 relative max-w-md">
                <FaSearch className="absolute top-3.5 left-4 text-brand-gray" />
                <input 
                    type="text" 
                    placeholder="Buscar por nombre..." 
                    className="w-full bg-brand-brown border border-brand-brown-light/30 rounded-xl py-3 pl-12 text-white outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all placeholder-brand-gray/50"
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Tabla */}
            <div className="bg-brand-brown rounded-2xl border border-brand-brown-light/20 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-brand-brown-dark/50 text-brand-gray uppercase text-xs font-bold border-b border-brand-brown-light/10">
                            <tr>
                                <th className="px-6 py-4 w-20">Foto</th>
                                <th className="px-6 py-4">Detalle</th>
                                <th className="px-6 py-4 text-center">Estado</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-brown-light/10 text-sm">
                            {filteredProducts.map(product => (
                                <tr key={product.id} className="hover:bg-brand-brown-light/5 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="w-12 h-12 rounded-lg bg-brand-brown-dark border border-brand-brown-light/20 overflow-hidden relative">
                                            {product.image_url ? (
                                                <img src={product.image_url} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-brand-gray text-xs">Sin Foto</div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-white text-base">{product.name}</div>
                                        <div className="text-brand-orange font-bold text-sm">${product.price} <span className="text-brand-gray text-xs font-normal">/ {product.unit_type}</span></div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button 
                                            onClick={() => toggleStock(product)}
                                            className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                                                product.stock_status === 'AVAILABLE' 
                                                ? 'bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20' 
                                                : 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20'
                                            }`}
                                        >
                                            {product.stock_status === 'AVAILABLE' ? 'DISPONIBLE' : 'AGOTADO'}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => openModal(product)} className="p-2 text-brand-gray hover:text-white hover:bg-brand-brown-light/20 rounded-lg transition-colors" title="Editar"><FaEdit /></button>
                                            <button onClick={() => handleDelete(product.id)} className="p-2 text-brand-gray hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Eliminar"><FaTrash /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                        <div className="text-center py-12 text-brand-gray">
                            <p>No se encontraron productos.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL (FORMULARIO) */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-brand-brown p-8 rounded-2xl w-full max-w-lg border border-brand-brown-light/30 shadow-2xl relative">
                        <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-brand-gray hover:text-white"><FaTimes size={20}/></button>
                        
                        <h2 className="text-2xl font-bold mb-6">{isEditing ? 'Editar Corte' : 'Nuevo Corte'}</h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Imagen Dropzone (Simulado) */}
                            <div className="border-2 border-dashed border-brand-brown-light/30 rounded-xl p-4 text-center hover:border-brand-orange transition-colors cursor-pointer relative bg-brand-brown-dark/30">
                                <input type="file" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                                {previewUrl ? (
                                    <img src={previewUrl} className="h-32 mx-auto rounded-lg object-cover" />
                                ) : (
                                    <div className="text-brand-gray py-4">
                                        <FaCamera className="mx-auto text-2xl mb-2" />
                                        <p className="text-sm">Click para subir foto</p>
                                    </div>
                                )}
                            </div>

                            <input name="name" value={formData.name} onChange={handleChange} placeholder="Nombre del Corte" className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white outline-none focus:border-brand-orange" required />
                            
                            <div className="grid grid-cols-2 gap-4">
                                <input name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} placeholder="Precio ($)" className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white outline-none focus:border-brand-orange" required />
                                <select name="unit_type" value={formData.unit_type} onChange={handleChange} className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white outline-none focus:border-brand-orange">
                                    <option value="KG">Por Kilo (KG)</option>
                                    <option value="UNIT">Por Unidad</option>
                                </select>
                            </div>

                            {/* Selector de Categoría DINÁMICO */}
                            <div>
                                <label className="text-xs font-bold text-brand-gray uppercase ml-1">Categoría</label>
                                <select 
                                    name="category_id" 
                                    value={formData.category_id} 
                                    onChange={handleChange} 
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white outline-none focus:border-brand-orange mt-1"
                                >
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Switch DESTACADO */}
                            <div className="flex items-center gap-3 bg-brand-brown-dark p-3 rounded-lg border border-brand-brown-light/30 mt-4 cursor-pointer" onClick={() => setFormData({...formData, is_featured: !formData.is_featured})}>
                                <div className={`w-10 h-6 rounded-full p-1 transition-colors ${formData.is_featured ? 'bg-brand-orange' : 'bg-gray-600'}`}>
                                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${formData.is_featured ? 'translate-x-4' : 'translate-x-0'}`} />
                                </div>
                                <span className="text-sm font-bold text-white flex items-center gap-2">
                                    <FaStar className={formData.is_featured ? "text-yellow-400" : "text-gray-500"} />
                                    ¿Destacar en Home?
                                </span>
                            </div>

                            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Descripción breve..." className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white outline-none focus:border-brand-orange h-24"></textarea>

                            <button type="submit" className="w-full bg-brand-orange text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition-colors">
                                {isEditing ? 'Guardar Cambios' : 'Crear Producto'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};