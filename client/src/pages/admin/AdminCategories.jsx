import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Swal from 'sweetalert2';
import { 
    FaPlus, FaTrash, FaEdit, FaTimes, FaTag, FaDrumstickBite, FaHamburger, FaBacon, FaFish, 
    FaLeaf, FaCarrot, FaPepperHot, FaLemon, FaWineBottle, FaCheese, FaFire, FaGlassCheers, 
    FaShoppingBag, FaUtensils, FaPizzaSlice, FaIceCream, FaCoffee, FaBeer, FaCocktail, 
    FaAppleAlt, FaBreadSlice, FaEgg, FaHotdog, FaSearch, FaSnowflake, FaChevronLeft, FaChevronRight 
} from 'react-icons/fa';
import { 
    GiSteak, GiMeat, GiChickenOven, GiSausage, GiBarbecue, GiKnifeFork, GiCow, GiPig, 
    GiChiliPepper, GiBroccoli, GiCorn, GiTomato, GiSandwich, GiTacos, 
    GiShrimp, GiSquid, GiMilkCarton, GiWaterBottle, GiCupcake, GiCakeSlice,
    GiGrapes, GiBanana, GiPineapple, GiOrangeSlice, GiSaltShaker, GiCampfire
} from 'react-icons/gi';
import { usePagination } from '../../hooks/usePagination';

// Mapa ampliado de íconos disponibles
const AVAILABLE_ICONS = [
    // Carnes y Proteínas
    { id: 'GiSteak', icon: <GiSteak size={20} />, label: 'Bistec Carne' },
    { id: 'GiMeat', icon: <GiMeat size={20} />, label: 'Carne Cruda' },
    { id: 'GiCow', icon: <GiCow size={20} />, label: 'Vaca Res' },
    { id: 'FaBacon', icon: <FaBacon size={20} />, label: 'Tocino Panceta' },
    { id: 'GiPig', icon: <GiPig size={20} />, label: 'Cerdo Puerco' },
    { id: 'GiChickenOven', icon: <GiChickenOven size={20} />, label: 'Pollo Asado' },
    { id: 'FaDrumstickBite', icon: <FaDrumstickBite size={20} />, label: 'Pierna Pollo' },
    { id: 'GiSausage', icon: <GiSausage size={20} />, label: 'Chorizo Salchicha' },
    { id: 'FaFish', icon: <FaFish size={20} />, label: 'Pescado Mar' },
    { id: 'GiShrimp', icon: <GiShrimp size={20} />, label: 'Camarón Marisco' },
    { id: 'GiSquid', icon: <GiSquid size={20} />, label: 'Calamar Pulpo' },
    
    // Comida Rápida y Preparada
    { id: 'FaHamburger', icon: <FaHamburger size={20} />, label: 'Hamburguesa Combo' },
    { id: 'FaHotdog', icon: <FaHotdog size={20} />, label: 'Perro Caliente' },
    { id: 'FaPizzaSlice', icon: <FaPizzaSlice size={20} />, label: 'Pizza' },
    { id: 'GiTacos', icon: <GiTacos size={20} />, label: 'Tacos Mexicano' },
    { id: 'GiSandwich', icon: <GiSandwich size={20} />, label: 'Sandwich Pan' },
    
    // Parrilla y Fuego
    { id: 'GiBarbecue', icon: <GiBarbecue size={20} />, label: 'Parrilla Grill' },
    { id: 'FaFire', icon: <FaFire size={20} />, label: 'Fuego Calor' },
    { id: 'GiCampfire', icon: <GiCampfire size={20} />, label: 'Fogata Leña' },
    
    // Vegetales y Frutas
    { id: 'FaLeaf', icon: <FaLeaf size={20} />, label: 'Natural Hoja' },
    { id: 'GiBroccoli', icon: <GiBroccoli size={20} />, label: 'Brocoli Vegetal' },
    { id: 'GiCorn', icon: <GiCorn size={20} />, label: 'Maíz Jojoto' },
    { id: 'GiTomato', icon: <GiTomato size={20} />, label: 'Tomate Rojo' },
    { id: 'FaCarrot', icon: <FaCarrot size={20} />, label: 'Zanahoria' },
    { id: 'FaLemon', icon: <FaLemon size={20} />, label: 'Limón Cítrico' },
    { id: 'FaAppleAlt', icon: <FaAppleAlt size={20} />, label: 'Manzana Fruta' },
    { id: 'GiGrapes', icon: <GiGrapes size={20} />, label: 'Uvas Fruta' },
    { id: 'GiBanana', icon: <GiBanana size={20} />, label: 'Banana Cambur' },
    { id: 'GiPineapple', icon: <GiPineapple size={20} />, label: 'Piña Fruta' },
    
    // Lácteos y Otros
    { id: 'FaCheese', icon: <FaCheese size={20} />, label: 'Queso Lácteo' },
    { id: 'FaEgg', icon: <FaEgg size={20} />, label: 'Huevo' },
    { id: 'GiMilkCarton', icon: <GiMilkCarton size={20} />, label: 'Leche' },
    { id: 'FaBreadSlice', icon: <FaBreadSlice size={20} />, label: 'Pan Harina' },
    
    // Bebidas
    { id: 'FaWineBottle', icon: <FaWineBottle size={20} />, label: 'Botella Vino' },
    { id: 'FaGlassCheers', icon: <FaGlassCheers size={20} />, label: 'Bebidas Brindis' },
    { id: 'FaBeer', icon: <FaBeer size={20} />, label: 'Cerveza Birra' },
    { id: 'FaCocktail', icon: <FaCocktail size={20} />, label: 'Coctel Trago' },
    { id: 'GiWaterBottle', icon: <GiWaterBottle size={20} />, label: 'Agua Botella' },
    { id: 'FaCoffee', icon: <FaCoffee size={20} />, label: 'Café Caliente' },

    // Extras y Utensilios
    { id: 'FaPepperHot', icon: <FaPepperHot size={20} />, label: 'Picante Chile' },
    { id: 'GiChiliPepper', icon: <GiChiliPepper size={20} />, label: 'Ají' },
    { id: 'GiSaltShaker', icon: <GiSaltShaker size={20} />, label: 'Sal Condimento' },
    { id: 'FaShoppingBag', icon: <FaShoppingBag size={20} />, label: 'Bolsa Compra' },
    { id: 'GiKnifeFork', icon: <GiKnifeFork size={20} />, label: 'Cubiertos Tenedor' },
    { id: 'FaUtensils', icon: <FaUtensils size={20} />, label: 'Utensilios' },
    { id: 'FaSnowflake', icon: <FaSnowflake size={20} />, label: 'Congelado Hielo' },
    { id: 'FaIceCream', icon: <FaIceCream size={20} />, label: 'Helado Postre' },
    { id: 'GiCupcake', icon: <GiCupcake size={20} />, label: 'Cupcake Torta' },
    { id: 'GiCakeSlice', icon: <GiCakeSlice size={20} />, label: 'Pastel Torta' },
];

export const AdminCategories = ({ onBack }) => {
    const [categories, setCategories] = useState([]);
    const [newCatName, setNewCatName] = useState('');
    const [selectedIcon, setSelectedIcon] = useState('GiMeat'); // Icono por defecto
    const [editingId, setEditingId] = useState(null);
    const [searchTermIcons, setSearchTermIcons] = useState(''); // Buscador de íconos

    // Filtrar íconos
    const filteredIcons = AVAILABLE_ICONS.filter(icon => 
        icon.label.toLowerCase().includes(searchTermIcons.toLowerCase())
    );

    // Cargar
    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (error) { console.error(error); }
    };

    useEffect(() => { fetchCategories(); }, []);
    
    // Paginación de categorías
    const { currentData, next, prev, currentPage, maxPage, jump } = usePagination(categories, 8);
    const currentCategories = currentData();

    // Guardar (Crear o Editar)
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newCatName.trim()) return;

        try {
            if (editingId) {
                await api.put(`/categories/${editingId}`, { 
                    name: newCatName,
                    icon: selectedIcon 
                });
            } else {
                await api.post('/categories', { 
                    name: newCatName,
                    icon: selectedIcon 
                });
            }
            setNewCatName('');
            setSelectedIcon('GiMeat');
            setEditingId(null);
            // Recargar categorías y saltar a la última página si es nuevo (opcion UX) o quedar en current
            const res = await api.get('/categories');
            setCategories(res.data);
            if(!editingId) jump(Math.ceil(res.data.length / 8)); 
        } catch (error) { alert('Error al guardar: ' + error.message); }
    };

    // Preparar Edición
    const startEdit = (cat) => {
        setNewCatName(cat.name);
        setSelectedIcon(cat.icon || 'GiMeat');
        setEditingId(cat.id);
    };

    // Cancelar
    const cancelEdit = () => {
        setNewCatName('');
        setSelectedIcon('GiMeat');
        setEditingId(null);
    };

    // Borrar
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: '¿Borrar categoría?',
            text: 'Los productos asociados a esta categoría quedarán ocultos.',
            icon: 'warning',
            iconColor: '#EF4444',
            showCancelButton: true,
            confirmButtonText: 'Sí, borrar',
            cancelButtonText: 'Cancelar',
            background: '#2A1B12',
            color: '#F3F4F6',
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
            await api.delete(`/categories/${id}`);
            fetchCategories();
            
            Swal.fire({
                title: '¡Borrado!',
                text: 'La categoría ha sido eliminada correctamente.',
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
            const msg = error.response?.data?.error || "Error al eliminar la categoría.";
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

    return (
        <div className="font-sans text-brand-white">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <div>
                     <h2 className="text-sm font-bold text-brand-orange uppercase tracking-wider mb-1">Categorías</h2>
                    <h1 className="text-3xl font-display font-bold">Gestión de Secciones</h1>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* 1. FORMULARIO */}
                <div className="bg-brand-brown p-6 rounded-2xl border border-brand-brown-light/20 h-fit shadow-xl">
                    <div className="flex items-center gap-2 mb-4 text-brand-orange">
                        <FaTag />
                        <h3 className="font-bold text-lg">{editingId ? 'Editar Nombre' : 'Nueva Categoría'}</h3>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <label className="text-xs font-bold text-brand-gray uppercase mb-1 block">Nombre</label>
                            <input 
                                type="text" 
                                value={newCatName}
                                onChange={(e) => setNewCatName(e.target.value)}
                                placeholder="Ej: Salsas, Carbón..."
                                className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl p-4 text-white outline-none focus:border-brand-orange shadow-inner"
                                autoFocus
                            />
                        </div>

                        {/* SELECTOR DE ÍCONOS */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-xs font-bold text-brand-gray uppercase block">Selecciona un Ícono</label>
                                <span className="text-[10px] text-brand-orange uppercase">{filteredIcons.length} disp.</span>
                            </div>
                            
                            {/* Buscador de íconos */}
                            <div className="relative mb-3 group">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-brand-gray group-focus-within:text-brand-orange transition-colors">
                                    <FaSearch />
                                </span>
                                <input
                                    type="text"
                                    placeholder="Buscar ícono (ej: asado, bebida...)"
                                    className="w-full bg-brand-brown-dark border border-brand-brown-light/30 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-brand-gray/50 outline-none focus:border-brand-orange transition-all shadow-inner"
                                    value={searchTermIcons}
                                    onChange={(e) => setSearchTermIcons(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-5 gap-2 bg-brand-brown-dark p-3 rounded-xl border border-brand-brown-light/20 max-h-60 overflow-y-auto custom-scrollbar">
                                {filteredIcons.length > 0 ? (
                                    filteredIcons.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setSelectedIcon(item.id)}
                                            className={`p-2 rounded-lg flex flex-col items-center justify-center transition-all h-20 w-full ${
                                                selectedIcon === item.id 
                                                ? 'bg-brand-orange text-white shadow-lg scale-105 ring-2 ring-brand-brown-light' 
                                                : 'text-brand-gray hover:bg-brand-brown-light/20 hover:text-white border border-transparent hover:border-brand-brown-light/30'
                                            }`}
                                            title={item.label}
                                        >
                                            <div className="text-2xl mb-1">{item.icon}</div>
                                            <span className="text-[9px] w-full truncate text-center leading-tight opacity-80">
                                                {item.label.split(' ')[0]}
                                            </span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="col-span-5 flex flex-col items-center justify-center py-8 text-brand-gray opacity-50">
                                        <FaSearch className="text-2xl mb-2" />
                                        <span className="text-xs">No se encontraron íconos</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-2 mt-2">
                            <button type="submit" className="flex-1 bg-brand-orange py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors flex justify-center items-center gap-2 shadow-lg">
                                {editingId ? <><FaEdit /> Actualizar</> : <><FaPlus /> Crear</>}
                            </button>
                            {editingId && (
                                <button type="button" onClick={cancelEdit} className="px-4 bg-gray-600 rounded-xl hover:bg-gray-500 text-white transition-colors">
                                    <FaTimes />
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* 2. LISTADO */}
                <div className="lg:col-span-2 space-y-3">
                    {categories.length === 0 && <p className="text-brand-gray text-center py-10">No hay categorías activas.</p>}
                    
                    {currentCategories.map(cat => (
                        <div key={cat.id} className={`bg-brand-brown p-4 rounded-xl border flex justify-between items-center group transition-all shadow-md hover:shadow-lg ${editingId === cat.id ? 'border-brand-orange bg-brand-orange/10' : 'border-brand-brown-light/10 hover:border-brand-orange/50'}`}>
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-brand-brown-dark border border-brand-brown-light/20 flex items-center justify-center text-brand-orange text-xl shadow-inner">
                                    {/* Renderizar el ícono guardado o uno por defecto */}
                                    {AVAILABLE_ICONS.find(i => i.id === cat.icon)?.icon || <GiMeat />}
                                </div>
                                <span className="font-bold text-lg text-white">{cat.name}</span>
                            </div>
                            
                            <div className="flex gap-2">
                                <button onClick={() => startEdit(cat)} className="p-2 text-brand-gray hover:text-white hover:bg-brand-brown-dark rounded-lg transition-colors"><FaEdit /></button>
                                <button onClick={() => handleDelete(cat.id)} className="p-2 text-brand-gray hover:text-red-500 hover:bg-brand-brown-dark rounded-lg transition-colors"><FaTrash /></button>
                            </div>
                        </div>
                    ))}

                    {/* PAGINACIÓN */}
                    {categories.length > 0 && maxPage > 1 && (
                        <div className="flex justify-center items-center gap-4 pt-4 mt-2">
                            <button 
                                onClick={prev} 
                                disabled={currentPage === 1}
                                className="p-2 bg-brand-brown-dark/50 border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-30 disabled:hover:bg-brand-brown-dark transition-colors"
                            >
                                <FaChevronLeft size={12}/>
                            </button>
                            <span className="text-xs font-bold text-brand-gray">Pag {currentPage} / {maxPage}</span>
                            <button 
                                onClick={next} 
                                disabled={currentPage === maxPage}
                                className="p-2 bg-brand-brown-dark/50 border border-brand-brown-light/30 rounded-full hover:bg-brand-orange disabled:opacity-30 disabled:hover:bg-brand-brown-dark transition-colors"
                            >
                                <FaChevronRight size={12}/>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};