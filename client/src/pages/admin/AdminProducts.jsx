import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes, FaCamera, FaStar, FaList, FaThLarge, FaFilter, FaArrowLeft, FaChevronDown, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { usePagination } from '../../hooks/usePagination';
import { useCurrency } from '../../context/CurrencyContext';
import { resolveImageUrl } from '../../utils/imageUrl';
import Swal from 'sweetalert2';
import { useConfig } from '../../context/ConfigContext';

// Configuración de categorías de productos cárnicos (se venderán estrictamente por KG)
const MEAT_CATEGORIES = ['Res', 'Pollo', 'Cerdo'];

export const AdminProducts = ({ onBack, user }) => {
    const { formatPrice } = useCurrency();
    const { config } = useConfig();
    const isFullAdmin = user?.role === 'ADMIN' || user?.role === 'OWNER';
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categories, setCategories] = useState([]); 
    const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    
    // Estado del Modal (Formulario)
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);

    // Estado del Formulario
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', category_id: '', unit_type: 'KG', image: null, is_featured: 0, is_active: 1
    });
    const [previewUrl, setPreviewUrl] = useState(null);

    // Cargar Productos
    const fetchProducts = async () => {
        setLoading(true); // Asegurar loading true al iniciar
        try {
            // Enviamos ?admin=true para ver productos ocultos
            const res = await api.get('/products?admin=true');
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
        }).catch(err => console.error(err));
    }, []);

    // Determinar si una categoría es cárnica
    const isMeatCategory = (categoryId) => {
        const cat = categories.find(c => Number(c.id) === Number(categoryId));
        if (!cat) return false;
        return MEAT_CATEGORIES.some(meatCat => meatCat.toLowerCase() === cat.name.trim().toLowerCase());
    };

    // Manejar inputs del formulario
    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'category_id') {
            const isMeat = isMeatCategory(value);
            setFormData(prev => ({
                ...prev,
                category_id: value,
                unit_type: isMeat ? 'KG' : prev.unit_type
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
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
                is_featured: product.is_featured ? 1 : 0,
                is_active: product.is_active !== undefined ? product.is_active : 1
            });
            setPreviewUrl(resolveImageUrl(product.image_url));
        } else {
            // NUEVO PRODUCTO
            setIsEditing(false);
            setFormData({ 
                name: '', 
                description: '', 
                price: '', 
                category_id: categories.length > 0 ? categories[0].id : 1, 
                unit_type: 'KG', 
                image: null, 
                // IMPORTANTE: is_featured debe ser 0 (No Destacado) por defecto
                is_featured: 0,
                is_active: 1
            });
            setPreviewUrl(null);
        }
        setShowModal(true);
    };

    // GUARDAR (Submit)
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const accentColor = config?.hero_badge_color || '#FF6B00';

        // Variables de comparación
        const oldName = isEditing ? currentProduct?.name : '';
        const newName = formData.name;
        const nameDisplay = isEditing && oldName !== newName
            ? `<span class="line-through text-red-400/80 mr-1.5">${oldName}</span> <span class="text-brand-orange">➡️</span> <span class="text-green-400 font-bold ml-1.5">${newName}</span>`
            : `<span class="text-white font-bold">${newName}</span>`;

        const oldPrice = isEditing ? Number(currentProduct?.price) : 0;
        const newPrice = Number(formData.price);
        const priceDisplay = isEditing && oldPrice !== newPrice
            ? `<span class="line-through text-red-400/80 mr-1.5">${formatPrice(oldPrice)}</span> <span class="text-brand-orange">➡️</span> <span class="text-green-400 font-bold ml-1.5">${formatPrice(newPrice)}</span>`
            : `<span class="text-white font-bold">${formatPrice(newPrice)}</span>`;

        const oldCategoryId = isEditing ? Number(currentProduct?.category_id) : null;
        const newCategoryId = Number(formData.category_id);
        const oldCategoryName = categories.find(c => Number(c.id) === oldCategoryId)?.name || 'General';
        const newCategoryName = categories.find(c => Number(c.id) === newCategoryId)?.name || 'General';
        const categoryDisplay = isEditing && oldCategoryId !== newCategoryId
            ? `<span class="line-through text-red-400/80 mr-1.5">${oldCategoryName}</span> <span class="text-brand-orange">➡️</span> <span class="text-green-400 font-bold ml-1.5">${newCategoryName}</span>`
            : `<span class="text-white font-bold">${newCategoryName}</span>`;

        const oldUnitType = isEditing ? currentProduct?.unit_type : '';
        const newUnitType = formData.unit_type;
        const translateUnit = (u) => u === 'KG' ? 'Venta por Kilogramo (KG)' : 'Venta por Unidad (UNIDAD)';
        const unitDisplay = isEditing && oldUnitType !== newUnitType
            ? `<span class="line-through text-red-400/80 mr-1.5">${translateUnit(oldUnitType)}</span> <span class="text-brand-orange">➡️</span> <span class="text-green-400 font-bold ml-1.5">${translateUnit(newUnitType)}</span>`
            : `<span class="text-white font-bold">${translateUnit(newUnitType)}</span>`;

        const oldFeatured = isEditing ? (currentProduct?.is_featured ? 1 : 0) : 0;
        const newFeatured = formData.is_featured ? 1 : 0;
        const featuredDisplay = isEditing && oldFeatured !== newFeatured
            ? `<span class="line-through text-red-400/80 mr-1.5">${oldFeatured ? 'Sí' : 'No'}</span> <span class="text-brand-orange">➡️</span> <span class="text-green-400 font-bold ml-1.5">${newFeatured ? 'Sí' : 'No'}</span>`
            : `<span class="${newFeatured ? 'text-green-400' : 'text-gray-400'} font-bold">${newFeatured ? 'Sí' : 'No'}</span>`;

        const oldActive = isEditing ? (currentProduct?.is_active !== undefined ? (currentProduct.is_active ? 1 : 0) : 1) : 1;
        const newActive = formData.is_active ? 1 : 0;
        const activeDisplay = isEditing && oldActive !== newActive
            ? `<span class="line-through text-red-400/80 mr-1.5">${oldActive ? 'Activo' : 'Inactivo'}</span> <span class="text-brand-orange">➡️</span> <span class="text-green-400 font-bold ml-1.5">${newActive ? 'Activo' : 'Inactivo'}</span>`
            : `<span class="${newActive ? 'text-green-400' : 'text-red-400'} font-bold">${newActive ? 'Activo' : 'Inactivo'}</span>`;

        const result = await Swal.fire({
            title: isEditing ? 'Verificar Cambios del Producto' : 'Verificar Datos del Producto',
            html: `
                <div class="text-left space-y-3 bg-brand-brown-dark/50 p-4 rounded-xl border border-brand-brown-light/20 text-sm">
                    <p class="mb-2"><strong class="text-brand-gray uppercase text-[10px] block">Nombre del Producto:</strong> ${nameDisplay}</p>
                    <p class="mb-2"><strong class="text-brand-gray uppercase text-[10px] block">Precio:</strong> ${priceDisplay}</p>
                    <p class="mb-2"><strong class="text-brand-gray uppercase text-[10px] block">Categoría:</strong> ${categoryDisplay}</p>
                    <p class="mb-2"><strong class="text-brand-gray uppercase text-[10px] block">Unidad de Venta:</strong> ${unitDisplay}</p>
                    <div class="flex gap-4 mt-3 pt-2 border-t border-brand-brown-light/10">
                        <div><strong class="text-brand-gray uppercase text-[9px] block">Destacado:</strong> ${featuredDisplay}</div>
                        <div><strong class="text-brand-gray uppercase text-[9px] block">Estado:</strong> ${activeDisplay}</div>
                    </div>
                </div>
                <p class="text-brand-gray text-xs mt-4 text-center">¿Todos los datos son correctos para proceder?</p>
            `,
            icon: 'question',
            iconColor: accentColor,
            showCancelButton: true,
            confirmButtonText: 'Sí, Guardar',
            cancelButtonText: 'Cancelar y Corregir',
            background: '#2D221E',
            color: '#F8F1ED',
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95 max-w-md',
                title: 'text-2xl font-display font-bold text-white mb-4 text-center',
                htmlContainer: 'text-left text-brand-gray',
                confirmButton: 'bg-gradient-to-r from-brand-orange to-orange-600 px-8 py-3 rounded-xl font-bold text-white shadow-lg shadow-orange-500/30 hover:scale-105 transition-all mx-2',
                cancelButton: 'bg-brand-brown-light/20 px-8 py-3 rounded-xl font-bold text-brand-gray hover:bg-brand-brown-light/40 transition-all mx-2',
                actions: 'mt-6 flex justify-center w-full'
            }
        });

        if (!result.isConfirmed) return;

        // Usamos FormData porque enviamos Archivos
        const data = new FormData();
        data.append('name', formData.name);
        data.append('description', formData.description || ''); // Envía string vacío si es null
        data.append('price', formData.price);
        data.append('category_id', formData.category_id);
        data.append('unit_type', formData.unit_type);
        data.append('unit', formData.unit_type);
        
        // CORRECCIÓN DOCTOR: Asegurar que se envíe '1' o '0' como string, 
        // ya que FormData convierte todo a string
        data.append('is_featured', formData.is_featured ? '1' : '0');
        data.append('is_active', formData.is_active ? '1' : '0');

        if (formData.image) data.append('image', formData.image);

        try {
            if (isEditing) {
                await api.put(`/products/${currentProduct.id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
            } else {
                await api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } });
            }
            setShowModal(false);
            fetchProducts(); // Recargar tabla
            
            // SweetAlert de Éxito
            Swal.fire({
                title: isEditing ? '¡Producto Actualizado!' : '¡Producto Creado!',
                text: 'Los cambios se han guardado con éxito.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false,
                background: '#2D221E',
                color: '#F8F1ED',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white',
                }
            });
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Hubo un problema al guardar el producto.',
                icon: 'error',
                background: '#2D221E',
                color: '#F8F1ED',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white',
                }
            });
        }
    };

    // BORRAR
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: '¿Eliminar corte?',
            text: '¿Seguro que quieres borrar este corte? Esta acción no se puede deshacer.',
            icon: 'warning',
            iconColor: '#EF4444',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            background: '#2A1B12', // brand.brown.DEFAULT
            color: '#F3F4F6', // brand.white
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95',
                title: 'text-2xl font-display font-bold text-white mb-2',
                htmlContainer: 'text-brand-gray text-base mb-4',
                confirmButton: 'bg-red-600 px-8 py-3 rounded-xl font-bold text-white shadow-lg hover:scale-105 transition-all mx-2',
                cancelButton: 'bg-brand-brown-light/20 px-8 py-3 rounded-xl font-bold text-brand-gray hover:bg-brand-brown-light/40 transition-all mx-2',
                actions: 'mt-6'
            }
        });

        if (!result.isConfirmed) return;
        
        try {
            await api.delete(`/products/${id}`);
            // Recargar tabla solo si tuvo éxito
            fetchProducts();
            
            Swal.fire({
                title: '¡Eliminado!',
                text: 'El producto ha sido eliminado correctamente.',
                icon: 'success',
                iconColor: '#22c55e',
                timer: 1500,
                showConfirmButton: false,
                background: '#2A1B12',
                color: '#F3F4F6',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white mb-2',
                    htmlContainer: 'text-brand-gray text-sm'
                }
            });
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.error || "Error al eliminar el producto.";
            Swal.fire({
                title: 'Error',
                text: `No se pudo eliminar: ${msg}`,
                icon: 'error',
                iconColor: '#EF4444',
                background: '#2A1B12',
                color: '#F3F4F6',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white mb-2',
                    htmlContainer: 'text-brand-gray text-sm'
                }
            });
        }
    };

    // CAMBIAR STOCK (Switch)
    const toggleStock = async (product) => {
        const isCurrentAvailable = product.stock_status === 'AVAILABLE';
        const newStatus = isCurrentAvailable ? 'OUT_OF_STOCK' : 'AVAILABLE';
        
        const titleText = isCurrentAvailable ? '¿Marcar como Agotado?' : '¿Marcar como Disponible?';
        const descriptionText = isCurrentAvailable 
            ? `El producto "${product.name}" dejará de estar disponible para la compra en la tienda.` 
            : `El producto "${product.name}" volverá a estar disponible para la venta en el catálogo.`;
        const confirmBtnText = isCurrentAvailable ? 'Sí, agotar' : 'Sí, activar';
        
        // Obtener color de marca personalizado o usar naranja por defecto (#FF6B00)
        const accentColor = config?.hero_badge_color || '#FF6B00';
        // Para "Agotar" usamos rojo de advertencia, para "Disponible" el color de la marca
        const confirmBtnColor = isCurrentAvailable ? '#EF4444' : accentColor;
        const iconType = isCurrentAvailable ? 'warning' : 'question';
        const iconColor = isCurrentAvailable ? '#EF4444' : accentColor;

        const result = await Swal.fire({
            title: titleText,
            text: descriptionText,
            icon: iconType,
            iconColor: iconColor,
            showCancelButton: true,
            confirmButtonText: confirmBtnText,
            cancelButtonText: 'Cancelar',
            background: '#2A1B12', // brand.brown.DEFAULT
            color: '#F3F4F6', // brand.white
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl backdrop-blur-xl bg-brand-brown/95',
                title: 'text-2xl font-display font-bold text-white mb-2',
                htmlContainer: 'text-brand-gray text-base mb-4',
                confirmButton: 'px-8 py-3 rounded-xl font-bold text-white shadow-lg hover:scale-105 transition-all mx-2',
                cancelButton: 'bg-brand-brown-light/20 px-8 py-3 rounded-xl font-bold text-brand-gray hover:bg-brand-brown-light/40 transition-all mx-2',
                actions: 'mt-6'
            },
            didOpen: () => {
                const confirmBtn = Swal.getConfirmButton();
                if (confirmBtn) {
                    confirmBtn.style.backgroundColor = confirmBtnColor;
                }
            }
        });

        if (!result.isConfirmed) return;

        try {
            await api.patch(`/products/${product.id}/stock`, { status: newStatus });
            fetchProducts();
            
            Swal.fire({
                title: '¡Actualizado!',
                text: `El producto ahora está ${newStatus === 'AVAILABLE' ? 'Disponible' : 'Agotado'}.`,
                icon: 'success',
                iconColor: '#22c55e',
                timer: 1500,
                showConfirmButton: false,
                background: '#2A1B12',
                color: '#F3F4F6',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white mb-2',
                    htmlContainer: 'text-brand-gray text-sm'
                }
            });
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: 'Error',
                text: 'No se pudo cambiar el estado del stock.',
                icon: 'error',
                iconColor: '#ef4444',
                background: '#2A1B12',
                color: '#F3F4F6',
                customClass: {
                    popup: 'rounded-[2rem] border border-brand-brown-light/30 shadow-2xl bg-brand-brown/95',
                    title: 'text-xl font-display font-bold text-white mb-2'
                }
            });
        }
    };

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        // Nota: p.category_id es número, el value del select es string, usamos == para que coincida
        const matchesCategory = categoryFilter === 'ALL' || p.category_id == categoryFilter;
        return matchesSearch && matchesCategory;
    });

    // Paginación
    const { currentData, next, prev, currentPage, maxPage, jump } = usePagination(filteredProducts, 10);
    // IMPORTANTE: currentProducts debe resolverse en cada render. 
    // Si filteredProducts cambió, currentData() también.
    const currentProducts = currentData();

    // Resetear a página 1 al filtrar
    useEffect(() => { jump(1); }, [searchTerm, categoryFilter]);
    
    // BUGFIX: Forzar actualización al cargar productos si la paginación no responde
    useEffect(() => {
        if(products.length > 0) jump(1);
    }, [products]);

    return (
        <div className="font-sans text-brand-white">
            
            {/* HEADER SUPERIOR */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8">
                <div>
                     <h2 className="text-sm font-bold text-brand-orange uppercase tracking-wider mb-1">Inventario</h2>
                    <h1 className="text-3xl font-display font-bold">Gestión de Cortes ({filteredProducts.length})</h1>
                </div>

                {/* BARRA DE HERRAMIENTAS */}
                <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto bg-brand-brown p-2 rounded-2xl border border-brand-brown-light/20 shadow-md">
                    
                    {/* Buscador */}
                    <div className="relative flex-1 xl:w-64">
                        <FaSearch className="absolute top-3 left-3 text-brand-gray text-xs" />
                        <input 
                            type="text" 
                            placeholder="Buscar..." 
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-brand-brown-dark rounded-xl py-2 pl-9 pr-4 text-sm text-white border border-brand-brown-light/10 outline-none focus:border-brand-orange placeholder-brand-gray/50"
                        />
                    </div>

                    <div className="h-8 w-px bg-brand-brown-light/20 mx-2 hidden sm:block"></div>

                    {/* Filtro Categoría (Nuevo Selector) */}
                    <div className="relative">
                        <select 
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="appearance-none bg-brand-brown-dark border border-brand-brown-light/10 rounded-xl py-2 pl-4 pr-10 text-sm font-bold text-white outline-none cursor-pointer hover:border-brand-orange hover:text-brand-orange transition-all focus:ring-1 focus:ring-brand-orange"
                        >
                            <option value="ALL">Todas las Categorías</option>
                            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                        <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray pointer-events-none text-xs" />
                    </div>

                    {/* Toggle Vista */}
                    <div className="flex bg-brand-brown-dark rounded-lg p-1 border border-brand-brown-light/10">
                        <button onClick={() => setViewMode('list')} className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-brand-orange text-white shadow-lg' : 'text-brand-gray hover:text-white'}`}><FaList size={14}/></button>
                        <button onClick={() => setViewMode('grid')} className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-brand-orange text-white shadow-lg' : 'text-brand-gray hover:text-white'}`}><FaThLarge size={14}/></button>
                    </div>

                    {isFullAdmin && (
                        <button onClick={() => openModal()} className="bg-brand-orange text-white px-5 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-orange-600 shadow-lg ml-2 transition-all">
                            <FaPlus /> <span className="hidden sm:inline">Nuevo</span>
                        </button>
                    )}
                </div>
            </div>

            {/* CONTENIDO (Grid vs List) */}
            {viewMode === 'list' ? (
                /* VISTA TABLA (Tu código anterior de tabla va aquí) */
                <div className="bg-brand-brown rounded-2xl border border-brand-brown-light/20 shadow-xl overflow-hidden overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-brand-brown-dark/50 text-brand-gray uppercase text-xs font-bold border-b border-brand-brown-light/10">
                            <tr>
                                <th className="px-6 py-4">Producto</th>
                                <th className="px-6 py-4">Categoría</th>
                                <th className="px-6 py-4">Precio</th>
                                <th className="px-6 py-4">Stock</th>
                                {isFullAdmin && <th className="px-6 py-4 text-right">Acciones</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-brown-light/10 text-sm">
                            {currentProducts.map(product => (
                                <tr key={product.id} className="hover:bg-brand-brown-light/5 group transition-colors">
                                    <td className="px-6 py-4 flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-brand-brown-dark overflow-hidden relative border border-brand-brown-light/20">
                                            <img src={resolveImageUrl(product.image_url) || ''} alt={product.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                             <div className="font-bold flex items-center gap-2">
                                                {product.name}
                                                {product.is_featured === 1 && <FaStar className="text-yellow-400 text-xs" title="Destacado"/>}
                                             </div>
                                             {/* Badge de Visibilidad */}
                                             {product.is_active === 0 && (
                                                <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 rounded uppercase font-bold tracking-wider">Oculto</span>
                                             )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {/* Buscar nombre de categoría */}
                                        <span className="bg-brand-brown-dark border border-brand-brown-light/20 px-3 py-1 rounded-full text-xs font-bold text-brand-gray">
                                            {categories.find(c => c.id === product.category_id)?.name || 'General'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-brand-orange font-bold text-base">{formatPrice(product.price)}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => toggleStock(product)} className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider border transition-all ${product.stock_status === 'AVAILABLE' ? 'border-green-500/30 text-green-400 bg-green-500/10 hover:bg-green-500/20' : 'border-red-500/30 text-red-400 bg-red-500/10 hover:bg-red-500/20'}`}>
                                            {product.stock_status === 'AVAILABLE' ? 'DISPONIBLE' : 'AGOTADO'}
                                        </button>
                                    </td>
                                    {isFullAdmin && (
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openModal(product)} className="p-2 text-brand-gray hover:text-white hover:bg-brand-brown-dark rounded-lg transition-colors"><FaEdit /></button>
                                                <button onClick={() => handleDelete(product.id)} className="p-2 text-brand-gray hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><FaTrash /></button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                        <div className="text-center py-12 text-brand-gray">
                            <p>No se encontraron productos con ese filtro.</p>
                        </div>
                    )}
                </div>
            ) : (
                /* VISTA GRID (NUEVA) */
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {currentProducts.map(product => (
                        <div key={product.id} className="bg-brand-brown rounded-2xl border border-brand-brown-light/20 overflow-hidden group hover:border-brand-orange/50 transition-all hover:-translate-y-1 hover:shadow-2xl relative">
                            <div className="aspect-square relative">
                                <img src={resolveImageUrl(product.image_url) || ''} alt={product.name} className="w-full h-full object-cover" />
                                {isFullAdmin && (
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-sm">
                                        <button onClick={() => openModal(product)} className="bg-white text-brand-brown p-2 rounded-full hover:scale-110 transition-transform"><FaEdit /></button>
                                        <button onClick={() => handleDelete(product.id)} className="bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-transform"><FaTrash /></button>
                                    </div>
                                )}
                                {product.is_featured === 1 && <div className="absolute top-2 right-2 bg-yellow-400 text-brand-brown-dark text-[10px] font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1"><FaStar /> TOP</div>}
                                {product.is_active === 0 && <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1">OCULTO</div>}
                            </div>
                            <div className="p-4">
                                <div className="mb-2 h-10">
                                    <h3 className="font-bold text-white leading-tight line-clamp-2 text-sm">{product.name}</h3>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-brand-orange font-bold text-lg">{formatPrice(product.price)}</span>
                                    <button onClick={() => toggleStock(product)} className={`w-3 h-3 rounded-full transition-all ${product.stock_status === 'AVAILABLE' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] hover:bg-green-400' : 'bg-red-500 hover:bg-red-400'}`} title="Cambiar Stock"></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* CONTROLES DE PAGINACIÓN */}
            {filteredProducts.length > 0 && maxPage > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8">
                    <button 
                        onClick={prev} 
                        disabled={currentPage === 1}
                        className="p-3 bg-brand-brown border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-50 disabled:hover:bg-brand-brown transition-colors"
                    >
                        <FaChevronLeft />
                    </button>
                    <span className="text-lg font-bold">Página {currentPage} de {maxPage}</span>
                    <button 
                        onClick={next} 
                        disabled={currentPage === maxPage}
                        className="p-3 bg-brand-brown border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-50 disabled:hover:bg-brand-brown transition-colors"
                    >
                        <FaChevronRight />
                    </button>
                </div>
            )}

            {/* MODAL (FORMULARIO) */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-brand-brown p-6 rounded-2xl w-full max-w-lg border border-brand-brown-light/30 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-brand-gray hover:text-white"><FaTimes size={20}/></button>
                        
                        <h2 className="text-2xl font-bold mb-6">{isEditing ? 'Editar Corte' : 'Nuevo Corte'}</h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Imagen Dropzone (Simulado) */}
                            <div className="border-2 border-dashed border-brand-brown-light/30 rounded-xl p-4 text-center hover:border-brand-orange transition-colors cursor-pointer relative bg-brand-brown-dark/30">
                                <input type="file" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                                {previewUrl ? (
                                    <img src={resolveImageUrl(previewUrl) || ''} alt="Vista previa del producto" className="h-32 mx-auto rounded-lg object-cover" />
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
                                <select 
                                    name="unit_type" 
                                    value={formData.unit_type} 
                                    onChange={handleChange} 
                                    disabled={isMeatCategory(formData.category_id)}
                                    className={`w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-lg p-3 text-white outline-none focus:border-brand-orange ${isMeatCategory(formData.category_id) ? 'opacity-60 cursor-not-allowed' : ''}`}
                                >
                                    <option value="KG">Por Kilo (KG)</option>
                                    <option value="UNIT">Por Unidad</option>
                                    <option value="BULTO">Por Bulto</option>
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
                            <div className="flex gap-4">
                                <div className="flex-1 flex items-center gap-3 bg-brand-brown-dark p-3 rounded-lg border border-brand-brown-light/30 mt-4 cursor-pointer hover:border-brand-orange/50 transition-colors" onClick={() => setFormData({...formData, is_featured: !formData.is_featured})}>
                                    <div className={`w-10 h-6 rounded-full p-1 transition-colors ${formData.is_featured ? 'bg-brand-orange' : 'bg-gray-600'}`}>
                                        <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${formData.is_featured ? 'translate-x-4' : 'translate-x-0'}`} />
                                    </div>
                                    <span className="text-sm font-bold text-white flex items-center gap-2">
                                        <FaStar className={formData.is_featured ? "text-yellow-400" : "text-gray-500"} />
                                        Destacado
                                    </span>
                                </div>

                                {/* Switch VISIBLE (Nuevo) */}
                                <div className="flex-1 flex items-center gap-3 bg-brand-brown-dark p-3 rounded-lg border border-brand-brown-light/30 mt-4 cursor-pointer hover:border-brand-orange/50 transition-colors" onClick={() => setFormData({...formData, is_active: !formData.is_active})}>
                                    <div className={`w-10 h-6 rounded-full p-1 transition-colors ${formData.is_active ? 'bg-green-500' : 'bg-gray-600'}`}>
                                        <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${formData.is_active ? 'translate-x-4' : 'translate-x-0'}`} />
                                    </div>
                                    <span className="text-sm font-bold text-white">
                                        {formData.is_active ? 'Visible' : 'Oculto'}
                                    </span>
                                </div>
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